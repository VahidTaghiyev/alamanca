# alamanca — Security & Soft-Launch Review

**Scope:** static review of the code in `alamanca.zip` (Express/Prisma API + React/Vite frontend). No dynamic testing or pen test was run — these are findings from reading the source, so re-verify anything time-sensitive against the live staging environment.

**TL;DR — three things will actively hurt you if you soft-launch as-is:**
1. Anyone can read every customer's name/phone/email/address by guessing an order ID.
2. Anyone can mark any order "paid" without paying, if mock payments are still reachable in production.
3. The admin password and session secret in `.env` are still the placeholder/dev values.

Everything below is grouped by urgency.

---

## 1. Critical — fix before soft launch

### 1.1 Unauthenticated order lookup leaks full customer PII (Broken Object-Level Authorization)
`GET /api/orders/:id` (`server/routes/orders.js`) has **no auth check at all**:

```js
router.get('/:id', async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  ...
  res.json(orderToClient(order));
});
```

`orderToClient` returns customer name, phone, email, full address, items, and totals. Anyone who knows (or guesses) an order ID can pull that record — no login, no cookie, nothing.

### 1.2 Order IDs are sequential and trivially guessable
```js
export async function nextOrderId() {
  const count = await prisma.order.count();
  return `ALM-${2845 + count}`;
}
```
Combined with 1.1, this isn't a theoretical IDOR — someone can script `ALM-2845`, `ALM-2846`, `ALM-2847`... and dump your entire order history and customer list in minutes.

**Fix:** require ownership on that route (session-authenticated customer whose email matches, or admin), the same way `/orders/mine` and `/orders` already do. If you want anonymous order lookup, keep it behind something the customer actually possesses privately (e.g. the `/track` flow with the order ID *and* phone number both required, not either/or — see 2.5). Also worth moving away from sequential IDs to something non-enumerable (UUID or random slug) as defense in depth.

### 1.3 Mock-payment "complete" endpoint doesn't check its own token
```js
router.get('/mock/:token', ...) // stores mockTokens.set(token, orderId)
router.post('/mock/:token/complete', async (req, res) => {
  const orderId = req.body?.order || req.query.order; // <-- ignores mockTokens entirely
  await markOrderPaid(orderId, `mock-${req.params.token}`);
  ...
});
```
The `:token` in the URL is never checked against the `mockTokens` map. Anyone can `POST /api/payments/mock/anything/complete` with `{ order: "ALM-2900" }` and that order flips to `paid` — no payment made. If this route is reachable in production (see below), it's a direct path to free perfumes.

**Fix, two layers:**
- Make sure production actually has `PAYMENT_MOCK=false` **and** both `EPOINT_PUBLIC_KEY`/`EPOINT_PRIVATE_KEY` set — `isMockPayment()` falls back to mock mode if either key is missing, so a half-configured deploy silently stays in mock mode. Consider hard-failing startup in `NODE_ENV=production` if mock mode would be active, so a misconfiguration can't ship silently.
- Fix the logic bug itself regardless: validate `mockTokens.get(token) === orderId` before calling `markOrderPaid`, so even in dev/staging the mock flow can't be used to pay for someone else's order.

### 1.4 Placeholder secrets are still in `.env`
```
SESSION_SECRET=change-me-to-a-long-random-string
ADMIN_EMAIL=alamanca@admin.az
ADMIN_PASSWORD=adminaz
```
`OPS_SOP.md`/`DEPLOY.md` already tell you to rotate the admin password before go-live — good — but they don't mention `SESSION_SECRET`. If it ships as the placeholder, anyone who reads the public repo/history (or guesses it) can forge valid session cookies for any user ID by computing the HMAC themselves.

**Fix:** generate a long random `SESSION_SECRET` per environment (never reused between dev/staging/prod), and change `ADMIN_PASSWORD`/`ADMIN_EMAIL` before the first production seed.

---

## 2. High priority

### 2.1 No rate limiting anywhere
`/api/auth/login`, `/api/auth/signup`, `POST /api/orders`, and the payment webhook all accept unlimited requests. That's an open door for admin-password brute-forcing, fake-account spam, and order/inventory spam.
**Fix:** add `express-rate-limit` (or similar) per-IP on at least `/auth/*`, `POST /orders`, and `/payments/webhook/*`.

### 2.2 Timing-unsafe signature comparisons
Both the session-cookie check and the ePoint webhook check use plain `===` on HMAC/hash output:
```js
if (sig !== expected) return null;                 // services/auth.js
return signature === epointSignature(rest);         // services/payment.js
```
Regular string comparison leaks timing information byte-by-byte. Low practical risk at soft-launch scale, but cheap to fix with `crypto.timingSafeEqual`.

### 2.3 No security headers
No `helmet` (or equivalent) — missing HSTS, `X-Content-Type-Options`, frame-ancestors/CSP, etc. Add `helmet()` to the Express app.

### 2.4 No CSRF defense beyond `SameSite=Lax`
Lax cookies block most cross-site *POST* CSRF, but it's the only protection you have. Given money and PII are on the line (order creation, admin product/price edits, settings changes), a double-submit CSRF token for state-changing routes is worth adding as defense-in-depth.

### 2.5 Order-item quantities and stock aren't validated
`computeTotals` checks that a product is `ACTIVE`/`listed`, but never checks `qty > 0` or the `stock` field. A crafted request with a negative or zero quantity, or an order for a product marked `out`, will currently go through.
**Fix:** validate `qty` is a positive integer within a sane max, and reject items where `stock === 'out'`.

### 2.6 `/track` allows lookup by partial phone number
```js
where: { OR: [{ id: q.toUpperCase() }, { phone: { contains: q.replace(/\s/g, '') } }] }
```
A short digit sequence can match many phone numbers, and this is public/unauthenticated (filtered only by `paymentStatus: 'paid'`). Combined with no rate limit (2.1), it's a soft enumeration vector for phone numbers/order history. Consider requiring the *exact* phone number (not `contains`) plus the order ID together, not either alone.

---

## 3. Medium / hardening

- **SQLite → Postgres**: already correctly documented in `DEPLOY.md` as a required step before prod — just don't let a soft launch quietly run on the dev SQLite file.
- **No audit log** for admin actions (price edits, status changes, and especially the "erase all products" endpoint). Worth a simple `AdminAuditLog` table given this handles other people's money.
- **`DELETE /products/erase` and `POST /products/erase`** both wipe the entire product table with no confirmation step or soft-delete. One fat-fingered admin click empties your whole catalog. Consider a confirmation flow and/or soft-delete instead of `deleteMany({})`.
- **No 2FA / lockout on admin login** — for a single-admin MVP this is a reasonable trade-off short-term, but worth revisiting once anyone besides you has admin access.
- **No "log out everywhere"** / session revocation UI if a device is lost.
- **Dependency audit**: run `npm audit` before shipping; `bcryptjs`/`prisma`/`express` versions all look current, but worth checking as a matter of habit.
- **HTTPS/secure-cookie correctness** depends on `NODE_ENV=production` actually being set on the host and on the app trusting the proxy correctly (`app.set('trust proxy', 1)` is not currently set, which matters if you're behind Railway/Render's proxy and later add IP-based rate limiting or secure-cookie logic that depends on `req.protocol`).

---

## 4. Already solid — don't regress these

- **Server-side pricing**: `computeTotals` always recalculates price from the DB (`finalPrice(product, settings.exchangeRate)`), never trusting a client-submitted price. This is the single most important anti-fraud property of the checkout flow and it's done right.
- Passwords hashed with `bcrypt`, cost factor 12.
- Session cookies are `httpOnly`, `sameSite: lax`, and `secure` is correctly tied to `NODE_ENV`.
- `.env` is gitignored and no real secrets are committed — only placeholders.
- CORS is locked to a single configured `FRONTEND_URL` with `credentials: true`, not a wildcard.
- Terms of Service / Privacy Policy pages already exist in both English and Azerbaijani and are reasonably thorough for an MVP.
- The global Express error handler returns a generic message and doesn't leak stack traces to clients.

---

## 5. Non-code soft-launch checklist

- [ ] Rotate `ADMIN_PASSWORD`, `ADMIN_EMAIL`, and `SESSION_SECRET` for production (see 1.4)
- [ ] Confirm `PAYMENT_MOCK=false` and real ePoint keys are set on the deployed API, then do one real low-value end-to-end payment test
- [ ] Confirm Twilio sender numbers are approved for Azerbaijan and test actual SMS/WhatsApp delivery, not just the console-log fallback
- [ ] Set up backups for the production Postgres DB
- [ ] Set up an uptime check on `GET /api/health` and basic error tracking (e.g. Sentry) for the API process
- [ ] Your privacy policy already promises customers they can "request deletion of personal data" — there's currently no code path that does this; decide on a manual process for now (e.g. admin deletes the DB row on request) so the promise is actually honorable
- [ ] Decide where production secrets live (a secrets manager or host env vars) — not shared over chat/Telegram between the two of you

---

## 6. If you only have time for a few things before soft launch

1. Lock down `GET /api/orders/:id` (1.1/1.2) — this is the one that actively leaks every customer's PII today.
2. Fix the mock-payment token check and confirm real payment keys are live (1.3).
3. Rotate the admin password and session secret (1.4).
4. Add basic rate limiting to `/auth/*`, order creation, and the payment webhook (2.1).
5. Add `helmet()` (2.3) — five minutes of work for meaningful header hardening.

Everything in sections 3–5 can reasonably follow after soft launch, but 1 and 2 should not go live with real customer data on the line.

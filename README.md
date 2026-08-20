# alamanca

Proxy-buy perfume storefront for Azerbaijan — sources from Jomashop (USA), clears customs, delivers sealed bottles.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19 + Vite + React Router |
| API | Express + Prisma |
| Database | SQLite (local dev) / PostgreSQL (production) |
| Payments | ePoint-compatible gateway (mock mode in dev) |
| Notifications | Twilio SMS/WhatsApp (console log when unset) |

## Quick start

```bash
npm install
cp .env.example .env
npm run db:setup          # create DB + seed catalog
npm run dev:all           # API :3001 + Vite :5173
```

Open http://localhost:5173

**Admin:** `/login` — `alamanca@admin.az` / `adminaz` (change in production)

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Frontend only |
| `npm run dev:server` | API only |
| `npm run dev:all` | Both |
| `npm run db:setup` | Push schema + seed |
| `npm run test:e2e` | API smoke test (API must be running) |
| `npm run build` | Production frontend bundle |

## Routes

| Route | Page |
|-------|------|
| `/` | Home |
| `/perfumes` | Catalog |
| `/perfumes/:slug` | Product detail |
| `/cart` | Cart |
| `/checkout` | Checkout → payment gateway |
| `/payment/return` | Payment result |
| `/track` | Order tracking |
| `/terms`, `/privacy`, `/delivery-customs`, `/payment` | Legal/info |
| `/admin` | Admin panel (auth required) |

## Documentation

- [docs/DEPLOY.md](docs/DEPLOY.md) — staging and production deploy
- [docs/OPS_SOP.md](docs/OPS_SOP.md) — daily operations playbook

## MVP features

- Central API + database (replaces localStorage for catalog/orders)
- Secure admin sessions (bcrypt + HTTP-only cookies)
- Online payment flow (mock gateway in dev, ePoint in production)
- SMS/WhatsApp notifications on payment and status changes
- Legal pages, checkout price breakdown, Jomashop direct links
- WhatsApp floating button for pre-sale support

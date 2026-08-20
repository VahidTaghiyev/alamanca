# Deploy — alamanca MVP

## Architecture

| Component | Suggested host |
|-----------|----------------|
| Frontend (Vite SPA) | Netlify / Vercel / Cloudflare Pages |
| API (`server/`) | Railway / Render / Fly.io |
| PostgreSQL | Railway / Supabase / Neon |

## Environment variables

Copy [`.env.example`](.env.example) for local dev. In production set:

**API service**
- `DATABASE_URL` — PostgreSQL connection string  
- `SESSION_SECRET` — long random string  
- `FRONTEND_URL` — e.g. `https://alamanca.az`  
- `API_URL` — e.g. `https://api.alamanca.az`  
- `EPOINT_PUBLIC_KEY`, `EPOINT_PRIVATE_KEY`, `PAYMENT_MOCK=false`  
- `TWILIO_*`, `NOTIFY_WHATSAPP_NUMBER`  

**Frontend build**
- `VITE_API_URL` — public API URL (or leave empty to use same-origin `/api` proxy)  
- `VITE_WHATSAPP_NUMBER`  

## Local staging

```bash
cp .env.example .env
docker compose up -d
npm install
npm run db:generate
npm run db:setup
npm run dev:all
```

Open http://localhost:5173 — API at http://localhost:3001.

## Production deploy steps

1. Provision Postgres and run migrations: `npx prisma db push`  
2. Seed once: `npm run db:seed`  
3. Deploy API with `npm run start:server`  
4. Build frontend: `npm run build` — serve `dist/` as SPA  
5. Point `VITE_API_URL` to API or configure reverse proxy `/api` → API  
6. Set `PAYMENT_MOCK=false` and ePoint keys  
7. Change default admin password via `ADMIN_PASSWORD` on seed or DB update  
8. Run `npm run test:e2e` against staging API  

## Netlify

- Build: `npm run build`  
- Publish: `dist`  
- Redirects: `public/_redirects` (SPA fallback)  
- Add `_redirects` or `netlify.toml` proxy for `/api/*` to your API host if same domain  

## Health checks

- `GET /api/health` — uptime monitor  
- `POST /api/payments/webhook/epoint` — payment gateway callback  

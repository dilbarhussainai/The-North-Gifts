# The North Gifts

Complete online store for Gilgit-Baltistan products — dry fruits, mountain honey,
handicrafts and gemstones. **Delivered worldwide, not only Pakistan.**

- Storefront: **3D store** (tap a product and it opens inside the 3D room), 16 products
  with photos, search, category filter, sort, cart, checkout. Products/prices load
  live from the database (`/api/products`) with the embedded catalogue as fallback
- Checkout saves every order in a Postgres database + WhatsApp confirmation
- Admin panel at `/admin.html`: login, dashboard, orders with status
  (new / confirmed / shipped / delivered / cancelled), product add / edit / delete, stock
- Payment: COD, Easypaisa, JazzCash in Pakistan; international orders confirmed on WhatsApp
- Delivery: Pakistan Rs 250, free on Rs 5,000+; worldwide shipping confirmed on WhatsApp

## Deploy on Vercel (free)

1. Go to [vercel.com](https://vercel.com) and log in with GitHub.
2. **Add New → Project** and import this repository `dilbarhussainai/The-North-Gifts`.
3. Click **Deploy** (no build settings needed — Vercel detects `api/` + `public/`).
4. Open the project → **Storage / Marketplace → Neon Postgres** and create a free
   database. Vercel automatically adds the `DATABASE_URL` environment variable.
5. Project → **Settings → Environment Variables**, add:
   - `ADMIN_USER` — your admin username (e.g. `admin`)
   - `ADMIN_PASSWORD` — your own strong password (only you know it)
6. **Deployments → Redeploy** so the new variables take effect.
7. Open your live link, test an order, then log in at `/admin.html` to see it.

The database tables and the 16 products are created automatically on first use.
Without `DATABASE_URL` the store still shows products and takes WhatsApp orders,
but orders are not saved — add Neon (step 4) for the full database store.

## Run locally

```bash
npm install
ADMIN_USER=admin ADMIN_PASSWORD=your-password npm start
# open http://localhost:3000  (admin: http://localhost:3000/admin.html)
```

Set `DATABASE_URL` to a Postgres connection string to test database saving locally.

## Tech

Node.js serverless functions (`api/`), static storefront (`public/`),
Postgres via `pg`, product seed data in `lib/products.json`.

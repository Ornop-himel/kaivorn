# KAIVORN Backend API

A Node.js + Express + SQLite backend for the KAIVORN storefront. Handles authentication,
products, orders, delivery tracking, loyalty points, product reviews, and admin dashboard data.

## Stack

- **Express** — HTTP server / routing
- **node:sqlite** — Node's built-in SQLite driver (Node 22.5+). No native compilation, no
  Python/build-tools setup required — it ships inside Node itself.
- **jsonwebtoken** — auth tokens
- **bcryptjs** — password hashing
- **multer** — review photo uploads (stored in `server/uploads/`, served at `/uploads/...`)

> **Node version requirement:** you need **Node.js 22.5 or newer** (Node 24 recommended) for
> the built-in `node:sqlite` module. Check with `node --version`. If you're on an older
> version, install the latest LTS from https://nodejs.org.

## Setup

```bash
cd server
npm install
cp .env.example .env      # adjust values if needed
npm run seed               # creates the DB file + demo products/users
npm run dev                 # starts the API on http://localhost:4000 (auto-restarts on file changes)
```

Run `npm start` instead of `npm run dev` for a plain (non-watch) run in production.

The SQLite database file is created at `server/data/kaivorn.db`. Delete it and re-run `npm run seed`
to reset everything back to the demo data.

## Demo accounts (created by the seed script)

| Role     | Email               | Password    |
|----------|---------------------|-------------|
| Admin    | admin@kaivorn.com   | admin123    |
| Customer | demo@kaivorn.com    | password123 |

Sign in with the admin account at `/login` on the frontend, then visit `/admin` to manage
products and orders.

## Environment variables (`.env`)

| Variable       | Default                          | Description                          |
|----------------|-----------------------------------|---------------------------------------|
| `PORT`         | `4000`                            | Port the API listens on               |
| `JWT_SECRET`   | `kaivorn-dev-secret-change-me`    | **Change this in production.**        |
| `CORS_ORIGIN`  | `*`                                | Set to your frontend's origin in prod |

## Connecting the frontend

In the project root (not `server/`), copy `.env.example` to `.env` and set:

```
VITE_API_URL=http://localhost:4000
```

The frontend automatically falls back to its bundled static product catalog if the API is
unreachable, so the storefront still works for browsing even without the backend running —
but checkout, order tracking, login, and the admin panel all require the backend to be up.

## API Reference

All responses are JSON. Protected routes require an `Authorization: Bearer <token>` header
(the token is returned from `/api/auth/login` or `/api/auth/register`).

### Auth
| Method | Path                | Auth  | Description                     |
|--------|----------------------|-------|----------------------------------|
| POST   | `/api/auth/register` | No    | `{ name, email, password }` → creates a customer account |
| POST   | `/api/auth/login`    | No    | `{ email, password }` → `{ token, user }` |
| GET    | `/api/auth/me`       | Yes   | Returns the current user         |

### Products
| Method | Path                  | Auth   | Description                          |
|--------|------------------------|--------|----------------------------------------|
| GET    | `/api/products`        | No     | List, supports `?search=&category=&badge=` |
| GET    | `/api/products/:id`    | No     | Single product                        |
| POST   | `/api/products`        | Admin  | Create a product                      |
| PUT    | `/api/products/:id`    | Admin  | Partial update                        |
| DELETE | `/api/products/:id`    | Admin  | Delete a product                      |

### Orders
| Method | Path                        | Auth          | Description                                     |
|--------|------------------------------|---------------|---------------------------------------------------|
| POST   | `/api/orders`                | No (guest ok) | Create an order from checkout                     |
| GET    | `/api/orders`                | Yes           | Your own orders (`?all=true` + admin → every order) |
| GET    | `/api/orders/track/:id`      | No            | Public tracking lookup by order ID (e.g. `KV-82651`) |
| GET    | `/api/orders/:id`             | Yes           | Full order detail (owner or admin only)            |
| PUT    | `/api/orders/:id/status`     | Admin         | `{ status, location? }` — advances the shipment timeline |

Valid `status` values: `Processing`, `Packed`, `Shipped`, `In Transit`, `Out for Delivery`,
`Delivered`, `Cancelled`.

`POST /api/orders` also accepts:
- `paymentMethod`: `"Card"` | `"PayPal"` | `"Apple Pay"` | `"Cash on Delivery"` (defaults to `"Card"`)
- `destinationCountry`: used by the frontend to decide whether to display Taka or Dollars
- `redeemPoints`: number of loyalty points to redeem as a discount (1 point = 1 base-currency unit off)

Every order automatically earns the customer loyalty points (5% of the subtotal, rounded down),
credited to their account immediately. Cancelling an order reverses any points earned/redeemed
by it.

### Reviews
| Method | Path                                      | Auth        | Description                          |
|--------|---------------------------------------------|-------------|-----------------------------------------|
| GET    | `/api/products/:productId/reviews`          | No          | List reviews for a product, newest first |
| POST   | `/api/products/:productId/reviews`          | Yes         | Create a review — `multipart/form-data` with `rating`, `comment`, optional `photo` file |
| DELETE | `/api/products/:productId/reviews/:reviewId`| Yes (owner) | Delete your own review (or any review, if admin) |

Submitting a review automatically recalculates that product's average rating and review count.

### Admin
| Method | Path                    | Auth  | Description                              |
|--------|--------------------------|-------|--------------------------------------------|
| GET    | `/api/admin/stats`       | Admin | Revenue, order counts, category breakdown, low stock |
| GET    | `/api/admin/customers`   | Admin | Customers with order totals               |

### Coupons / Promo codes
| Method | Path | Notes |
|---|---|---|
| POST | `/api/coupons/validate` | `{code, subtotal}` → `{valid, discount}` or 400 `{error}` |
| GET/POST | `/api/admin/coupons` | Admin. Create: `{code, type: "percent"\|"fixed", value, minOrderValue?, maxUses?, expiresAt?}` |
| PUT/DELETE | `/api/admin/coupons/:code` | Admin. Update (e.g. `{active:false}`) / delete |

Send `couponCode` in `POST /api/orders`; the server re-validates it and applies it before loyalty points.

### Order cancellation
`PUT /api/orders/:id/cancel` — owner (or admin) only, and only while status is `Processing` or `Packed`. Restores stock, loyalty points and the coupon redemption.

### Referrals
- `POST /api/auth/register` accepts optional `referralCode`.
- `GET /api/auth/referrals` — your code, referral list and bonus totals.
- Both sides get `REFERRAL_BONUS_POINTS` (default 50) once, when the referred user's **first order is Delivered**.

### CSV export (admin)
`GET /api/admin/export/orders`, `/customers`, `/products` — UTF-8 CSV (Excel-friendly), formula-injection safe.

## Security notes

Built in:
- Prices, product names and totals are computed **on the server** from the database; client-sent prices/quantities/user IDs are never trusted (quantities must be whole numbers 1–99).
- The order owner comes from the signed JWT, not the request body.
- Public order tracking (`/api/orders/track/:id`) returns tracking info only — no name, email, phone or address.
- Rate limits on login, register, promo-code checks and tracking lookups; basic security headers; generic messages for server errors.
- Passwords hashed with bcrypt; admin routes require an admin JWT; uploads are restricted to small images.
- The server **refuses to start in production** with the default `JWT_SECRET`.

Before deploying for real: set `NODE_ENV=production`, a random `JWT_SECRET` (32+ chars), `CORS_ORIGIN` (your frontend URL), `ADMIN_PASSWORD` (used by `npm run seed`), and `TRUST_PROXY=1` behind a proxy. The demo customer account is not created in production. Use HTTPS. Not covered: email verification, password reset, payment-gateway security — add these before taking real money.

## Notes / production hardening ideas

This is set up for local development and demos. Before deploying for real:
- Set a strong, unique `JWT_SECRET`
- Restrict `CORS_ORIGIN` to your actual frontend domain
- Put the API behind HTTPS
- Add rate limiting on `/api/auth/*`
- Consider requiring the customer's email on the public tracking endpoint (not just the order ID) if order IDs are guessable

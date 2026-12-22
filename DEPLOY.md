# Deploying KAIVORN (one service: storefront + API)

In production the Express server also serves the built React site, so the whole app is a single web service with a single URL (no CORS setup).

## Render (free tier works for a portfolio demo)

1. Push this repo to GitHub.
2. Render → **New → Web Service** → connect the `kaivorn` repo.
3. Settings:
   - **Runtime:** Node
   - **Build Command:** `npm install --include=dev && npm run build && npm install --prefix server`
   - **Start Command:** `npm start --prefix server`
4. **Environment variables**

   | Key | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `NODE_VERSION` | `22` (Node ≥ 22.5 is required for the built-in SQLite) |
   | `JWT_SECRET` | 48+ random chars: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `ADMIN_PASSWORD` | a strong password for `admin@kaivorn.com` |
   | `SEED_DEMO_USER` | `true` (optional: creates `demo@kaivorn.com` / `password123` so visitors can try checkout) |
   | `TRUST_PROXY` | `1` |

5. Deploy. The start command seeds the database (products + accounts) automatically, then launches the server.

## Good to know
- **SQLite on free hosting is ephemeral:** orders, new accounts and uploaded review photos can be wiped when the service restarts or redeploys. Fine for a demo; use a persistent disk or a hosted database for real customers.
- Free services may "sleep" when idle, so the first request can take ~30–60 s.
- Product images are loaded from Unsplash URLs.
- The server refuses to start in production without a strong `JWT_SECRET`, and refuses to seed without `ADMIN_PASSWORD`.

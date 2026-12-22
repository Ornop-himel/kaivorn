
  # KAIVORN

  This is a code bundle for KAIVORN. The original project is available at https://www.figma.com/design/P0SQIpYxPp0xQXZrpWtI8Y/KAIVORN.

  A full e-commerce experience: storefront, cart, checkout, delivery tracking, customer accounts,
  loyalty points, product reviews, and an admin panel — backed by a real Node.js/Express/SQLite
  API in `server/`.

  ## Running the code

  You need **two terminals** — one for the backend API, one for the frontend.

  ### 1. Backend (API + database)

  ```bash
  cd server
  npm install
  cp .env.example .env
  npm run seed     # creates the SQLite DB with demo products + accounts
  npm run dev       # starts the API on http://localhost:4000
  ```

  See `server/README.md` for full API documentation and demo login credentials.

  ### 2. Frontend

  In a separate terminal, from the project root:

  ```bash
  cp .env.example .env    # points the frontend at the backend (defaults to localhost:4000)
  npm i
  npm run dev
  ```

  Open the printed local URL (usually http://localhost:5173). Sign in with the seeded admin
  account (`admin@kaivorn.com` / `admin123`) and visit `/admin` to manage the store, or
  `demo@kaivorn.com` / `password123` as a regular customer.

  > If the backend isn't running, the storefront still works for browsing (it falls back to a
  > bundled static product catalog), but checkout, login, order tracking, reviews, and the admin
  > panel all need the backend to be up.

  ## Feature notes

  - **Currency**: prices display in Bangladeshi Taka (৳) by default. At checkout, selecting a
    shipping country other than Bangladesh switches the displayed currency to US Dollars. This
    is a display-only conversion (fixed rate in `src/app/lib/currency.ts`) — no live forex API.
  - **Cash on Delivery**: available as a payment option at checkout alongside the (demo) card/
    PayPal/Apple Pay options.
  - **Order cancel**: customers can cancel their own order from the dashboard until it ships; stock, points and promo usage are restored.
  - **Promo codes**: admins create percent/fixed codes (limits, expiry) in Admin → Coupons; customers apply them at checkout.
  - **Refer & Earn**: every account gets a referral code (Dashboard → Refer & Earn, `/register?ref=CODE`); both sides earn 50 points after the friend's first delivered order.
  - **CSV export**: Admin → Orders / Customers / Products → Export CSV.
  - **Loyalty points**: customers earn points automatically on every order (5% of the order
    subtotal) and can redeem them for a discount at checkout. Visible on the Dashboard page.
  - **Product reviews**: customers can leave a star rating, comment, and an optional photo on
    any product page. Photos are stored in `server/uploads/` and served by the backend.
  - **"Complete The Look"**: AI/rule-based outfit suggestions on each product page — see
    `server/README.md` for how to optionally enable real Claude-generated suggestions.
  - **WhatsApp button**: floating support button on every page. Update the placeholder phone
    number in `src/app/components/WhatsAppButton.tsx` with your real WhatsApp Business number
    before going live.
  - **Authenticity certificates**: each order gets a QR-coded certificate (from the Dashboard's
    Orders tab) linking to a public `/verify/:orderId` page.
  - **Wishlist sharing**: the Dashboard's Wishlist tab has a "Share Wishlist" button that copies
    a public, read-only link (`/wishlist/:ids`) to the clipboard.
  - **Recently Viewed** and **Find My Size** (height/weight-based size suggestion) both appear
    on product pages.

  ## Project structure

  ```
  src/app/            React frontend (pages, components, contexts, API client)
  server/              Express + SQLite backend API
  server/src/routes/  Auth, products, orders, reviews, admin endpoints
  server/src/db/       Schema + seed data
  server/uploads/      User-uploaded review photos
  ```
  ENDOFFILE
echo DONE

## Deploying
See [DEPLOY.md](DEPLOY.md) for a one-service deployment guide (Render).

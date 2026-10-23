import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, "kaivorn.db");

// Node's built-in SQLite driver (available Node 22.5+, no native compilation required —
// this avoids the node-gyp/Python build step that better-sqlite3 needs).
export const rawDb = new DatabaseSync(dbPath);
rawDb.exec("PRAGMA journal_mode = WAL;");
rawDb.exec("PRAGMA foreign_keys = ON;");

// Thin wrapper that mimics the small subset of the better-sqlite3 API this project uses
// (db.prepare(sql).run/get/all, db.exec, db.transaction) so the rest of the codebase
// doesn't need to change.
function normalizeParams(params) {
  // node:sqlite's .run()/.get()/.all() accept either an object of named params or
  // positional args. We always call with a single arg (object or array) from our routes.
  if (params.length === 1 && params[0] && typeof params[0] === "object" && !Array.isArray(params[0])) {
    return [params[0]];
  }
  return params;
}

function wrapStatement(stmt) {
  return {
    run: (...params) => {
      const info = stmt.run(...normalizeParams(params));
      return { lastInsertRowid: info.lastInsertRowid, changes: info.changes };
    },
    get: (...params) => stmt.get(...normalizeParams(params)),
    all: (...params) => stmt.all(...normalizeParams(params)),
  };
}

export const db = {
  exec: (sql) => rawDb.exec(sql),
  prepare: (sql) => wrapStatement(rawDb.prepare(sql)),
  transaction: (fn) => {
    return (...args) => {
      rawDb.exec("BEGIN");
      try {
        const result = fn(...args);
        rawDb.exec("COMMIT");
        return result;
      } catch (err) {
        rawDb.exec("ROLLBACK");
        throw err;
      }
    };
  },
};

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer', -- 'customer' | 'admin'
  loyalty_points INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subtitle TEXT,
  price REAL NOT NULL,
  original_price REAL,
  images TEXT NOT NULL DEFAULT '[]',      -- JSON array
  category TEXT NOT NULL,
  subcategory TEXT,
  colors TEXT NOT NULL DEFAULT '[]',      -- JSON array of {name,hex}
  sizes TEXT NOT NULL DEFAULT '[]',       -- JSON array
  badge TEXT,
  rating REAL DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  description TEXT,
  material TEXT,
  fit TEXT,
  care TEXT,
  sku TEXT,
  in_stock INTEGER NOT NULL DEFAULT 1,
  stock_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,                    -- e.g. KV-82651
  user_id INTEGER REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'Processing', -- Processing|Packed|Shipped|In Transit|Out for Delivery|Delivered|Cancelled
  subtotal REAL NOT NULL DEFAULT 0,
  shipping_fee REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL DEFAULT 'Card', -- Card|PayPal|Apple Pay|Cash on Delivery
  points_earned INTEGER NOT NULL DEFAULT 0,
  points_redeemed INTEGER NOT NULL DEFAULT 0,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  shipping_address TEXT,
  destination_city TEXT,
  destination_country TEXT DEFAULT 'Bangladesh',
  courier TEXT DEFAULT 'Pathao Courier',
  courier_phone TEXT DEFAULT '+880 1XXX-XXXXXX',
  current_location TEXT DEFAULT 'KAIVORN Warehouse, Dhaka',
  eta TEXT,
  placed_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT,
  name TEXT NOT NULL,
  variant TEXT,
  qty INTEGER NOT NULL DEFAULT 1,
  price REAL NOT NULL,
  image TEXT
);

CREATE TABLE IF NOT EXISTS order_tracking_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  step_order INTEGER NOT NULL,
  label TEXT NOT NULL,
  description TEXT,
  done INTEGER NOT NULL DEFAULT 0,
  is_current INTEGER NOT NULL DEFAULT 0,
  timestamp TEXT
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  user_name TEXT NOT NULL,
  rating INTEGER NOT NULL,               -- 1 to 5
  comment TEXT,
  photo_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'percent',   -- 'percent' | 'fixed' (fixed = base USD amount)
  value REAL NOT NULL,
  min_order_value REAL NOT NULL DEFAULT 0,
  max_uses INTEGER,                       -- NULL = unlimited
  used_count INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT,                        -- NULL = never
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS referrals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  referrer_id INTEGER NOT NULL REFERENCES users(id),
  referred_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
  bonus_awarded INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_tracking_order ON order_tracking_events(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
`);

// Lightweight migrations for databases created before these columns existed.
function addColumnIfMissing(table, column, ddl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
}
addColumnIfMissing("users", "referral_code", "TEXT");
addColumnIfMissing("users", "referred_by", "INTEGER");
addColumnIfMissing("orders", "coupon_code", "TEXT");
addColumnIfMissing("orders", "coupon_discount", "REAL NOT NULL DEFAULT 0");
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)");

export default db;

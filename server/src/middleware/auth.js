import jwt from "jsonwebtoken";

const DEV_SECRET = "kaivorn-dev-secret-change-me";
const JWT_SECRET = process.env.JWT_SECRET || DEV_SECRET;

// A publicly known secret would let anyone forge an admin token, so refuse to start with it in production.
if (process.env.NODE_ENV === "production" && (JWT_SECRET === DEV_SECRET || JWT_SECRET.length < 32)) {
  throw new Error("Set a strong JWT_SECRET (32+ random characters) in the environment before running in production.");
}
if (JWT_SECRET === DEV_SECRET) {
  console.warn("[security] Using the default development JWT_SECRET. Fine locally; NEVER deploy like this.");
}

export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

// Populates req.user if a valid token is present; does not block the request.
export function attachUser(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch {
      req.user = null;
    }
  }
  next();
}

// Blocks the request unless a valid token is present.
export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Authentication required." });
  next();
}

// Blocks the request unless the authenticated user is an admin.
export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Authentication required." });
  if (req.user.role !== "admin") return res.status(403).json({ error: "Admin access required." });
  next();
}

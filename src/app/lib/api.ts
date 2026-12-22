// Lightweight typed client for the KAIVORN backend (server/).
// API origin. Local dev (npm run dev): defaults to http://localhost:4000, or set VITE_API_URL in a .env file.
// Production build: defaults to "" (same origin), because the Express server serves both the site and /api.

const ENV = (import.meta as any).env ?? {};
export const API_BASE: string = ENV.VITE_API_URL ?? (ENV.DEV ? "http://localhost:4000" : "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getToken(): string | null {
  return localStorage.getItem("kv_token");
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem("kv_token", token);
  else localStorage.removeItem("kv_token");
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json().catch(() => ({})) : undefined;

  if (!res.ok) {
    throw new ApiError((body && (body as any).error) || res.statusText, res.status);
  }
  return body as T;
}

// ---------- Types ----------
export interface ApiProduct {
  id: string;
  name: string;
  subtitle?: string;
  price: number;
  originalPrice?: number;
  images: string[];
  category: string;
  subcategory?: string;
  colors: { name: string; hex: string }[];
  sizes: string[];
  badge?: "New" | "Best Seller" | "Trending" | "Sale";
  rating: number;
  reviewCount: number;
  description: string;
  material: string;
  fit: string;
  care: string;
  sku: string;
  inStock: boolean;
  stockCount: number;
}

export interface ApiOrderItem {
  productId?: string;
  name: string;
  variant?: string;
  qty: number;
  price: number;
  image?: string;
}

export interface ApiTrackingStep {
  label: string;
  description: string;
  timestamp: string | null;
  done: boolean;
  current: boolean;
}

export interface ApiOrder {
  id: string;
  status: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  pointsEarned: number;
  pointsRedeemed: number;
  couponCode?: string | null;
  couponDiscount?: number;
  canCancel?: boolean;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress: string;
  destination?: string;
  destinationCountry?: string;
  courier: string;
  courierPhone: string;
  currentLocation: string;
  eta: string;
  placedAt: string;
  updatedAt: string;
  items: ApiOrderItem[];
  steps: ApiTrackingStep[];
}

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  loyaltyPoints: number;
  referralCode?: string | null;
  createdAt: string;
}

// ---------- Auth ----------
export const authApi = {
  register: (name: string, email: string, password: string, referralCode?: string) =>
    request<{ token: string; user: ApiUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, referralCode: referralCode || undefined }),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: ApiUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<{ user: ApiUser }>("/api/auth/me"),
  referrals: () =>
    request<{
      referralCode: string;
      bonusPoints: number;
      totalReferred: number;
      totalBonusEarned: number;
      referrals: { name: string; bonusAwarded: boolean; joinedAt: string }[];
    }>("/api/auth/referrals"),
};

// ---------- Coupons ----------
export interface ApiCoupon {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrderValue: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
  createdAt: string;
}

export const couponsApi = {
  validate: (code: string, subtotal: number) =>
    request<{ valid: true; code: string; type: "percent" | "fixed"; value: number; discount: number }>(
      "/api/coupons/validate",
      { method: "POST", body: JSON.stringify({ code, subtotal }) }
    ),
};

// ---------- Products ----------
export const productsApi = {
  list: (params: { search?: string; category?: string; badge?: string } = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ products: ApiProduct[] }>(`/api/products${suffix}`);
  },
  get: (id: string) => request<{ product: ApiProduct }>(`/api/products/${id}`),
  styleSuggestions: (id: string) =>
    request<{ suggestions: { id: string; name: string; image?: string; price: number; reason: string }[]; source: "ai" | "rules" }>(
      `/api/products/${id}/style-suggestions`
    ),
  create: (product: Partial<ApiProduct>) =>
    request<{ product: ApiProduct }>("/api/products", { method: "POST", body: JSON.stringify(product) }),
  update: (id: string, product: Partial<ApiProduct>) =>
    request<{ product: ApiProduct }>(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(product) }),
  remove: (id: string) => request<void>(`/api/products/${id}`, { method: "DELETE" }),
};

// ---------- Orders ----------
export const ordersApi = {
  create: (payload: {
    items: ApiOrderItem[];
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    shippingAddress: string;
    destination?: string;
    destinationCountry?: string;
    shippingFee?: number;
    userId?: number;
    paymentMethod?: "Card" | "PayPal" | "Apple Pay" | "Cash on Delivery";
    redeemPoints?: number;
    couponCode?: string;
  }) =>
    request<{ order: ApiOrder; loyaltyPointsBalance?: number }>("/api/orders", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  mine: () => request<{ orders: ApiOrder[] }>("/api/orders"),
  all: () => request<{ orders: ApiOrder[] }>("/api/orders?all=true"),
  get: (id: string) => request<{ order: ApiOrder }>(`/api/orders/${id}`),
  track: (id: string) => request<{ order: ApiOrder }>(`/api/orders/track/${id}`),
  cancel: (id: string) =>
    request<{ order: ApiOrder; loyaltyPointsBalance?: number }>(`/api/orders/${id}/cancel`, { method: "PUT" }),
  updateStatus: (id: string, status: string, location?: string) =>
    request<{ order: ApiOrder }>(`/api/orders/${id}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, location }),
    }),
};

// ---------- Reviews ----------
export interface ApiReview {
  id: number;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  photoUrl?: string | null;
  createdAt: string;
}

export const reviewsApi = {
  list: (productId: string) => request<{ reviews: ApiReview[] }>(`/api/products/${productId}/reviews`),
  create: async (productId: string, data: { rating: number; comment: string; photo?: File | null }) => {
    const token = getToken();
    const form = new FormData();
    form.append("rating", String(data.rating));
    form.append("comment", data.comment);
    if (data.photo) form.append("photo", data.photo);

    const res = await fetch(`${API_BASE}/api/products/${productId}/reviews`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError((body as any).error || res.statusText, res.status);
    return body as { review: ApiReview };
  },
  remove: (productId: string, reviewId: number) =>
    request<void>(`/api/products/${productId}/reviews/${reviewId}`, { method: "DELETE" }),
};

// ---------- Admin ----------
export const adminApi = {
  stats: () =>
    request<{
      revenue: number;
      orderCount: number;
      customerCount: number;
      productCount: number;
      revenueByMonth: { month: string; revenue: number; orders: number }[];
      categoryBreakdown: { name: string; unitsSold: number }[];
      lowStock: { id: string; name: string; stockCount: number }[];
    }>("/api/admin/stats"),
  customers: () =>
    request<{
      customers: { id: number; name: string; email: string; joinedAt: string; orderCount: number; totalSpent: number }[];
    }>("/api/admin/customers"),
  coupons: () => request<{ coupons: ApiCoupon[] }>("/api/admin/coupons"),
  createCoupon: (c: { code: string; type: "percent" | "fixed"; value: number; minOrderValue?: number; maxUses?: number | null; expiresAt?: string | null }) =>
    request<{ coupon: ApiCoupon }>("/api/admin/coupons", { method: "POST", body: JSON.stringify(c) }),
  updateCoupon: (code: string, patch: Partial<{ active: boolean; value: number; type: string; minOrderValue: number; maxUses: number | null; expiresAt: string | null }>) =>
    request<{ coupon: ApiCoupon }>(`/api/admin/coupons/${code}`, { method: "PUT", body: JSON.stringify(patch) }),
  deleteCoupon: (code: string) => request<{ ok: true }>(`/api/admin/coupons/${code}`, { method: "DELETE" }),
  // CSV needs the auth header, so it can't be a plain <a href>; fetch as a blob and trigger a download.
  downloadCsv: async (kind: "orders" | "customers" | "products") => {
    const token = getToken();
    const res = await fetch(`${API_BASE}/api/admin/export/${kind}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      throw new ApiError((b as any).error || res.statusText, res.status);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kaivorn-${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};

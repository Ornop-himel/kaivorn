import { useState, useEffect, useCallback } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { Package, ShoppingBag, Users, DollarSign, TrendingUp, AlertTriangle, Search, Trash2, Eye, RefreshCw, Plus, Pencil, Download, Tag } from "lucide-react";
import { Link } from "react-router";
import { adminApi, ordersApi, productsApi, ApiProduct, ApiOrder, ApiCoupon, ApiError } from "../lib/api";
import { formatPrice } from "../lib/currency";
import { ProductFormModal } from "../components/ProductFormModal";

const PALETTE = ["#C9A84C", "#FFFFFF", "#999999", "#5A5A5A", "#333333", "#B0B0B0"];

const STATUS_STYLES: Record<string, string> = {
  Delivered: "text-green-400 bg-green-400/10",
  "In Transit": "text-[#C9A84C] bg-[#C9A84C]/10",
  "Out for Delivery": "text-[#C9A84C] bg-[#C9A84C]/10",
  Shipped: "text-[#C9A84C] bg-[#C9A84C]/10",
  Packed: "text-white/60 bg-white/5",
  Processing: "text-white/50 bg-white/5",
  Cancelled: "text-red-400 bg-red-400/10",
};

const ORDER_STATUSES = ["Processing", "Packed", "Shipped", "In Transit", "Out for Delivery", "Delivered", "Cancelled"];

const ADMIN_TABS = ["Overview", "Products", "Orders", "Customers", "Coupons"];

function StatCard({ label, value, delta, icon: Icon, accent = false }: { label: string; value: string; delta?: string; icon: React.ElementType; accent?: boolean }) {
  return (
    <div className={`bg-[#0D0D0D] border ${accent ? "border-[#C9A84C]/30" : "border-white/8"} p-5`}>
      <div className="flex items-start justify-between mb-4">
        <span className={`text-xs tracking-[0.15em] uppercase ${accent ? "text-[#C9A84C]" : "text-white/30"}`}>{label}</span>
        <div className={`w-8 h-8 flex items-center justify-center ${accent ? "bg-[#C9A84C]/10" : "bg-white/5"}`}>
          <Icon size={14} className={accent ? "text-[#C9A84C]" : "text-white/40"} />
        </div>
      </div>
      <p className="text-white text-2xl font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{value}</p>
      {delta && <p className="text-green-400 text-xs mt-1.5 flex items-center gap-1"><TrendingUp size={11} /> {delta}</p>}
    </div>
  );
}

type Stats = Awaited<ReturnType<typeof adminApi.stats>>;
type Customers = Awaited<ReturnType<typeof adminApi.customers>>["customers"];

export function AdminPage() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [productSearch, setProductSearch] = useState("");

  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [customers, setCustomers] = useState<Customers>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ApiProduct | null>(null);
  const [coupons, setCoupons] = useState<ApiCoupon[]>([]);
  const [couponForm, setCouponForm] = useState({ code: "", type: "percent" as "percent" | "fixed", value: "", minOrderValue: "", maxUses: "", expiresAt: "" });
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, productsRes, ordersRes, customersRes, couponsRes] = await Promise.all([
        adminApi.stats(),
        productsApi.list(),
        ordersApi.all(),
        adminApi.customers(),
        adminApi.coupons(),
      ]);
      setStats(statsRes);
      setProducts(productsRes.products);
      setOrders(ordersRes.orders);
      setCustomers(customersRes.customers);
      setCoupons(couponsRes.coupons);
    } catch (e) {
      setError("Couldn't load admin data. Make sure the backend server is running and you're signed in as an admin.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleDeleteProduct(id: string) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    try {
      await productsApi.remove(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert("Could not delete product.");
    }
  }

  function openAddProduct() {
    setEditingProduct(null);
    setProductModalOpen(true);
  }

  function openEditProduct(p: ApiProduct) {
    setEditingProduct(p);
    setProductModalOpen(true);
  }

  function handleProductSaved(saved: ApiProduct) {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
    });
    setProductModalOpen(false);
    setEditingProduct(null);
  }

  async function handleStatusChange(orderId: string, status: string) {
    setUpdatingOrderId(orderId);
    try {
      const { order } = await ordersApi.updateStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? order : o)));
    } catch {
      alert("Could not update order status.");
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function handleExport(kind: "orders" | "customers" | "products") {
    setExporting(kind);
    try {
      await adminApi.downloadCsv(kind);
    } catch {
      alert("Could not export CSV.");
    } finally {
      setExporting(null);
    }
  }

  function ExportButton({ kind }: { kind: "orders" | "customers" | "products" }) {
    return (
      <button onClick={() => handleExport(kind)} disabled={exporting === kind}
        className="flex items-center gap-2 text-xs text-white/60 hover:text-[#C9A84C] bg-white/5 px-3 py-2 border border-white/10 hover:border-[#C9A84C]/40 transition-colors tracking-widest uppercase disabled:opacity-50">
        <Download size={12} /> {exporting === kind ? "Exporting..." : "Export CSV"}
      </button>
    );
  }

  async function handleCreateCoupon(e: React.FormEvent) {
    e.preventDefault();
    setCouponMsg(null);
    try {
      const { coupon } = await adminApi.createCoupon({
        code: couponForm.code,
        type: couponForm.type,
        value: Number(couponForm.value),
        minOrderValue: couponForm.minOrderValue ? Number(couponForm.minOrderValue) : 0,
        maxUses: couponForm.maxUses ? Number(couponForm.maxUses) : null,
        expiresAt: couponForm.expiresAt ? new Date(couponForm.expiresAt + "T23:59:59").toISOString() : null,
      });
      setCoupons((prev) => [coupon, ...prev]);
      setCouponForm({ code: "", type: "percent", value: "", minOrderValue: "", maxUses: "", expiresAt: "" });
    } catch (err) {
      setCouponMsg(err instanceof ApiError ? err.message : "Could not create coupon.");
    }
  }

  async function handleToggleCoupon(c: ApiCoupon) {
    try {
      const { coupon } = await adminApi.updateCoupon(c.code, { active: !c.active });
      setCoupons((prev) => prev.map((x) => (x.code === c.code ? coupon : x)));
    } catch {
      alert("Could not update coupon.");
    }
  }

  async function handleDeleteCoupon(code: string) {
    if (!confirm(`Delete coupon ${code}?`)) return;
    try {
      await adminApi.deleteCoupon(code);
      setCoupons((prev) => prev.filter((x) => x.code !== code));
    } catch {
      alert("Could not delete coupon.");
    }
  }

  const filteredProducts = products.filter(
    (p) => p.name.toLowerCase().includes(productSearch.toLowerCase()) || p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const revenueData = (stats?.revenueByMonth || []).map((m) => ({ month: m.month, revenue: m.revenue, orders: m.orders }));
  const totalCategoryUnits = (stats?.categoryBreakdown || []).reduce((s, c) => s + c.unitsSold, 0) || 1;
  const categoryData = (stats?.categoryBreakdown || [])
    .filter((c) => c.name)
    .map((c, i) => ({ name: c.name, value: Math.round((c.unitsSold / totalCategoryUnits) * 100), color: PALETTE[i % PALETTE.length] }));

  const avgOrderValue = stats && stats.orderCount > 0 ? stats.revenue / stats.orderCount : 0;

  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      {/* Admin header */}
      <div className="bg-[#0D0D0D] border-b border-white/8">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between py-5 border-b border-white/6">
            <div>
              <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase">Admin Panel</p>
              <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem" }}>KAIVORN Command Centre</h1>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={loadAll} className="flex items-center gap-2 text-xs text-white/40 hover:text-white bg-white/5 px-3 py-2 border border-white/10 transition-colors">
                <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Refresh
              </button>
              <div className="flex items-center gap-2 text-xs text-white/40 bg-white/5 px-3 py-2 border border-white/10">
                <span className="w-2 h-2 bg-green-400 rounded-full" />
                Live
              </div>
            </div>
          </div>
          {/* Tabs */}
          <div className="flex overflow-x-auto">
            {ADMIN_TABS.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`py-4 px-5 text-xs font-semibold tracking-[0.15em] uppercase whitespace-nowrap border-b-2 transition-all ${activeTab === tab ? "border-white text-white" : "border-transparent text-white/30 hover:text-white/60"}`}>
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-8">
        {error && (
          <div className="mb-6 flex items-start gap-2 bg-red-500/5 border border-red-500/20 px-4 py-3">
            <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-xs">{error}</p>
          </div>
        )}

        {/* Overview */}
        {activeTab === "Overview" && (
          <div className="space-y-8">
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Total Revenue" value={formatPrice(stats?.revenue ?? 0)} icon={DollarSign} accent />
              <StatCard label="Total Orders" value={String(stats?.orderCount ?? 0)} icon={ShoppingBag} />
              <StatCard label="Customers" value={String(stats?.customerCount ?? 0)} icon={Users} />
              <StatCard label="Products" value={String(stats?.productCount ?? products.length)} icon={Package} />
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Revenue chart */}
              <div className="md:col-span-2 bg-[#0D0D0D] border border-white/8 p-5">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-white font-bold text-sm tracking-wide">Revenue Overview</h3>
                  <span className="text-white/30 text-xs">By month</span>
                </div>
                {revenueData.length === 0 ? (
                  <p className="text-white/30 text-xs py-12 text-center">No orders yet — revenue will appear here once orders come in.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" tick={{ fill: "#555", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#555", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v/1000}k`} />
                      <Tooltip contentStyle={{ background: "#111", border: "1px solid #222", color: "#fff", borderRadius: 0 }} formatter={(v: number) => [formatPrice(v), "Revenue"]} />
                      <Area type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2} fill="url(#goldGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Category pie */}
              <div className="bg-[#0D0D0D] border border-white/8 p-5">
                <h3 className="text-white font-bold text-sm tracking-wide mb-5">Sales by Category</h3>
                {categoryData.length === 0 ? (
                  <p className="text-white/30 text-xs py-8 text-center">No sales data yet.</p>
                ) : (
                  <div className="flex flex-col items-center">
                    <ResponsiveContainer width="100%" height={140}>
                      <PieChart>
                        <Pie data={categoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value">
                          {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: "#111", border: "1px solid #222", color: "#fff", borderRadius: 0 }} formatter={(v: number) => [`${v}%`, ""]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 w-full mt-2">
                      {categoryData.map(c => (
                        <div key={c.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: c.color }} />
                            <span className="text-white/50">{c.name}</span>
                          </div>
                          <span className="text-white font-semibold">{c.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Orders bar chart + recent orders */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-[#0D0D0D] border border-white/8 p-5">
                <h3 className="text-white font-bold text-sm tracking-wide mb-5">Orders / Month</h3>
                {revenueData.length === 0 ? (
                  <p className="text-white/30 text-xs py-12 text-center">No data yet.</p>
                ) : (
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={revenueData} barSize={16}>
                      <XAxis dataKey="month" tick={{ fill: "#555", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#555", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: "#111", border: "1px solid #222", color: "#fff", borderRadius: 0 }} />
                      <Bar dataKey="orders" fill="#C9A84C" opacity={0.8} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Recent orders */}
              <div className="md:col-span-2 bg-[#0D0D0D] border border-white/8 p-5">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-white font-bold text-sm tracking-wide">Recent Orders</h3>
                  <button onClick={() => setActiveTab("Orders")} className="text-white/30 text-xs hover:text-white transition-colors tracking-widest uppercase">View All</button>
                </div>
                <div className="space-y-3">
                  {orders.length === 0 && <p className="text-white/30 text-xs py-6 text-center">No orders yet.</p>}
                  {orders.slice(0, 4).map(order => (
                    <div key={order.id} className="flex items-center gap-3 border-b border-white/6 pb-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-semibold">{order.customerName} <span className="text-white/30 font-normal">— #{order.id}</span></p>
                        <p className="text-white/30 text-[10px] truncate">{order.items.map(i => i.name).join(", ")}</p>
                      </div>
                      <span className={`text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 ${STATUS_STYLES[order.status] || "text-white/50 bg-white/5"}`}>{order.status}</span>
                      <span className="text-white text-xs font-bold flex-shrink-0">{formatPrice(order.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Low stock alert */}
            {stats && stats.lowStock.length > 0 && (
              <div className="bg-[#C9A84C]/5 border border-[#C9A84C]/20 p-4 flex items-start gap-3">
                <AlertTriangle size={16} className="text-[#C9A84C] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#C9A84C] text-xs font-bold tracking-wide">Low Stock Alert</p>
                  <p className="text-white/40 text-xs mt-1">
                    {stats.lowStock.map(p => p.name).join(", ")} — reorder recommended.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Products */}
        {activeTab === "Products" && (
          <div>
            <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
              <div className="relative flex-1 max-w-sm">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="text" placeholder="Search products..." value={productSearch} onChange={e => setProductSearch(e.target.value)}
                  className="w-full bg-[#0D0D0D] border border-white/10 pl-9 pr-4 py-2.5 text-white text-xs placeholder-white/25 outline-none focus:border-white/25 transition-colors"
                  style={{ fontFamily: "'Jost', sans-serif" }}
                />
              </div>
              <div className="flex items-center gap-4">
                <span className="text-white/30 text-xs">{filteredProducts.length} products</span>
                <ExportButton kind="products" />
                <button onClick={openAddProduct}
                  className="flex items-center gap-2 bg-[#C9A84C] text-black text-xs font-bold tracking-widest uppercase px-4 py-2.5 hover:bg-white transition-colors">
                  <Plus size={14} /> Add Product
                </button>
              </div>
            </div>
            <div className="bg-[#0D0D0D] border border-white/8 overflow-hidden overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/8">
                    {["Product", "Category", "Price", "Stock", "Status", "Actions"].map(h => (
                      <th key={h} className="text-left px-5 py-3.5 text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(p => (
                    <tr key={p.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-12 bg-[#111] overflow-hidden flex-shrink-0">
                            {p.images[0] && <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <p className="text-white text-xs font-semibold">{p.name}</p>
                            <p className="text-white/30 text-[10px]">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-white/50 text-xs">{p.category}</td>
                      <td className="px-5 py-4 text-white text-xs font-semibold">{formatPrice(p.price)}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-bold ${p.stockCount <= 12 ? "text-[#C9A84C]" : "text-white/60"}`}>{p.stockCount} units</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 ${p.inStock ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"}`}>
                          {p.inStock ? "Active" : "Out of Stock"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Link to={`/product/${p.id}`}><Eye size={13} className="text-white/30 hover:text-white transition-colors cursor-pointer" /></Link>
                          <button onClick={() => openEditProduct(p)}>
                            <Pencil size={13} className="text-white/30 hover:text-[#C9A84C] transition-colors cursor-pointer" />
                          </button>
                          <button onClick={() => handleDeleteProduct(p.id)}>
                            <Trash2 size={13} className="text-white/30 hover:text-red-400 transition-colors cursor-pointer" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredProducts.length === 0 && (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-white/30 text-xs">No products found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders */}
        {activeTab === "Orders" && (
          <div>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/8 gap-3 flex-wrap">
              <h2 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>All Orders</h2>
              <ExportButton kind="orders" />
            </div>
            <div className="bg-[#0D0D0D] border border-white/8 overflow-hidden overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/8">
                    {["Order", "Customer", "Product", "Date", "Amount", "Status"].map(h => (
                      <th key={h} className="text-left px-5 py-3.5 text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="px-5 py-4 text-white text-xs font-bold whitespace-nowrap">#{order.id}</td>
                      <td className="px-5 py-4 text-white/70 text-xs whitespace-nowrap">{order.customerName}</td>
                      <td className="px-5 py-4 text-white/50 text-xs max-w-[160px] truncate">{order.items.map(i => i.name).join(", ")}</td>
                      <td className="px-5 py-4 text-white/40 text-xs whitespace-nowrap">{new Date(order.placedAt).toLocaleDateString()}</td>
                      <td className="px-5 py-4 text-white text-xs font-bold whitespace-nowrap">
                        {formatPrice(order.total)}
                        {order.couponCode && <span className="block text-[#C9A84C]/70 text-[10px] font-normal">{order.couponCode}</span>}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={order.status}
                          disabled={updatingOrderId === order.id}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={`text-[10px] font-bold tracking-widest uppercase px-2 py-1 bg-[#111] border border-white/10 outline-none cursor-pointer ${STATUS_STYLES[order.status] || "text-white/50"}`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-[#111] text-white">{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr><td colSpan={6} className="px-5 py-8 text-center text-white/30 text-xs">No orders yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Customers */}
        {activeTab === "Customers" && (
          <div>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/8 gap-3 flex-wrap">
              <h2 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>Customer Management</h2>
              <ExportButton kind="customers" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <StatCard label="Total Customers" value={String(stats?.customerCount ?? customers.length)} icon={Users} />
              <StatCard label="Total Orders" value={String(stats?.orderCount ?? 0)} icon={ShoppingBag} />
              <StatCard label="Avg. Order Value" value={formatPrice(Math.round(avgOrderValue))} icon={DollarSign} accent />
            </div>
            <div className="bg-[#0D0D0D] border border-white/8 overflow-hidden overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b border-white/8">{["Customer", "Joined", "Orders", "Total Spent"].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 whitespace-nowrap">{h}</th>
                ))}</tr></thead>
                <tbody>
                  {customers.map(c => (
                    <tr key={c.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="px-5 py-4">
                        <p className="text-white text-xs font-semibold">{c.name}</p>
                        <p className="text-white/30 text-[10px]">{c.email}</p>
                      </td>
                      <td className="px-5 py-4 text-white/40 text-xs whitespace-nowrap">{new Date(c.joinedAt).toLocaleDateString()}</td>
                      <td className="px-5 py-4 text-white/60 text-xs">{c.orderCount}</td>
                      <td className="px-5 py-4 text-white text-xs font-semibold whitespace-nowrap">{formatPrice(c.totalSpent)}</td>
                    </tr>
                  ))}
                  {customers.length === 0 && (
                    <tr><td colSpan={4} className="px-5 py-8 text-center text-white/30 text-xs">No customers yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Coupons */}
        {activeTab === "Coupons" && (
          <div>
            <h2 className="text-white font-bold mb-6 pb-4 border-b border-white/8" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>Promo Codes</h2>
            <form onSubmit={handleCreateCoupon} className="bg-[#0D0D0D] border border-white/8 p-5 mb-6 grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
              {[
                { k: "code", label: "Code", ph: "SAVE10", type: "text", cls: "col-span-2 md:col-span-1" },
                { k: "value", label: couponForm.type === "percent" ? "Percent off" : "Amount off (USD)", ph: "10", type: "number", cls: "" },
                { k: "minOrderValue", label: "Min order (USD)", ph: "0", type: "number", cls: "" },
                { k: "maxUses", label: "Max uses", ph: "∞", type: "number", cls: "" },
                { k: "expiresAt", label: "Expires", ph: "", type: "date", cls: "" },
              ].map((f) => (
                <div key={f.k} className={f.cls}>
                  <label className="text-white/40 text-[10px] tracking-[0.15em] uppercase block mb-1.5">{f.label}</label>
                  <input
                    type={f.type} placeholder={f.ph} min={f.type === "number" ? 0 : undefined} step={f.type === "number" ? "any" : undefined}
                    required={f.k === "code" || f.k === "value"}
                    value={(couponForm as any)[f.k]}
                    onChange={(e) => setCouponForm((p) => ({ ...p, [f.k]: f.k === "code" ? e.target.value.toUpperCase() : e.target.value }))}
                    className="w-full bg-[#111] border border-white/10 px-3 py-2.5 text-white text-xs placeholder-white/20 outline-none focus:border-[#C9A84C]/50"
                  />
                </div>
              ))}
              <div className="col-span-2 md:col-span-6 flex items-center gap-4 flex-wrap">
                <div className="flex border border-white/10">
                  {(["percent", "fixed"] as const).map((t) => (
                    <button type="button" key={t} onClick={() => setCouponForm((p) => ({ ...p, type: t }))}
                      className={`px-4 py-2 text-[11px] font-bold tracking-widest uppercase ${couponForm.type === t ? "bg-white text-black" : "text-white/40 hover:text-white"}`}>
                      {t === "percent" ? "% Percent" : "$ Fixed"}
                    </button>
                  ))}
                </div>
                <button type="submit" className="flex items-center gap-2 bg-white text-black px-5 py-2.5 text-xs font-bold tracking-widest uppercase hover:bg-[#C9A84C] transition-colors">
                  <Plus size={13} /> Create Code
                </button>
                {couponMsg && <p className="text-red-400 text-xs">{couponMsg}</p>}
              </div>
            </form>

            <div className="bg-[#0D0D0D] border border-white/8 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/8">
                    {["Code", "Discount", "Min Order", "Used", "Expires", "Status", ""].map((h) => (
                      <th key={h} className="text-left px-5 py-3.5 text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((c) => {
                    const expired = !!c.expiresAt && new Date(c.expiresAt).getTime() < Date.now();
                    const exhausted = c.maxUses != null && c.usedCount >= c.maxUses;
                    const live = c.active && !expired && !exhausted;
                    return (
                      <tr key={c.code} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                        <td className="px-5 py-4 text-white text-xs font-bold tracking-widest whitespace-nowrap"><Tag size={11} className="inline mr-1.5 text-[#C9A84C]" />{c.code}</td>
                        <td className="px-5 py-4 text-white/70 text-xs whitespace-nowrap">{c.type === "percent" ? `${c.value}%` : formatPrice(c.value, "USD")}</td>
                        <td className="px-5 py-4 text-white/40 text-xs whitespace-nowrap">{c.minOrderValue > 0 ? formatPrice(c.minOrderValue, "USD") : "—"}</td>
                        <td className="px-5 py-4 text-white/60 text-xs whitespace-nowrap">{c.usedCount}{c.maxUses != null ? ` / ${c.maxUses}` : ""}</td>
                        <td className="px-5 py-4 text-white/40 text-xs whitespace-nowrap">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "Never"}</td>
                        <td className="px-5 py-4">
                          <button onClick={() => handleToggleCoupon(c)} title="Click to toggle"
                            className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 border ${live ? "text-green-400 bg-green-400/10 border-green-400/20" : "text-white/40 bg-white/5 border-white/10"}`}>
                            {!c.active ? "Disabled" : expired ? "Expired" : exhausted ? "Used up" : "Active"}
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button onClick={() => handleDeleteCoupon(c.code)} aria-label={`Delete ${c.code}`} className="text-white/30 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                        </td>
                      </tr>
                    );
                  })}
                  {coupons.length === 0 && (
                    <tr><td colSpan={7} className="px-5 py-8 text-center text-white/30 text-xs">No promo codes yet — create one above.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {productModalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => { setProductModalOpen(false); setEditingProduct(null); }}
          onSaved={handleProductSaved}
        />
      )}
    </div>
  );
}

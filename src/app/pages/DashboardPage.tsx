import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router";
import { User, Package, Heart, MapPin, ChevronRight, Star, Trash2, Gift, Share2, Check, QrCode, Users, Copy, XCircle } from "lucide-react";
import { PRODUCTS } from "../data/products";
import { useWishlist } from "../store/WishlistContext";
import { useAuth } from "../store/AuthContext";
import { ordersApi, authApi, ApiOrder, ApiError } from "../lib/api";
import { formatPrice } from "../lib/currency";
import { ProductCard } from "../components/ProductCard";
import { Product } from "../data/products";
import { QuickView } from "../components/QuickView";
import { AuthenticityCertificate } from "../components/AuthenticityCertificate";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "orders", label: "Orders", icon: Package },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "referrals", label: "Refer & Earn", icon: Users },
  { id: "addresses", label: "Addresses", icon: MapPin },
];

const STATUS_COLORS: Record<string, string> = {
  "Delivered": "text-green-400 bg-green-400/10 border border-green-400/20",
  "Out for Delivery": "text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20",
  "In Transit": "text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20",
  "Shipped": "text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20",
  "Packed": "text-white/60 bg-white/5 border border-white/10",
  "Processing": "text-white/60 bg-white/5 border border-white/10",
  "Cancelled": "text-red-400 bg-red-400/10 border border-red-400/20",
};

function Input({ label, placeholder, defaultValue = "" }: { label: string; placeholder: string; defaultValue?: string }) {
  return (
    <div>
      <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">{label}</label>
      <input type="text" defaultValue={defaultValue} placeholder={placeholder}
        className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-white/30 transition-colors"
        style={{ fontFamily: "'Jost', sans-serif" }}
      />
    </div>
  );
}

export function DashboardPage() {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "profile";
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [certificateOrder, setCertificateOrder] = useState<ApiOrder | null>(null);
  const { ids } = useWishlist();
  const { user, refreshUser } = useAuth();

  const [orders, setOrders] = useState<ApiOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [shareCopied, setShareCopied] = useState(false);
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<{ id: string; message: string } | null>(null);
  const [referral, setReferral] = useState<Awaited<ReturnType<typeof authApi.referrals>> | null>(null);
  const [referralError, setReferralError] = useState(false);
  const [refCopied, setRefCopied] = useState<"code" | "link" | null>(null);

  const wishlistedProducts = PRODUCTS.filter(p => ids.has(p.id));

  useEffect(() => {
    if (!user) {
      setOrdersLoading(false);
      return;
    }
    setOrdersLoading(true);
    ordersApi
      .mine()
      .then(({ orders }) => setOrders(orders))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, [user]);

  useEffect(() => {
    if (activeTab !== "referrals" || !user || referral) return;
    authApi.referrals().then(setReferral).catch(() => setReferralError(true));
  }, [activeTab, user, referral]);

  async function handleCancel(id: string) {
    setCancelError(null);
    setCancellingId(id);
    try {
      const { order } = await ordersApi.cancel(id);
      setOrders((prev) => prev.map((o) => (o.id === id ? order : o)));
      setCancelConfirmId(null);
      await refreshUser(); // loyalty points are reversed on cancel
    } catch (e) {
      setCancelError({ id, message: e instanceof ApiError ? e.message : "Could not reach the server." });
    } finally {
      setCancellingId(null);
    }
  }

  function copyRef(kind: "code" | "link") {
    if (!referral) return;
    const text = kind === "code" ? referral.referralCode : `${window.location.origin}/register?ref=${referral.referralCode}`;
    navigator.clipboard.writeText(text).then(() => {
      setRefCopied(kind);
      setTimeout(() => setRefCopied(null), 2000);
    });
  }

  function copyWishlistLink() {
    if (wishlistedProducts.length === 0) return;
    const idsParam = wishlistedProducts.map(p => p.id).join(",");
    const url = `${window.location.origin}/wishlist/${idsParam}`;
    navigator.clipboard.writeText(url).then(() => {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    });
  }

  const nameParts = (user?.name || "Guest").split(" ");
  const initials = ((nameParts[0]?.[0] || "") + (nameParts[1]?.[0] || "")).toUpperCase();

  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      <QuickView product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      {certificateOrder && (
        <AuthenticityCertificate order={certificateOrder} onClose={() => setCertificateOrder(null)} />
      )}

      {/* Header */}
      <div className="bg-[#0D0D0D] border-b border-white/8 py-10 md:py-12">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center">
                <span className="text-[#C9A84C] text-xl font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{initials || "KV"}</span>
              </div>
              <div>
                <p className="text-[#C9A84C] text-[10px] tracking-[0.3em] uppercase mb-0.5">KAIVORN Member</p>
                <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.6rem" }}>{user?.name || "Guest"}</h1>
                <p className="text-white/30 text-xs">{user?.email} · {orders.length} orders</p>
              </div>
            </div>
            {/* Loyalty points card */}
            {user && (
              <div className="bg-[#C9A84C]/5 border border-[#C9A84C]/20 px-6 py-3 flex items-center gap-3">
                <Gift size={20} className="text-[#C9A84C]" />
                <div>
                  <p className="text-white font-bold text-lg leading-none" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{user.loyaltyPoints}</p>
                  <p className="text-white/40 text-[10px] tracking-widest uppercase mt-0.5">Loyalty Points</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-10">
        <div className="flex flex-col md:flex-row gap-10">
          {/* Sidebar */}
          <aside className="md:w-52 flex-shrink-0">
            <nav className="space-y-1">
              {TABS.map(tab => {
                const Icon = tab.icon;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-left transition-all ${activeTab === tab.id ? "bg-white text-black" : "text-white/40 hover:text-white hover:bg-white/5"}`}>
                    <Icon size={14} /> {tab.label}
                    {activeTab === tab.id && <ChevronRight size={12} className="ml-auto" />}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Profile */}
            {activeTab === "profile" && (
              <div>
                <h2 className="text-white font-bold text-lg mb-6 pb-4 border-b border-white/8" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>Profile Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <Input label="First Name" placeholder="First name" defaultValue={nameParts[0] || ""} />
                  <Input label="Last Name" placeholder="Last name" defaultValue={nameParts.slice(1).join(" ")} />
                  <Input label="Email" placeholder="Email address" defaultValue={user?.email || ""} />
                  <Input label="Phone" placeholder="Phone number" defaultValue="" />
                </div>
                <div className="mb-6">
                  <p className="text-white/40 text-xs tracking-[0.15em] uppercase mb-3">Change Password</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Current Password" placeholder="••••••••" />
                    <Input label="New Password" placeholder="••••••••" />
                  </div>
                </div>
                {/* Preferences */}
                <div className="mb-8">
                  <p className="text-white/40 text-xs tracking-[0.15em] uppercase mb-4">Communication Preferences</p>
                  {["Email updates on new collections", "SMS notifications for orders", "Exclusive member early access"].map(pref => (
                    <label key={pref} className="flex items-center gap-3 mb-3 cursor-pointer">
                      <input type="checkbox" defaultChecked className="accent-[#C9A84C]" />
                      <span className="text-white/60 text-sm">{pref}</span>
                    </label>
                  ))}
                </div>
                <button className="bg-white text-black px-8 py-3.5 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#C9A84C] transition-colors">
                  Save Changes
                </button>
              </div>
            )}

            {/* Orders */}
            {activeTab === "orders" && (
              <div>
                <h2 className="text-white font-bold text-lg mb-6 pb-4 border-b border-white/8" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>Order History</h2>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => <div key={i} className="h-32 bg-white/5 animate-pulse" />)}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-16">
                    <Package size={36} className="text-white/15 mx-auto mb-4" />
                    <p className="text-white/30 text-sm">You haven't placed any orders yet</p>
                    <Link to="/shop" className="inline-block mt-4 text-xs text-[#C9A84C] hover:text-white transition-colors tracking-widest uppercase">Browse Collection</Link>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {orders.map(order => (
                      <div key={order.id} className="bg-[#0D0D0D] border border-white/8 p-5 hover:border-white/20 transition-colors">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <p className="text-white font-bold text-sm">Order #{order.id}</p>
                            <p className="text-white/30 text-xs mt-0.5">{new Date(order.placedAt).toLocaleDateString()} · {order.paymentMethod}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 ${STATUS_COLORS[order.status] || STATUS_COLORS.Processing}`}>{order.status}</span>
                            <span className="text-white font-bold text-sm">{formatPrice(order.total)}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 flex-wrap">
                          <div className="w-14 h-18 bg-[#111] overflow-hidden flex-shrink-0" style={{ height: "72px" }}>
                            {order.items[0]?.image && <img src={order.items[0].image} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            {order.items.map((item, i) => <p key={i} className="text-white/60 text-sm">{item.name}{item.qty > 1 ? ` ×${item.qty}` : ""}</p>)}
                            {order.couponCode && (
                              <p className="text-[#C9A84C]/70 text-[11px] mt-1">Promo {order.couponCode} · saved {formatPrice(order.couponDiscount ?? 0)}</p>
                            )}
                            {order.pointsEarned > 0 && order.status !== "Cancelled" && (
                              <p className="text-[#C9A84C]/70 text-[11px] mt-1">+{order.pointsEarned} points earned</p>
                            )}
                          </div>
                          <div className="ml-auto flex gap-2">
                            <button onClick={() => setCertificateOrder(order)} className="flex items-center gap-1.5 text-xs border border-white/15 text-white/50 px-3 py-2 hover:border-[#C9A84C]/40 hover:text-[#C9A84C] transition-colors tracking-wider uppercase">
                              <QrCode size={12} /> Certificate
                            </button>
                            <Link to={`/track-order?id=${order.id}`} className="text-xs border border-white/15 text-white/50 px-3 py-2 hover:border-white/40 hover:text-white transition-colors tracking-wider uppercase">Track</Link>
                            {order.canCancel && cancelConfirmId !== order.id && (
                              <button onClick={() => { setCancelConfirmId(order.id); setCancelError(null); }} className="flex items-center gap-1.5 text-xs border border-white/15 text-white/50 px-3 py-2 hover:border-red-400/50 hover:text-red-400 transition-colors tracking-wider uppercase">
                                <XCircle size={12} /> Cancel
                              </button>
                            )}
                          </div>
                        </div>
                        {order.canCancel && cancelConfirmId === order.id && (
                          <div className="mt-4 border-t border-white/6 pt-4 flex items-center gap-3 flex-wrap">
                            <p className="text-white/60 text-xs">Cancel this order? Stock, points and promo code will be released.</p>
                            <div className="ml-auto flex gap-2">
                              <button onClick={() => setCancelConfirmId(null)} className="text-xs border border-white/15 text-white/50 px-3 py-2 hover:border-white/40 hover:text-white transition-colors tracking-wider uppercase">Keep Order</button>
                              <button onClick={() => handleCancel(order.id)} disabled={cancellingId === order.id} className="text-xs bg-red-500 text-white px-3 py-2 font-bold hover:bg-red-600 transition-colors tracking-wider uppercase disabled:opacity-50">
                                {cancellingId === order.id ? "Cancelling..." : "Yes, Cancel"}
                              </button>
                            </div>
                            {cancelError?.id === order.id && <p className="w-full text-red-400 text-xs">{cancelError.message}</p>}
                          </div>
                        )}
                        {/* Rating prompt */}
                        {order.status === "Delivered" && (
                          <div className="mt-4 border-t border-white/6 pt-4 flex items-center gap-2">
                            <p className="text-white/30 text-xs">Rate this order:</p>
                            {[1,2,3,4,5].map(n => <Star key={n} size={14} className="text-white/20 hover:text-[#C9A84C] cursor-pointer transition-colors" />)}
                            {order.items[0]?.productId && (
                              <Link to={`/product/${order.items[0].productId}`} className="text-[#C9A84C] text-xs ml-2 hover:underline">Write a review →</Link>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Wishlist */}
            {activeTab === "wishlist" && (
              <div>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/8 flex-wrap gap-3">
                  <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem", fontWeight: 600 }}>Wishlist ({wishlistedProducts.length})</h2>
                  <div className="flex items-center gap-3">
                    {wishlistedProducts.length > 0 && (
                      <button onClick={copyWishlistLink} className="flex items-center gap-1.5 text-xs text-white/50 hover:text-[#C9A84C] transition-colors tracking-widest uppercase border border-white/15 hover:border-[#C9A84C]/40 px-3 py-2">
                        {shareCopied ? <Check size={13} className="text-[#C9A84C]" /> : <Share2 size={13} />}
                        {shareCopied ? "Link Copied" : "Share Wishlist"}
                      </button>
                    )}
                    {wishlistedProducts.length > 0 && (
                      <Link to="/shop" className="text-xs text-white/40 hover:text-white transition-colors tracking-widest uppercase">Shop All</Link>
                    )}
                  </div>
                </div>
                {wishlistedProducts.length === 0 ? (
                  <div className="text-center py-16">
                    <Heart size={36} className="text-white/15 mx-auto mb-4" />
                    <p className="text-white/30 text-sm">Your wishlist is empty</p>
                    <Link to="/shop" className="inline-block mt-4 text-xs text-[#C9A84C] hover:text-white transition-colors tracking-widest uppercase">Browse Collection</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-6">
                    {wishlistedProducts.map(p => <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />)}
                  </div>
                )}
              </div>
            )}

            {/* Refer & Earn */}
            {activeTab === "referrals" && (
              <div>
                <h2 className="text-white font-bold text-lg mb-6 pb-4 border-b border-white/8" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>Refer & Earn</h2>
                {!user ? (
                  <p className="text-white/40 text-sm">Sign in to get your personal referral code.</p>
                ) : referralError ? (
                  <p className="text-red-400 text-sm">Couldn't load your referral details. Is the backend running?</p>
                ) : !referral ? (
                  <div className="h-40 bg-white/5 animate-pulse" />
                ) : (
                  <div className="space-y-6">
                    <p className="text-white/50 text-sm leading-relaxed max-w-xl">
                      Invite friends to KAIVORN. When a friend signs up with your code and their first order is delivered, you each earn <span className="text-[#C9A84C] font-semibold">{referral.bonusPoints} loyalty points</span>.
                    </p>
                    <div className="bg-[#C9A84C]/5 border border-[#C9A84C]/25 p-6">
                      <p className="text-white/40 text-[10px] tracking-[0.25em] uppercase mb-2">Your referral code</p>
                      <p className="text-[#C9A84C] text-3xl font-bold tracking-[0.2em] mb-5" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{referral.referralCode}</p>
                      <div className="flex flex-wrap gap-3">
                        <button onClick={() => copyRef("code")} className="flex items-center gap-1.5 text-xs border border-white/20 text-white px-4 py-2.5 hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors tracking-widest uppercase">
                          {refCopied === "code" ? <Check size={13} /> : <Copy size={13} />} {refCopied === "code" ? "Copied" : "Copy Code"}
                        </button>
                        <button onClick={() => copyRef("link")} className="flex items-center gap-1.5 text-xs bg-white text-black px-4 py-2.5 font-bold hover:bg-[#C9A84C] transition-colors tracking-widest uppercase">
                          {refCopied === "link" ? <Check size={13} /> : <Share2 size={13} />} {refCopied === "link" ? "Link Copied" : "Copy Invite Link"}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 max-w-xl">
                      <div className="bg-[#0D0D0D] border border-white/8 p-4">
                        <p className="text-white text-2xl font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{referral.totalReferred}</p>
                        <p className="text-white/40 text-[10px] tracking-widest uppercase mt-0.5">Friends Joined</p>
                      </div>
                      <div className="bg-[#0D0D0D] border border-white/8 p-4">
                        <p className="text-[#C9A84C] text-2xl font-bold" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{referral.totalBonusEarned}</p>
                        <p className="text-white/40 text-[10px] tracking-widest uppercase mt-0.5">Bonus Points Earned</p>
                      </div>
                    </div>
                    {referral.referrals.length > 0 && (
                      <div className="max-w-xl">
                        <p className="text-white/40 text-xs tracking-[0.15em] uppercase mb-3">Your referrals</p>
                        <div className="divide-y divide-white/8 border border-white/8">
                          {referral.referrals.map((r, i) => (
                            <div key={i} className="flex items-center justify-between px-4 py-3">
                              <span className="text-white text-sm">{r.name}</span>
                              <span className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 ${r.bonusAwarded ? "text-green-400 bg-green-400/10 border border-green-400/20" : "text-white/50 bg-white/5 border border-white/10"}`}>
                                {r.bonusAwarded ? `+${referral.bonusPoints} pts` : "Awaiting 1st delivery"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Addresses */}
            {activeTab === "addresses" && (
              <div>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/8">
                  <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem", fontWeight: 600 }}>Saved Addresses</h2>
                  <button className="text-xs bg-white text-black px-4 py-2 font-bold tracking-widest uppercase hover:bg-[#C9A84C] transition-colors">+ Add New</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { label: "Home", name: user?.name || "", line1: "House 12, Road 5", line2: "Gulshan-2, Dhaka 1212, Bangladesh", phone: "+880 1XXX-XXXXXX", default: true },
                  ].map(addr => (
                    <div key={addr.label} className={`bg-[#0D0D0D] border p-5 ${addr.default ? "border-[#C9A84C]/40" : "border-white/8"}`}>
                      <div className="flex items-start justify-between mb-3">
                        <span className={`text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 ${addr.default ? "bg-[#C9A84C] text-black" : "bg-white/10 text-white/60"}`}>
                          {addr.default ? "Default" : addr.label}
                        </span>
                        <div className="flex gap-2">
                          <button className="text-white/30 text-xs hover:text-white transition-colors">Edit</button>
                          <button className="text-white/30 text-xs hover:text-red-400 transition-colors"><Trash2 size={12} /></button>
                        </div>
                      </div>
                      <p className="text-white text-sm font-semibold mb-1">{addr.name}</p>
                      <p className="text-white/50 text-xs leading-relaxed">{addr.line1}<br />{addr.line2}</p>
                      <p className="text-white/30 text-xs mt-2">{addr.phone}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

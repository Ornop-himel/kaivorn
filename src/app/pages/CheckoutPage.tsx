import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronRight, Lock, Check, AlertTriangle, Banknote, Gift, Tag, X } from "lucide-react";
import { useCart } from "../store/CartContext";
import { useAuth } from "../store/AuthContext";
import { ordersApi, couponsApi, ApiError } from "../lib/api";
import { formatPrice, currencyForCountry } from "../lib/currency";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

const STEPS = ["Shipping", "Payment", "Review"];

interface ShippingForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  shippingMethod: "standard" | "express" | "overnight";
}

const SHIPPING_METHODS = [
  { id: "standard" as const, label: "Standard Shipping", sub: "5–7 business days", fee: 0 },
  { id: "express" as const, label: "Express Shipping", sub: "2–3 business days", fee: 25 },
  { id: "overnight" as const, label: "Overnight Shipping", sub: "Next business day", fee: 45 },
];

const COUNTRIES = ["Bangladesh", "United States", "United Kingdom", "France", "Germany", "Japan"];

type PayMethod = "card" | "paypal" | "apple" | "cod";

function Input({
  label, placeholder, type = "text", className = "", value, onChange, required = true,
}: {
  label: string; placeholder: string; type?: string; className?: string;
  value: string; onChange: (v: string) => void; required?: boolean;
}) {
  return (
    <div className={className}>
      <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm placeholder-white/20 outline-none focus:border-white/30 transition-colors"
        style={{ fontFamily: "'Jost', sans-serif" }}
      />
    </div>
  );
}

export function CheckoutPage() {
  const [step, setStep] = useState(0);
  const [payMethod, setPayMethod] = useState<PayMethod>("cod");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const { items, subtotal, clearCart } = useCart();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<ShippingForm>({
    firstName: "", lastName: "", email: user?.email || "", phone: "",
    address1: "", address2: "", city: "", state: "", zip: "", country: "Bangladesh",
    shippingMethod: "standard",
  });

  function setField<K extends keyof ShippingForm>(key: K, value: ShippingForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const currency = currencyForCountry(form.country);
  const shippingFee = SHIPPING_METHODS.find((m) => m.id === form.shippingMethod)?.fee ?? 0;
  const couponDiscount = coupon?.discount ?? 0;
  const subtotalAfterCoupon = subtotal - couponDiscount;
  const maxRedeemable = user ? Math.min(user.loyaltyPoints, Math.floor(subtotalAfterCoupon)) : 0;
  const total = Math.max(0, subtotalAfterCoupon - redeemPoints) + shippingFee;

  async function applyCoupon() {
    const code = couponInput.trim();
    if (!code) return;
    setCouponError(null);
    setCouponLoading(true);
    try {
      const r = await couponsApi.validate(code, subtotal);
      setCoupon({ code: r.code, discount: r.discount });
      setRedeemPoints(0); // point cap depends on the discounted subtotal, so reset the slider
      setCouponInput("");
    } catch (e) {
      setCoupon(null);
      setCouponError(e instanceof ApiError ? e.message : "Could not check the code — is the backend running?");
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setCoupon(null);
    setCouponError(null);
    setRedeemPoints(0);
  }

  const paymentMethodLabel: Record<PayMethod, string> = {
    card: "Card",
    paypal: "PayPal",
    apple: "Apple Pay",
    cod: "Cash on Delivery",
  };

  async function handlePlaceOrder() {
    setError(null);
    setSubmitting(true);
    try {
      const { order } = await ordersApi.create({
        items: items.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          variant: `${i.color} / ${i.size}`,
          qty: i.quantity,
          price: i.product.price,
          image: i.product.images[0],
        })),
        customerName: `${form.firstName} ${form.lastName}`.trim(),
        customerEmail: form.email,
        customerPhone: form.phone,
        shippingAddress: `${form.address1}${form.address2 ? ", " + form.address2 : ""}, ${form.city}, ${form.state} ${form.zip}, ${form.country}`,
        destination: `${form.city}, ${form.state}`,
        destinationCountry: form.country,
        shippingFee,
        userId: user?.id,
        paymentMethod: paymentMethodLabel[payMethod] as any,
        redeemPoints: redeemPoints > 0 ? redeemPoints : undefined,
        couponCode: coupon?.code,
      });
      clearCart();
      if (user) await refreshUser();
      setPlacedOrderId(order.id);
      setOrderPlaced(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not reach the server — is the backend running?");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-8">
            <Check size={36} className="text-[#C9A84C]" />
          </div>
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Order Confirmed</p>
          <h2 className="text-white mb-3" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2.5rem", fontWeight: 600 }}>
            Thank You
          </h2>
          <p className="text-white/50 text-sm leading-relaxed mb-2">
            Your order <span className="text-white font-semibold">#{placedOrderId}</span> has been confirmed.
          </p>
          <p className="text-white/30 text-xs mb-2">
            {payMethod === "cod"
              ? "Please keep the exact amount ready — you'll pay in cash when your order arrives."
              : "A confirmation email has been sent to your address."}
          </p>
          <p className="text-white/30 text-xs mb-10">Your order will arrive in 3–5 business days.</p>
          <div className="flex flex-col gap-3">
            <Link to={`/track-order?id=${placedOrderId}`} className="block py-3.5 bg-white text-black font-bold tracking-[0.15em] uppercase text-xs hover:bg-[#C9A84C] transition-colors">
              Track My Order
            </Link>
            <Link to="/shop" className="block py-3.5 border border-white/20 text-white font-bold tracking-[0.15em] uppercase text-xs hover:border-white transition-colors">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-6">
        <div className="text-center max-w-sm">
          <p className="text-white/50 text-sm mb-6">Your cart is empty — add something before checking out.</p>
          <Link to="/shop" className="inline-block py-3.5 px-8 bg-white text-black font-bold tracking-[0.15em] uppercase text-xs hover:bg-[#C9A84C] transition-colors">
            Browse Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Checkout header */}
      <div className="border-b border-white/8 py-5">
        <div className="max-w-screen-lg mx-auto px-6 md:px-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={kvLogo} alt="KAIVORN" className="h-10 w-auto" />
            <span className="text-white text-xs font-bold tracking-[0.3em] uppercase hidden sm:block">KAIVORN</span>
          </Link>
          <div className="flex items-center gap-2">
            <Lock size={12} className="text-white/30" />
            <span className="text-white/30 text-xs">Secure Checkout</span>
          </div>
        </div>
      </div>

      {/* Step indicator */}
      <div className="border-b border-white/8 py-4">
        <div className="max-w-screen-lg mx-auto px-6 md:px-10">
          <div className="flex items-center justify-center gap-4">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-6 h-6 flex items-center justify-center text-xs font-bold transition-all ${i <= step ? "bg-white text-black" : "bg-white/10 text-white/30"}`}>
                  {i < step ? <Check size={12} /> : i + 1}
                </div>
                <span className={`text-xs font-semibold tracking-widest uppercase ${i <= step ? "text-white" : "text-white/25"}`}>{s}</span>
                {i < STEPS.length - 1 && <ChevronRight size={12} className="text-white/20 ml-2" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-screen-lg mx-auto px-6 md:px-10 py-10 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Form */}
          <div className="lg:col-span-3">
            {/* Step 0: Shipping */}
            {step === 0 && (
              <div>
                <h2 className="text-white font-bold text-lg mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.5rem" }}>Shipping Information</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="First Name" placeholder="Alexander" value={form.firstName} onChange={(v) => setField("firstName", v)} />
                    <Input label="Last Name" placeholder="Marchetti" value={form.lastName} onChange={(v) => setField("lastName", v)} />
                  </div>
                  <Input label="Email" placeholder="alex@example.com" type="email" value={form.email} onChange={(v) => setField("email", v)} />
                  <Input label="Phone" placeholder="+880 1XXX-XXXXXX" type="tel" value={form.phone} onChange={(v) => setField("phone", v)} />
                  <Input label="Address Line 1" placeholder="House 12, Road 5, Gulshan" value={form.address1} onChange={(v) => setField("address1", v)} />
                  <Input label="Address Line 2" placeholder="Apartment, suite, etc. (optional)" value={form.address2} onChange={(v) => setField("address2", v)} required={false} />
                  <div className="grid grid-cols-3 gap-4">
                    <Input label="City" placeholder="Dhaka" className="col-span-1" value={form.city} onChange={(v) => setField("city", v)} />
                    <Input label="State / Area" placeholder="Gulshan" className="col-span-1" value={form.state} onChange={(v) => setField("state", v)} />
                    <Input label="ZIP / Postal Code" placeholder="1212" className="col-span-1" value={form.zip} onChange={(v) => setField("zip", v)} />
                  </div>
                  <div>
                    <label className="text-white/40 text-xs tracking-[0.15em] uppercase block mb-1.5">Country</label>
                    <select
                      value={form.country}
                      onChange={(e) => setField("country", e.target.value)}
                      className="w-full bg-[#111] border border-white/10 px-4 py-3 text-white text-sm outline-none focus:border-white/30 transition-colors appearance-none"
                      style={{ fontFamily: "'Jost', sans-serif" }}
                    >
                      {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                    {currency === "USD" && (
                      <p className="text-white/25 text-[11px] mt-1.5">International shipping — prices shown in USD.</p>
                    )}
                  </div>
                  {/* Shipping method */}
                  <div className="pt-2">
                    <p className="text-white/40 text-xs tracking-[0.15em] uppercase mb-3">Shipping Method</p>
                    <div className="space-y-2">
                      {SHIPPING_METHODS.map(m => (
                        <label key={m.id} className="flex items-center justify-between p-4 border border-white/10 cursor-pointer hover:border-white/25 transition-colors group">
                          <div className="flex items-center gap-3">
                            <input
                              type="radio" name="shipping" checked={form.shippingMethod === m.id}
                              onChange={() => setField("shippingMethod", m.id)}
                              className="accent-[#C9A84C]"
                            />
                            <div>
                              <p className="text-white text-sm font-semibold">{m.label}</p>
                              <p className="text-white/30 text-xs">{m.sub}</p>
                            </div>
                          </div>
                          <span className="text-white text-sm font-bold">{m.fee === 0 ? "Free" : formatPrice(m.fee, currency)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setStep(1)}
                  disabled={!form.firstName || !form.lastName || !form.email || !form.address1 || !form.city}
                  className="w-full mt-6 py-4 bg-white text-black font-bold tracking-[0.15em] uppercase text-sm hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Continue to Payment <ChevronRight size={14} />
                </button>
              </div>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <div>
                <h2 className="text-white font-bold text-lg mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.5rem" }}>Payment Method</h2>
                {/* Method selector */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { id: "cod" as const, label: "Cash on Delivery" },
                    { id: "card" as const, label: "Credit Card" },
                    { id: "paypal" as const, label: "PayPal" },
                    { id: "apple" as const, label: "Apple Pay" },
                  ].map(m => (
                    <button key={m.id} onClick={() => setPayMethod(m.id)}
                      className={`py-3 text-xs font-bold tracking-widest uppercase border transition-all flex items-center justify-center gap-2 ${payMethod === m.id ? "border-white bg-white/5 text-white" : "border-white/15 text-white/30 hover:border-white/30"}`}>
                      {m.id === "cod" && <Banknote size={13} />}
                      {m.label}
                    </button>
                  ))}
                </div>
                {payMethod === "cod" && (
                  <div className="bg-[#C9A84C]/5 border border-[#C9A84C]/20 p-6 flex items-start gap-3">
                    <Banknote size={18} className="text-[#C9A84C] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-white text-sm font-semibold mb-1">Pay with cash when your order arrives</p>
                      <p className="text-white/40 text-xs leading-relaxed">
                        No advance payment needed. Please keep {formatPrice(total, currency)} ready for the courier.
                        Available for all delivery locations.
                      </p>
                    </div>
                  </div>
                )}
                {payMethod === "card" && (
                  <div className="space-y-4">
                    <p className="text-white/30 text-[11px] bg-white/5 border border-white/10 px-3 py-2">
                      Demo checkout — no real payment is processed. Any values work here.
                    </p>
                    <Input label="Card Number" placeholder="1234 5678 9012 3456" value="" onChange={() => {}} required={false} />
                    <Input label="Name on Card" placeholder="ALEXANDER MARCHETTI" value="" onChange={() => {}} required={false} />
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="Expiry Date" placeholder="MM / YY" value="" onChange={() => {}} required={false} />
                      <Input label="CVV" placeholder="•••" value="" onChange={() => {}} required={false} />
                    </div>
                  </div>
                )}
                {payMethod === "paypal" && (
                  <div className="bg-[#0D3C7A]/20 border border-[#0D3C7A]/30 p-6 text-center">
                    <p className="text-white/60 text-sm">You will be redirected to PayPal to complete your purchase securely.</p>
                  </div>
                )}
                {payMethod === "apple" && (
                  <div className="bg-white/5 border border-white/10 p-6 text-center">
                    <p className="text-white/60 text-sm">Use Touch ID or Face ID to pay with Apple Pay.</p>
                  </div>
                )}

                {/* Loyalty points redemption */}
                {user && user.loyaltyPoints > 0 && (
                  <div className="mt-6 bg-[#0D0D0D] border border-white/8 p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Gift size={14} className="text-[#C9A84C]" />
                      <p className="text-white text-xs font-semibold">Redeem Loyalty Points</p>
                      <span className="text-white/30 text-[11px] ml-auto">Balance: {user.loyaltyPoints} pts</span>
                    </div>
                    <p className="text-white/30 text-[11px] mb-3">1 point = {formatPrice(1, currency)} off your order. Max redeemable: {maxRedeemable} pts.</p>
                    <div className="flex items-center gap-3">
                      <input
                        type="range" min={0} max={maxRedeemable} value={redeemPoints}
                        onChange={(e) => setRedeemPoints(Number(e.target.value))}
                        className="flex-1 accent-[#C9A84C]"
                      />
                      <span className="text-white text-xs font-bold w-20 text-right">{redeemPoints} pts</span>
                    </div>
                    {redeemPoints > 0 && (
                      <p className="text-[#C9A84C] text-[11px] mt-2">You'll save {formatPrice(redeemPoints, currency)} on this order.</p>
                    )}
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(0)} className="px-6 py-4 border border-white/20 text-white text-xs font-bold tracking-widest uppercase hover:border-white transition-colors">
                    Back
                  </button>
                  <button onClick={() => setStep(2)}
                    className="flex-1 py-4 bg-white text-black font-bold tracking-[0.15em] uppercase text-sm hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2">
                    Review Order <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <div>
                <h2 className="text-white font-bold text-lg mb-6" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.5rem" }}>Review Your Order</h2>
                <div className="space-y-4 mb-6">
                  {items.map(item => (
                    <div key={`${item.product.id}-${item.size}`} className="flex gap-4 border-b border-white/8 pb-4">
                      <div className="w-16 h-20 bg-[#111] overflow-hidden flex-shrink-0">
                        <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1">
                        <p className="text-white text-sm font-semibold">{item.product.name}</p>
                        <p className="text-white/30 text-xs mt-0.5">{item.size} · {item.color} · Qty {item.quantity}</p>
                      </div>
                      <p className="text-white text-sm font-bold">{formatPrice(item.product.price * item.quantity, currency)}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-[#0D0D0D] border border-white/8 p-4 mb-6 text-xs space-y-2">
                  <div className="flex justify-between text-white/50"><span>Shipping to</span><span className="text-white text-right">{form.address1}, {form.city}, {form.state} {form.zip}, {form.country}</span></div>
                  <div className="flex justify-between text-white/50"><span>Payment</span><span className="text-white">{paymentMethodLabel[payMethod]}</span></div>
                  {coupon && (
                    <div className="flex justify-between text-white/50"><span>Promo Code</span><span className="text-[#C9A84C]">{coupon.code} (-{formatPrice(coupon.discount, currency)})</span></div>
                  )}
                  {redeemPoints > 0 && (
                    <div className="flex justify-between text-white/50"><span>Points Redeemed</span><span className="text-[#C9A84C]">-{redeemPoints} pts</span></div>
                  )}
                </div>

                {error && (
                  <div className="flex items-start gap-2 bg-red-500/5 border border-red-500/20 px-4 py-3 mb-4">
                    <AlertTriangle size={14} className="text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-400 text-xs">{error}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="px-6 py-4 border border-white/20 text-white text-xs font-bold tracking-widest uppercase hover:border-white transition-colors">
                    Back
                  </button>
                  <button onClick={handlePlaceOrder} disabled={submitting}
                    className="flex-1 py-4 bg-[#C9A84C] text-black font-bold tracking-[0.15em] uppercase text-sm hover:bg-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                    <Lock size={13} /> {submitting ? "Placing Order..." : `Place Order — ${formatPrice(total, currency)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order summary sidebar */}
          <div className="lg:col-span-2">
            <div className="bg-[#0D0D0D] border border-white/8 p-5 sticky top-24">
              <h3 className="text-white font-bold text-xs tracking-[0.18em] uppercase mb-5 pb-4 border-b border-white/8">Order Summary</h3>
              <div className="space-y-4 mb-5">
                {items.map(item => (
                  <div key={`${item.product.id}-${item.size}`} className="flex gap-3">
                    <div className="relative flex-shrink-0 w-14 h-18 bg-[#111] overflow-hidden">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" style={{ height: '72px' }} />
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#C9A84C] text-black text-[9px] font-bold flex items-center justify-center rounded-full">{item.quantity}</span>
                    </div>
                    <div className="flex-1 flex flex-col justify-between">
                      <p className="text-white text-xs font-semibold leading-tight">{item.product.name}</p>
                      <p className="text-white/30 text-[10px]">{item.size} · {item.color}</p>
                      <p className="text-white text-xs font-bold">{formatPrice(item.product.price * item.quantity, currency)}</p>
                    </div>
                  </div>
                ))}
              </div>
              {/* Promo code */}
              <div className="mb-4">
                {coupon ? (
                  <div className="flex items-center justify-between bg-[#C9A84C]/10 border border-[#C9A84C]/30 px-3 py-2">
                    <span className="flex items-center gap-2 text-[#C9A84C] text-xs font-semibold tracking-widest"><Tag size={12} /> {coupon.code}</span>
                    <button onClick={removeCoupon} aria-label="Remove promo code" className="text-white/40 hover:text-white"><X size={13} /></button>
                  </div>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); applyCoupon(); }} className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Promo code"
                      maxLength={20}
                      className="flex-1 min-w-0 bg-[#111] border border-white/10 px-3 py-2.5 text-white text-xs tracking-widest placeholder-white/20 outline-none focus:border-[#C9A84C]/50"
                    />
                    <button type="submit" disabled={couponLoading || !couponInput.trim()}
                      className="px-4 border border-white/20 text-white text-[11px] font-bold tracking-widest uppercase hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors disabled:opacity-40">
                      {couponLoading ? "..." : "Apply"}
                    </button>
                  </form>
                )}
                {couponError && <p className="text-red-400 text-[11px] mt-1.5">{couponError}</p>}
              </div>
              <div className="space-y-2 border-t border-white/8 pt-4 text-xs">
                <div className="flex justify-between"><span className="text-white/40">Subtotal</span><span className="text-white">{formatPrice(subtotal, currency)}</span></div>
                {coupon && (
                  <div className="flex justify-between"><span className="text-white/40">Promo ({coupon.code})</span><span className="text-[#C9A84C]">-{formatPrice(coupon.discount, currency)}</span></div>
                )}
                {redeemPoints > 0 && (
                  <div className="flex justify-between"><span className="text-white/40">Points Discount</span><span className="text-[#C9A84C]">-{formatPrice(redeemPoints, currency)}</span></div>
                )}
                <div className="flex justify-between"><span className="text-white/40">Shipping</span><span className="text-white">{shippingFee === 0 ? "Free" : formatPrice(shippingFee, currency)}</span></div>
                <div className="flex justify-between pt-3 border-t border-white/8 text-sm font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-white">{formatPrice(total, currency)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Link, useNavigate } from "react-router";
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, Lock } from "lucide-react";
import { useCart } from "../store/CartContext";
import { formatPrice } from "../lib/currency";

export function CartPage() {
  const { items, removeItem, updateQuantity, subtotal, total, itemCount } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black pt-20 flex items-center justify-center">
        <div className="text-center px-6">
          <ShoppingBag size={48} className="text-white/15 mx-auto mb-6" />
          <h2 className="text-white text-2xl font-bold mb-2" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Your bag is empty</h2>
          <p className="text-white/40 text-sm mb-8">Discover our collection and find your next piece.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 bg-white text-black px-8 py-3.5 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#C9A84C] transition-colors">
            Continue Shopping <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-12 md:py-16">
        <div className="mb-10">
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-1">KAIVORN</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3rem)", fontWeight: 600 }}>
            Your Bag
          </h1>
          <p className="text-white/30 text-sm mt-1">{itemCount} {itemCount === 1 ? "item" : "items"}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Items */}
          <div className="lg:col-span-2 space-y-6">
            {items.map(item => (
              <div key={`${item.product.id}-${item.size}-${item.color}`}
                className="flex gap-5 border-b border-white/8 pb-6">
                {/* Image */}
                <Link to={`/product/${item.product.id}`} className="flex-shrink-0 w-24 h-32 md:w-32 md:h-40 overflow-hidden bg-[#111]">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </Link>

                {/* Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <Link to={`/product/${item.product.id}`} className="text-white font-semibold text-sm hover:text-white/70 transition-colors">{item.product.name}</Link>
                        <p className="text-white/40 text-xs mt-0.5">{item.product.subtitle}</p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-white/30 text-xs">Size: <span className="text-white/60">{item.size}</span></span>
                          <span className="text-white/15">|</span>
                          <span className="text-white/30 text-xs">Colour: <span className="text-white/60">{item.color}</span></span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-bold text-sm">{formatPrice(item.product.price * item.quantity)}</p>
                        {item.quantity > 1 && <p className="text-white/30 text-[10px]">{formatPrice(item.product.price)} each</p>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    {/* Qty */}
                    <div className="flex items-center border border-white/20">
                      <button onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity - 1)}
                        className="w-9 h-9 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors">
                        <Minus size={11} />
                      </button>
                      <span className="w-8 text-center text-sm text-white">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.size, item.color, item.quantity + 1)}
                        className="w-9 h-9 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors">
                        <Plus size={11} />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.product.id, item.size, item.color)}
                      className="flex items-center gap-1.5 text-white/25 text-xs hover:text-red-400 transition-colors">
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <Link to="/shop" className="inline-flex items-center gap-2 text-white/40 text-xs hover:text-white transition-colors tracking-widest uppercase">
              ← Continue Shopping
            </Link>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="bg-[#0D0D0D] border border-white/8 p-6 sticky top-24">
              <h3 className="text-white font-bold text-sm tracking-[0.15em] uppercase mb-6 pb-4 border-b border-white/8">Order Summary</h3>

              <div className="space-y-3 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Subtotal ({itemCount} items)</span>
                  <span className="text-white">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Shipping</span>
                  <span className="text-white">{subtotal >= 300 ? "Free" : formatPrice(25)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Estimated Tax</span>
                  <span className="text-white/50">Calculated at checkout</span>
                </div>
              </div>

              {subtotal < 300 && (
                <div className="bg-[#C9A84C]/8 border border-[#C9A84C]/20 p-3 mb-5 text-xs text-[#C9A84C]">
                  Add {formatPrice(300 - subtotal)} more for free shipping
                  <div className="mt-2 h-1 bg-white/10">
                    <div className="h-full bg-[#C9A84C] transition-all" style={{ width: `${(subtotal / 300) * 100}%` }} />
                  </div>
                </div>
              )}

              {/* Promo code */}
              <div className="flex mb-5">
                <input type="text" placeholder="Promo code"
                  className="flex-1 bg-transparent border border-white/15 border-r-0 px-3 py-2.5 text-white text-xs placeholder-white/25 outline-none focus:border-white/30 transition-colors"
                  style={{ fontFamily: "'Jost', sans-serif" }}
                />
                <button className="bg-white text-black px-4 py-2.5 text-xs font-bold tracking-wider uppercase hover:bg-[#C9A84C] transition-colors">Apply</button>
              </div>

              <div className="flex justify-between border-t border-white/8 pt-5 mb-6">
                <span className="text-white font-bold">Total</span>
                <span className="text-white font-bold text-lg" style={{ fontFamily: "'Cormorant Garamond', serif" }}>{formatPrice(total)}</span>
              </div>

              <button onClick={() => navigate("/checkout")}
                className="w-full py-4 bg-white text-black font-bold tracking-[0.15em] uppercase text-sm hover:bg-[#C9A84C] transition-colors flex items-center justify-center gap-2">
                <Lock size={13} /> Secure Checkout
              </button>

              <div className="flex items-center justify-center gap-3 mt-4">
                {["visa", "mastercard", "amex", "paypal"].map(brand => (
                  <div key={brand} className="w-10 h-6 bg-white/5 border border-white/10 flex items-center justify-center">
                    <span className="text-[8px] text-white/30 font-bold uppercase">{brand.slice(0, 4)}</span>
                  </div>
                ))}
              </div>
              <p className="text-white/20 text-[10px] text-center mt-3">256-bit SSL encrypted checkout</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

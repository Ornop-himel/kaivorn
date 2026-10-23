import { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { ShieldCheck, ShieldAlert, Package, Loader2 } from "lucide-react";
import { ordersApi, ApiOrder, ApiError } from "../lib/api";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

export function VerifyOrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<ApiOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    ordersApi
      .track(id)
      .then(({ order }) => setOrder(order))
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-md text-center">
        <img src={kvLogo} alt="KAIVORN" className="h-10 mx-auto mb-6 opacity-90" />

        {loading && (
          <div className="py-16">
            <Loader2 size={28} className="text-white/30 animate-spin mx-auto" />
          </div>
        )}

        {!loading && notFound && (
          <div className="border border-red-500/20 bg-red-500/5 p-8">
            <ShieldAlert size={32} className="text-red-400 mx-auto mb-4" />
            <p className="text-white font-semibold text-sm mb-1">Could Not Verify This Order</p>
            <p className="text-white/40 text-xs">No order found matching this certificate. It may be invalid or expired.</p>
          </div>
        )}

        {!loading && order && (
          <div className="border border-[#C9A84C]/25 bg-[#0D0D0D] p-8">
            <ShieldCheck size={32} className="text-[#C9A84C] mx-auto mb-4" />
            <p className="text-[#C9A84C] text-[10px] tracking-[0.3em] uppercase mb-2">Verified Authentic</p>
            <h1 className="text-white font-bold mb-1" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.8rem" }}>
              Order #{order.id}
            </h1>
            <p className="text-white/30 text-xs mb-6">Placed on {new Date(order.placedAt).toLocaleDateString()}</p>

            <div className="text-left space-y-3 border-t border-white/8 pt-5">
              {order.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Package size={14} className="text-white/30 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-white text-sm">{item.name}</p>
                    {item.variant && <p className="text-white/30 text-[11px]">{item.variant}</p>}
                  </div>
                  <span className="text-white/40 text-xs">×{item.qty}</span>
                </div>
              ))}
            </div>

            <p className="text-white/25 text-[11px] mt-6 leading-relaxed">
              This certifies that the item(s) above were sold as genuine KAIVORN products through
              official channels.
            </p>
          </div>
        )}

        <Link to="/" className="inline-block mt-8 text-white/30 hover:text-white text-xs tracking-widest uppercase transition-colors">
          ← Back to KAIVORN
        </Link>
      </div>
    </div>
  );
}

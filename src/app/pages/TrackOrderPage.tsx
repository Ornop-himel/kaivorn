import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import {
  Search,
  Package,
  CheckCircle2,
  Truck,
  Home,
  MapPin,
  Copy,
  ChevronRight,
  Clock,
  PackageCheck,
  Warehouse,
  AlertTriangle,
} from "lucide-react";
import { ordersApi, ApiOrder, ApiError } from "../lib/api";
import { formatPrice } from "../lib/currency";

const STEP_ICONS: Record<string, React.ElementType> = {
  "Order Placed": PackageCheck,
  "Packed": Package,
  "Shipped": Warehouse,
  "In Transit": Truck,
  "Out for Delivery": MapPin,
  "Delivered": Home,
};

const STATUS_STYLES: Record<string, string> = {
  Processing: "text-white/50 bg-white/5 border border-white/10",
  Packed: "text-white/60 bg-white/5 border border-white/10",
  Shipped: "text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20",
  "In Transit": "text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20",
  "Out for Delivery": "text-[#C9A84C] bg-[#C9A84C]/10 border border-[#C9A84C]/20",
  Delivered: "text-green-400 bg-green-400/10 border border-green-400/20",
  Cancelled: "text-red-400 bg-red-400/10 border border-red-400/20",
};

function formatTimestamp(ts: string | null) {
  if (!ts) return "Pending";
  const d = new Date(ts);
  if (isNaN(d.getTime())) return ts;
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function TrackingTimeline({ steps }: { steps: ApiOrder["steps"] }) {
  return (
    <div className="relative">
      {steps.map((step, i) => {
        const Icon = STEP_ICONS[step.label] || Package;
        const isLast = i === steps.length - 1;
        return (
          <div key={step.label} className="relative flex gap-4 pb-8 last:pb-0">
            {!isLast && (
              <div
                className={`absolute left-[15px] top-8 w-px h-[calc(100%-1.5rem)] ${
                  step.done ? "bg-[#C9A84C]/40" : "bg-white/10"
                }`}
              />
            )}
            <div
              className={`relative z-10 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border ${
                step.current
                  ? "bg-[#C9A84C] border-[#C9A84C] text-black"
                  : step.done
                  ? "bg-[#C9A84C]/10 border-[#C9A84C]/40 text-[#C9A84C]"
                  : "bg-[#0D0D0D] border-white/15 text-white/25"
              }`}
            >
              <Icon size={14} />
            </div>
            <div className="flex-1 pt-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className={`text-sm font-semibold ${step.done ? "text-white" : "text-white/35"}`}>
                  {step.label}
                </p>
                {step.current && (
                  <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-[#C9A84C] bg-[#C9A84C]/10 px-2 py-0.5 border border-[#C9A84C]/20">
                    Current
                  </span>
                )}
              </div>
              <p className={`text-xs mt-1 ${step.done ? "text-white/50" : "text-white/25"}`}>{step.description}</p>
              <p className="text-white/25 text-[11px] mt-1 flex items-center gap-1">
                <Clock size={10} /> {formatTimestamp(step.timestamp)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("id") || "");
  const [order, setOrder] = useState<ApiOrder | null>(null);
  const [searched, setSearched] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [serverError, setServerError] = useState(false);
  const [copied, setCopied] = useState(false);

  async function runSearch(id: string) {
    if (!id.trim()) return;
    setLoading(true);
    setNotFound(false);
    setServerError(false);
    setOrder(null);
    setSearched(id.trim());
    try {
      const { order } = await ordersApi.track(id.trim());
      setOrder(order);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setNotFound(true);
      } else {
        setServerError(true);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = searchParams.get("id");
    if (id) runSearch(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    runSearch(query);
  }

  function handleCopy() {
    if (!order) return;
    navigator.clipboard.writeText(order.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      {/* Header */}
      <div className="bg-[#0D0D0D] border-b border-white/8">
        <div className="max-w-screen-md mx-auto px-6 md:px-10 py-10 text-center">
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-2">Delivery Tracking</p>
          <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "2.2rem" }}>
            Track Your Order
          </h1>
          <p className="text-white/40 text-sm mt-3 max-w-md mx-auto">
            Enter your order ID to see real-time shipping status and estimated delivery.
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex gap-2 max-w-md mx-auto">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. KV-82651"
                className="w-full bg-black border border-white/15 pl-10 pr-4 py-3.5 text-white text-sm placeholder-white/25 outline-none focus:border-[#C9A84C]/50 transition-colors"
                style={{ fontFamily: "'Jost', sans-serif" }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-white text-black px-6 py-3.5 text-xs font-bold tracking-widest uppercase hover:bg-[#C9A84C] transition-colors flex-shrink-0 disabled:opacity-50"
            >
              {loading ? "Searching..." : "Track"}
            </button>
          </form>
          <p className="text-white/20 text-[11px] mt-3">
            Place an order at checkout, then track it here with your order ID.
          </p>
        </div>
      </div>

      <div className="max-w-screen-md mx-auto px-6 md:px-10 py-10">
        {/* Empty state */}
        {searched === null && (
          <div className="text-center py-16">
            <Package size={40} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/30 text-sm">Enter an order ID above to see tracking details.</p>
            <p className="text-white/20 text-xs mt-2">
              You can find your order ID in your confirmation email or{" "}
              <Link to="/dashboard?tab=orders" className="text-[#C9A84C] hover:underline">
                order history
              </Link>
              .
            </p>
          </div>
        )}

        {/* Server unreachable */}
        {serverError && (
          <div className="text-center py-16 border border-white/8 bg-[#0D0D0D]">
            <AlertTriangle size={32} className="text-yellow-500/50 mx-auto mb-4" />
            <p className="text-white text-sm font-semibold">Couldn't reach the tracking server</p>
            <p className="text-white/30 text-xs mt-2">
              Make sure the KAIVORN backend is running (see server/README) and try again.
            </p>
          </div>
        )}

        {/* Not found */}
        {notFound && (
          <div className="text-center py-16 border border-white/8 bg-[#0D0D0D]">
            <Package size={36} className="text-white/15 mx-auto mb-4" />
            <p className="text-white text-sm font-semibold">No order found for "{searched}"</p>
            <p className="text-white/30 text-xs mt-2">Double check your order ID and try again, or contact support.</p>
          </div>
        )}

        {/* Order found */}
        {order && (
          <div className="space-y-6">
            {/* Summary card */}
            <div className="bg-[#0D0D0D] border border-white/8 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/8">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.4rem" }}>
                      #{order.id}
                    </p>
                    <button onClick={handleCopy} className="text-white/25 hover:text-white transition-colors" title="Copy order ID">
                      <Copy size={13} />
                    </button>
                    {copied && <span className="text-[10px] text-[#C9A84C]">Copied</span>}
                  </div>
                  <p className="text-white/30 text-xs mt-1">Placed on {formatTimestamp(order.placedAt)}</p>
                </div>
                <span className={`text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 ${STATUS_STYLES[order.status] || STATUS_STYLES.Processing}`}>
                  {order.status}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-5 border-b border-white/8">
                <div>
                  <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase mb-1">Courier</p>
                  <p className="text-white text-xs font-semibold">{order.courier}</p>
                </div>
                <div>
                  <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase mb-1">Est. Delivery</p>
                  <p className="text-white text-xs font-semibold">{order.eta}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase mb-1">Destination</p>
                  <p className="text-white text-xs font-semibold">{order.destination || order.shippingAddress}</p>
                </div>
              </div>

              {/* Current location banner */}
              <div className="flex items-center gap-3 py-4 border-b border-white/8">
                <div className="w-8 h-8 flex items-center justify-center bg-[#C9A84C]/10 flex-shrink-0">
                  <MapPin size={14} className="text-[#C9A84C]" />
                </div>
                <div>
                  <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase">Current Location</p>
                  <p className="text-white text-xs font-semibold">{order.currentLocation}</p>
                </div>
              </div>

              {/* Items */}
              <div className="pt-5">
                <p className="text-white/30 text-[10px] tracking-[0.15em] uppercase mb-3">Items in this shipment</p>
                <div className="space-y-3">
                  {order.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-[#111] overflow-hidden flex-shrink-0">
                        {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-xs font-semibold truncate">{item.name}</p>
                        <p className="text-white/30 text-[10px]">
                          {item.variant} · Qty {item.qty}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/8">
                  <span className="text-white/40 text-xs">Order Total</span>
                  <span className="text-white text-sm font-bold">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Timeline card */}
            <div className="bg-[#0D0D0D] border border-white/8 p-6">
              <h3 className="text-white font-bold text-sm tracking-wide mb-6 flex items-center gap-2">
                <Truck size={15} className="text-[#C9A84C]" /> Shipment Progress
              </h3>
              <TrackingTimeline steps={order.steps} />
            </div>

            {/* Help / actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#C9A84C]/5 border border-[#C9A84C]/20 p-5">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={16} className="text-[#C9A84C] flex-shrink-0" />
                <p className="text-white/60 text-xs">Issue with your delivery? Our support team can help.</p>
              </div>
              <Link
                to="/dashboard?tab=orders"
                className="flex items-center gap-1 text-white text-xs font-bold tracking-widest uppercase hover:text-[#C9A84C] transition-colors flex-shrink-0"
              >
                View Order History <ChevronRight size={13} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Link } from "react-router";

const FAQS = [
  {
    category: "Orders & Payment",
    items: [
      { q: "What payment methods do you accept?", a: "We accept Cash on Delivery (COD), Credit/Debit Card, PayPal, and Apple Pay. COD is available on all domestic orders." },
      { q: "Can I cancel or change my order?", a: "You can cancel an order before it ships by contacting our support team via WhatsApp with your order ID. Once an order has shipped, it can no longer be cancelled, but may be eligible for return." },
      { q: "What currency are prices shown in?", a: "Prices are shown in Bangladeshi Taka (৳) by default. If you select a shipping destination outside Bangladesh at checkout, prices switch to US Dollars ($)." },
    ],
  },
  {
    category: "Shipping & Delivery",
    items: [
      { q: "How long does delivery take?", a: "Standard shipping takes 5–7 business days. Express (2–3 days) and Overnight options are available at checkout for an additional fee." },
      { q: "How can I track my order?", a: "Use your order ID (e.g. KV-82651) on our Track Order page to see live shipment status." },
      { q: "Do you ship internationally?", a: "Yes, we ship to select countries. International orders are priced in US Dollars." },
    ],
  },
  {
    category: "Returns & Sizing",
    items: [
      { q: "What is your return policy?", a: "Unworn items with original tags can be returned within 7 days of delivery. See our Shipping & Returns page for the full policy." },
      { q: "How do I find my size?", a: "Every product page has a \"Find My Size\" tool — enter your height and weight for an instant recommendation, or check the Size Guide for detailed measurements." },
    ],
  },
  {
    category: "Account & Loyalty Points",
    items: [
      { q: "How do loyalty points work?", a: "You earn points automatically on every order. Points can be redeemed for a discount at checkout on future purchases. Check your balance on your Dashboard." },
      { q: "Can I share my wishlist with a friend?", a: "Yes — go to your Dashboard's Wishlist tab and click \"Share Wishlist\" to copy a link anyone can view." },
    ],
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/8">
      <button onClick={() => setOpen((v) => !v)} className="w-full flex items-center justify-between py-4 text-left group">
        <span className="text-white text-sm font-medium group-hover:text-[#C9A84C] transition-colors pr-4">{q}</span>
        <ChevronDown size={16} className={`text-white/40 flex-shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="text-white/50 text-sm pb-4 leading-relaxed pr-8">{a}</p>}
    </div>
  );
}

export function FAQPage() {
  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      <div className="bg-[#0D0D0D] border-b border-white/8 py-12 md:py-16">
        <div className="max-w-screen-md mx-auto px-6 md:px-10 text-center">
          <div className="flex items-center justify-center gap-2 text-white/30 text-xs mb-4">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight size={12} />
            <span className="text-white/50">FAQs</span>
          </div>
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-3">Help Centre</p>
          <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3rem)" }}>
            Frequently Asked Questions
          </h1>
        </div>
      </div>

      <div className="max-w-screen-md mx-auto px-6 md:px-10 py-14 md:py-16">
        {FAQS.map((group) => (
          <div key={group.category} className="mb-10">
            <p className="text-[#C9A84C] text-xs font-bold tracking-[0.2em] uppercase mb-2">{group.category}</p>
            <div>
              {group.items.map((item) => (
                <FaqItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </div>
        ))}

        <div className="text-center border-t border-white/8 pt-10 mt-10">
          <p className="text-white/40 text-sm mb-4">Still have questions?</p>
          <Link to="/contact" className="inline-block bg-white text-black px-6 py-3 text-xs font-bold tracking-widest uppercase hover:bg-[#C9A84C] transition-colors">
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
}

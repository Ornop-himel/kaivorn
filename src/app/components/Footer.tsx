import { Link } from "react-router";
import { Instagram, Twitter, Youtube, ArrowRight } from "lucide-react";
import { useState } from "react";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

const FOOTER_LINKS: Record<string, { label: string; href: string }[]> = {
  "Collections": [
    { label: "Void AW25", href: "/shop?category=collections" },
    { label: "Silhouette SS26", href: "/shop?category=collections" },
    { label: "Aura Resort 26", href: "/shop?category=collections" },
    { label: "Archive", href: "/shop" },
  ],
  "Shop": [
    { label: "Outerwear", href: "/shop?category=Outerwear" },
    { label: "Knitwear", href: "/shop?category=Knitwear" },
    { label: "Suiting", href: "/shop?category=Suiting" },
    { label: "Streetwear", href: "/shop?category=Streetwear" },
    { label: "Bottoms", href: "/shop?category=Bottoms" },
    { label: "Accessories", href: "/shop" },
  ],
  "Company": [
    { label: "Our Story", href: "/about" },
    { label: "Sustainability", href: "/about" },
    { label: "Careers", href: "/about" },
    { label: "Press", href: "/about" },
    { label: "Stockists", href: "/about" },
  ],
  "Support": [
    { label: "Contact Us", href: "/contact" },
    { label: "Shipping & Returns", href: "/shipping-returns" },
    { label: "Size Guide", href: "/faq" },
    { label: "FAQs", href: "/faq" },
    { label: "Track Order", href: "/track-order" },
  ],
};

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="bg-[#0D0D0D] border-t border-white/8">
      {/* Newsletter band */}
      <div className="border-b border-white/8">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-12 md:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-xs tracking-[0.25em] uppercase text-[#C9A84C] mb-2" style={{ fontFamily: "'Jost', sans-serif" }}>
              Stay in the loop
            </p>
            <h3 className="text-2xl md:text-3xl font-bold text-white" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic" }}>
              Join the KAIVORN Circle
            </h3>
            <p className="text-white/40 text-sm mt-1">Early access, exclusive drops, curated edits.</p>
          </div>
          <div className="w-full md:w-auto">
            {subscribed ? (
              <p className="text-[#C9A84C] text-sm tracking-widest uppercase">Thank you for joining.</p>
            ) : (
              <form onSubmit={e => { e.preventDefault(); if (email) setSubscribed(true); }} className="flex">
                <input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-64 bg-transparent border border-white/20 border-r-0 px-4 py-3 text-white text-sm placeholder-white/30 outline-none focus:border-white/40 transition-colors"
                  style={{ fontFamily: "'Jost', sans-serif" }}
                />
                <button type="submit" className="bg-white text-black px-5 py-3 text-sm font-bold tracking-widest uppercase hover:bg-[#C9A84C] transition-colors flex items-center gap-2">
                  <ArrowRight size={14} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-14">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-10">
          {/* Brand col */}
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <img src={kvLogo} alt="KAIVORN" className="h-14 w-auto object-contain" />
              <span className="text-white text-sm tracking-[0.3em] font-bold" style={{ fontFamily: "'Jost', sans-serif" }}>KAIVORN</span>
            </div>
            <p className="text-white/40 text-xs leading-relaxed mb-6 max-w-xs">
              Luxury streetwear and modern fashion. Aura that speaks elegance.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-white/30 hover:text-[#C9A84C] transition-colors"><Instagram size={16} /></a>
              <a href="#" className="text-white/30 hover:text-[#C9A84C] transition-colors"><Twitter size={16} /></a>
              <a href="#" className="text-white/30 hover:text-[#C9A84C] transition-colors"><Youtube size={16} /></a>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([heading, links]) => (
            <div key={heading}>
              <p className="text-white text-xs font-bold tracking-[0.2em] uppercase mb-4" style={{ fontFamily: "'Jost', sans-serif" }}>
                {heading}
              </p>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.label}>
                    <Link to={link.href} className="text-white/40 text-xs hover:text-white/80 transition-colors tracking-wide">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/8">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/25 text-xs tracking-wider">© 2026 KAIVORN. All rights reserved.</p>
          <div className="flex items-center gap-6">
            {[
              { label: "Privacy Policy", href: "/privacy" },
              { label: "Terms of Service", href: "/terms" },
              { label: "Cookie Policy", href: "/cookies" },
            ].map(item => (
              <Link key={item.label} to={item.href} className="text-white/25 text-xs hover:text-white/50 transition-colors tracking-wider">{item.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

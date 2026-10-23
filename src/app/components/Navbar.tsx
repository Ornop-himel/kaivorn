import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ShoppingBag, Heart, Search, Menu, X, ChevronDown, Truck, LogOut, LayoutDashboard, ShieldCheck, Package } from "lucide-react";
import { useCart } from "../store/CartContext";
import { useWishlist } from "../store/WishlistContext";
import { useAuth } from "../store/AuthContext";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";
import collectionsImg from "../../imports/mintosko-Ro0PNXcpCus-unsplash.jpg";
import shopImg from "../../imports/fenghua-VNOu_52t1Yo-unsplash.jpg";

const NAV_LINKS = [
  {
    label: "Collections",
    href: "/shop?category=collections",
    mega: {
      image: collectionsImg,
      blurb: "The full seasonal edit — three drops, one point of view.",
      columns: [
        { title: "Seasonal Drops", items: ["Void AW25", "Silhouette SS26", "Aura Resort"] },
      ],
    },
  },
  {
    label: "Shop",
    href: "/shop",
    mega: {
      image: shopImg,
      blurb: "Every category, curated by fit and function.",
      columns: [
        { title: "Categories", items: ["Outerwear", "Knitwear", "Suiting", "Streetwear", "Bottoms", "Tops"] },
      ],
    },
  },
  { label: "New Arrivals", href: "/shop?badge=New" },
  { label: "Sale", href: "/shop?badge=Sale" },
];

const ANNOUNCEMENTS = [
  "FREE SHIPPING ON ORDERS OVER ৳36,600",
  "NEW SS26 COLLECTION — NOW LIVE",
  "SIGN UP FOR EARLY ACCESS TO DROPS",
];

function useIsActive() {
  const location = useLocation();
  return (href: string) => {
    const [path, query] = href.split("?");
    if (location.pathname !== path) return false;
    if (!query) return !location.search;
    const target = new URLSearchParams(query);
    const current = new URLSearchParams(location.search);
    for (const [k, v] of target.entries()) {
      if (current.get(k) !== v) return false;
    }
    return true;
  };
}

function AnnouncementBar({ visible }: { visible: boolean }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % ANNOUNCEMENTS.length), 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <div
      className="overflow-hidden bg-[#0A0A0A] border-b border-white/8 transition-all duration-500"
      style={{ maxHeight: visible ? 34 : 0, opacity: visible ? 1 : 0 }}
    >
      <div className="h-[34px] flex items-center justify-center px-6">
        <p key={idx} className="text-[10px] tracking-[0.25em] uppercase text-white/50 animate-[fadeIn_0.5s_ease]">
          <span className="text-[#C9A84C] mr-2">•</span>
          {ANNOUNCEMENTS[idx]}
        </p>
      </div>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}

function NavLinkItem({ link, active }: { link: (typeof NAV_LINKS)[number]; active: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <Link
        to={link.href}
        className={`relative flex items-center gap-1 text-xs tracking-[0.15em] uppercase py-2 transition-colors ${
          link.label === "Sale" ? "text-[#C9A84C]" : active ? "text-white" : "text-white/75 hover:text-white"
        }`}
        style={{ fontFamily: "'Jost', sans-serif", fontWeight: 500 }}
      >
        {link.label}
        {link.mega && <ChevronDown size={11} className={`opacity-60 transition-transform duration-300 ${hovered ? "rotate-180" : ""}`} />}
        {/* Animated underline */}
        <span
          className="absolute -bottom-0.5 left-0 h-px bg-[#C9A84C] transition-all duration-300"
          style={{ width: active ? "100%" : hovered ? "100%" : "0%" }}
        />
      </Link>

      {/* Mega menu */}
      {link.mega && hovered && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[420px] bg-[#0A0A0A] border border-white/10 shadow-2xl shadow-black/60 overflow-hidden animate-[dropIn_0.25s_ease]">
          <div className="flex">
            <div className="w-36 h-full flex-shrink-0 relative">
              <img src={link.mega.image} alt={link.label} className="w-full h-full object-cover" style={{ minHeight: 180 }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            </div>
            <div className="flex-1 p-5">
              <p className="text-white/40 text-[11px] leading-relaxed mb-4">{link.mega.blurb}</p>
              {link.mega.columns.map((col) => (
                <div key={col.title} className="mb-2">
                  <p className="text-[#C9A84C] text-[10px] tracking-[0.2em] uppercase mb-2.5">{col.title}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {col.items.map((s) => (
                      <Link key={s} to={link.href} className="text-xs text-white/60 hover:text-white transition-colors tracking-wide">
                        {s}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
              <Link to={link.href} className="inline-block mt-3 text-[10px] tracking-[0.2em] uppercase text-white border-b border-white/30 hover:border-[#C9A84C] hover:text-[#C9A84C] transition-colors pb-0.5">
                View All →
              </Link>
            </div>
          </div>
        </div>
      )}
      <style>{`@keyframes dropIn { from { opacity: 0; transform: translate(-50%, -6px); } to { opacity: 1; transform: translate(-50%, 0); } }`}</style>
    </div>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const { itemCount } = useCart();
  const { ids } = useWishlist();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";
  const isActive = useIsActive();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { setMobileOpen(false); setSearchOpen(false); setAccountOpen(false); }, [location.pathname]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const showAnnouncement = isHome && !scrolled;
  const navOpaque = scrolled || !isHome;
  const navBg = scrolled
    ? "bg-black/95 backdrop-blur-md border border-white/10 shadow-xl shadow-black/50 rounded-2xl"
    : !isHome
      ? "bg-black/95 backdrop-blur-md border-b border-white/8 shadow-lg shadow-black/40"
      : "bg-transparent";

  return (
    <>
      <div className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "px-3 pt-3 md:px-5 md:pt-4" : ""}`}>
        <AnnouncementBar visible={showAnnouncement} />

        <nav className={`transition-all duration-500 ${navBg}`}>
          <div className="max-w-screen-xl mx-auto px-6 md:px-10">
            <div className={`flex items-center justify-between transition-all duration-500 ${scrolled ? "h-14 md:h-16" : "h-16 md:h-20"}`}>

              {/* Left nav links */}
              <div className="hidden lg:flex items-center gap-8">
                {NAV_LINKS.slice(0, 2).map(link => (
                  <NavLinkItem key={link.label} link={link} active={isActive(link.href)} />
                ))}
              </div>

              {/* Logo — center */}
              <Link to="/" className="absolute left-1/2 -translate-x-1/2">
                <div className="flex items-center gap-2.5">
                  <img
                    src={kvLogo}
                    alt="KAIVORN Logo"
                    className="w-auto object-contain transition-all duration-500"
                    style={{ height: scrolled ? 32 : 40 }}
                  />
                  <span className="hidden sm:block text-white tracking-[0.3em] uppercase text-xs font-bold" style={{ fontFamily: "'Jost', sans-serif" }}>
                    KAIVORN
                  </span>
                </div>
              </Link>

              {/* Right nav links + icons */}
              <div className="flex items-center gap-6">
                <div className="hidden lg:flex items-center gap-8">
                  {NAV_LINKS.slice(2).map(link => (
                    <NavLinkItem key={link.label} link={link} active={isActive(link.href)} />
                  ))}
                </div>

                <div className="flex items-center gap-4">
                  <button onClick={() => setSearchOpen(v => !v)} className="text-white/70 hover:text-white transition-colors hover:scale-110 duration-200">
                    <Search size={18} />
                  </button>
                  <Link to="/track-order" className="hidden md:block text-white/70 hover:text-white transition-colors hover:scale-110 duration-200" title="Track Order">
                    <Truck size={18} />
                  </Link>

                  {user ? (
                    <div className="hidden md:block relative" ref={accountRef}>
                      <button
                        onClick={() => setAccountOpen(v => !v)}
                        className="flex items-center gap-1.5 text-white/70 hover:text-white transition-colors"
                        title={user.name}
                      >
                        <div className="w-7 h-7 rounded-full bg-[#C9A84C]/15 border border-[#C9A84C]/40 flex items-center justify-center text-[#C9A84C] text-[11px] font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <ChevronDown size={12} className={`transition-transform duration-300 ${accountOpen ? "rotate-180" : ""}`} />
                      </button>

                      {accountOpen && (
                        <div className="absolute top-full right-0 mt-3 w-56 bg-[#0A0A0A] border border-white/10 shadow-2xl shadow-black/60 py-2 animate-[dropIn2_0.2s_ease]">
                          <div className="px-4 py-3 border-b border-white/8">
                            <p className="text-white text-sm font-semibold truncate">{user.name}</p>
                            <p className="text-white/30 text-[11px] truncate">{user.email}</p>
                          </div>
                          <Link to="/dashboard" className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-white/70 hover:text-white hover:bg-white/5 transition-colors tracking-wide">
                            <LayoutDashboard size={14} /> My Account
                          </Link>
                          <Link to="/dashboard?tab=orders" className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-white/70 hover:text-white hover:bg-white/5 transition-colors tracking-wide">
                            <Package size={14} /> Order History
                          </Link>
                          {user.role === "admin" && (
                            <Link to="/admin" className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-[#C9A84C] hover:bg-white/5 transition-colors tracking-wide">
                              <ShieldCheck size={14} /> Admin Panel
                            </Link>
                          )}
                          <button onClick={logout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-white/50 hover:text-white hover:bg-white/5 transition-colors tracking-wide border-t border-white/8 mt-1 pt-2.5">
                            <LogOut size={14} /> Sign Out
                          </button>
                        </div>
                      )}
                      <style>{`@keyframes dropIn2 { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }`}</style>
                    </div>
                  ) : (
                    <div className="hidden md:flex items-center gap-2">
                      <Link
                        to="/login"
                        className="text-[10px] tracking-widest uppercase text-white/70 hover:text-white border border-white/20 hover:border-white/40 px-3.5 py-2 transition-colors"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        className="text-[10px] tracking-widest uppercase text-black bg-[#C9A84C] hover:bg-white font-bold px-3.5 py-2 transition-colors"
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}

                  <Link to="/dashboard?tab=wishlist" className="hidden md:block text-white/70 hover:text-white transition-colors hover:scale-110 duration-200 relative">
                    <Heart size={18} />
                    {ids.size > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-[#C9A84C] text-black rounded-full text-[9px] flex items-center justify-center font-bold">{ids.size}</span>
                    )}
                  </Link>
                  <Link to="/cart" className="text-white/70 hover:text-white transition-colors hover:scale-110 duration-200 relative">
                    <ShoppingBag size={18} />
                    {itemCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-white text-black rounded-full text-[9px] flex items-center justify-center font-bold">{itemCount}</span>
                    )}
                  </Link>
                  <button onClick={() => setMobileOpen(v => !v)} className="lg:hidden text-white/70 hover:text-white transition-colors">
                    {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Search bar */}
          {searchOpen && (
            <div className="border-t border-white/8 bg-black">
              <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-4">
                <div className="flex items-center gap-4">
                  <Search size={16} className="text-white/40 flex-shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Search for products, collections..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && searchQuery) { navigate(`/shop?q=${searchQuery}`); setSearchOpen(false); }}}
                    className="flex-1 bg-transparent text-white placeholder-white/30 outline-none text-sm tracking-wide"
                    style={{ fontFamily: "'Jost', sans-serif" }}
                  />
                  <button onClick={() => setSearchOpen(false)} className="text-white/40 hover:text-white transition-colors">
                    <X size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black pt-16 overflow-y-auto">
          <div className="flex flex-col p-8 gap-6">
            {NAV_LINKS.map(link => (
              <Link key={link.label} to={link.href}
                className={`text-2xl font-bold tracking-wide ${link.label === "Sale" ? "text-[#C9A84C]" : "text-white"}`}
                style={{ fontFamily: "'Jost', sans-serif" }}
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-white/10 pt-6 flex flex-col gap-4">
              {user && (
                <div className="flex items-center gap-3 pb-2">
                  <div className="w-9 h-9 rounded-full bg-[#C9A84C]/15 border border-[#C9A84C]/40 flex items-center justify-center text-[#C9A84C] text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{user.name}</p>
                    <p className="text-white/30 text-[11px]">{user.email}</p>
                  </div>
                </div>
              )}
              <Link to="/dashboard" className="text-sm text-white/60 tracking-widest uppercase">My Account</Link>
              <Link to="/dashboard?tab=wishlist" className="text-sm text-white/60 tracking-widest uppercase">Wishlist ({ids.size})</Link>
              <Link to="/cart" className="text-sm text-white/60 tracking-widest uppercase">Cart ({itemCount})</Link>
              <Link to="/track-order" className="text-sm text-white/60 tracking-widest uppercase">Track Order</Link>
              {user ? (
                <>
                  {user.role === "admin" && <Link to="/admin" className="text-sm text-[#C9A84C] tracking-widest uppercase">Admin Panel</Link>}
                  <button onClick={logout} className="text-sm text-white/60 tracking-widest uppercase text-left">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-sm text-white/60 tracking-widest uppercase">Sign In</Link>
                  <Link to="/register" className="text-sm text-[#C9A84C] tracking-widest uppercase font-semibold">Create Account</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

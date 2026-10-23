import { Link } from "react-router";
import { ArrowRight, Search } from "lucide-react";
import kvLogo from "../../imports/ChatGPT_Image_Feb_21__2026__02_22_14_AM-removebg-preview.png";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6 py-20">
      <div className="text-center max-w-md">
        <img src={kvLogo} alt="KAIVORN" className="h-12 mx-auto mb-8 opacity-60" />

        <p
          className="text-white/10 font-bold leading-none select-none"
          style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(6rem, 20vw, 10rem)" }}
        >
          404
        </p>

        <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-3 -mt-6">Page Not Found</p>
        <h1 className="text-white font-bold mb-3" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.8rem" }}>
          This page has left the collection.
        </h1>
        <p className="text-white/40 text-sm mb-10 leading-relaxed">
          The page you're looking for doesn't exist, may have been moved, or the link might be
          broken. Let's get you back to something real.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-white text-black px-7 py-3.5 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#C9A84C] transition-colors"
          >
            Back To Home <ArrowRight size={13} />
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 border border-white/20 text-white px-7 py-3.5 text-xs font-bold tracking-[0.2em] uppercase hover:border-white transition-colors"
          >
            <Search size={13} /> Browse Shop
          </Link>
        </div>
      </div>
    </div>
  );
}

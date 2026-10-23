import { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight } from "lucide-react";

interface LegalLayoutProps {
  title: string;
  eyebrow: string;
  lastUpdated?: string;
  children: ReactNode;
}

export function LegalLayout({ title, eyebrow, lastUpdated, children }: LegalLayoutProps) {
  return (
    <div className="min-h-screen bg-black pt-16 md:pt-20">
      <div className="bg-[#0D0D0D] border-b border-white/8 py-12 md:py-16">
        <div className="max-w-screen-md mx-auto px-6 md:px-10 text-center">
          <div className="flex items-center justify-center gap-2 text-white/30 text-xs mb-4">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight size={12} />
            <span className="text-white/50">{title}</span>
          </div>
          <p className="text-[#C9A84C] text-[10px] tracking-[0.35em] uppercase mb-3">{eyebrow}</p>
          <h1 className="text-white font-bold" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(2rem, 5vw, 3rem)" }}>
            {title}
          </h1>
          {lastUpdated && <p className="text-white/25 text-xs mt-4">Last updated: {lastUpdated}</p>}
        </div>
      </div>

      <div className="max-w-screen-md mx-auto px-6 md:px-10 py-14 md:py-16">
        <div className="prose-legal text-white/60 text-sm leading-relaxed space-y-8">
          {children}
        </div>
      </div>
    </div>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-white font-bold text-lg mb-3" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
        {heading}
      </h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

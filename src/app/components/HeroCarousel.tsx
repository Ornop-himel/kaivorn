import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";

export interface HeroSlide {
  image: string;
  eyebrow: string;
  titleLines: (string | { text: string; accent?: boolean })[];
  subtitle: string;
  primaryCta: { label: string; to: string };
  secondaryCta?: { label: string; to: string };
}

interface HeroCarouselProps {
  slides: HeroSlide[];
  intervalMs?: number;
}

export function HeroCarousel({ slides, intervalMs = 4000 }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback((i: number) => {
    setIndex((i + slides.length) % slides.length);
  }, [slides.length]);

  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused, slides.length, intervalMs]);

  return (
    <section
      className="relative h-screen min-h-[700px] flex items-end overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{ opacity: i === index ? 1 : 0, pointerEvents: i === index ? "auto" : "none" }}
          aria-hidden={i !== index}
        >
          <div className="absolute inset-0">
            <img
              src={slide.image}
              alt={slide.eyebrow}
              className="w-full h-full object-cover object-center"
              style={{
                transform: i === index ? "scale(1.06)" : "scale(1)",
                transition: "transform 7s ease-out",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
          </div>

          <div className="relative z-10 max-w-screen-xl mx-auto px-6 md:px-10 pb-20 md:pb-28 w-full h-full flex items-end">
            <div>
              <p
                className="text-[#C9A84C] text-xs tracking-[0.4em] uppercase mb-5 font-medium transition-all duration-700 delay-200"
                style={{ opacity: i === index ? 1 : 0, transform: i === index ? "translateY(0)" : "translateY(12px)" }}
              >
                {slide.eyebrow}
              </p>
              <h1
                className="text-white leading-none mb-6 transition-all duration-700 delay-300"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "clamp(3.5rem, 9vw, 7.5rem)",
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  opacity: i === index ? 1 : 0,
                  transform: i === index ? "translateY(0)" : "translateY(16px)",
                }}
              >
                {slide.titleLines.map((line, li) => {
                  const isObj = typeof line !== "string";
                  const text = isObj ? (line as any).text : line;
                  const accent = isObj && (line as any).accent;
                  return (
                    <span key={li}>
                      {accent ? <em style={{ color: "#C9A84C" }}>{text}</em> : text}
                      <br />
                    </span>
                  );
                })}
              </h1>
              <p
                className="text-white/50 text-sm md:text-base max-w-sm mb-10 leading-relaxed transition-all duration-700 delay-500"
                style={{ opacity: i === index ? 1 : 0, transform: i === index ? "translateY(0)" : "translateY(12px)" }}
              >
                {slide.subtitle}
              </p>
              <div
                className="flex flex-wrap items-center gap-4 transition-all duration-700 delay-700"
                style={{ opacity: i === index ? 1 : 0, transform: i === index ? "translateY(0)" : "translateY(12px)" }}
              >
                <Link
                  to={slide.primaryCta.to}
                  className="inline-flex items-center gap-3 bg-white text-black px-8 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#C9A84C] transition-colors duration-300"
                >
                  {slide.primaryCta.label} <ArrowRight size={14} />
                </Link>
                {slide.secondaryCta && (
                  <Link
                    to={slide.secondaryCta.to}
                    className="inline-flex items-center gap-3 border border-white/30 text-white px-8 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:border-white hover:bg-white/5 transition-all duration-300"
                  >
                    <Play size={12} /> {slide.secondaryCta.label}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 items-center justify-center border border-white/20 text-white/70 hover:text-white hover:border-white/50 hover:bg-white/5 transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 items-center justify-center border border-white/20 text-white/70 hover:text-white hover:border-white/50 hover:bg-white/5 transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      {/* Dots + progress */}
      {slides.length > 1 && (
        <div className="absolute z-20 bottom-8 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-10 flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className="relative h-1 overflow-hidden bg-white/20 transition-all duration-300"
              style={{ width: i === index ? 32 : 8 }}
            >
              {i === index && !paused && (
                <span
                  key={`${index}-${paused}`}
                  className="absolute inset-y-0 left-0 bg-[#C9A84C]"
                  style={{ animation: `hero-progress ${intervalMs}ms linear forwards` }}
                />
              )}
              {i === index && paused && <span className="absolute inset-0 bg-[#C9A84C]" />}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @keyframes hero-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
}

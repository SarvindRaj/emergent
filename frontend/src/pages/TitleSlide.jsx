import { useEffect, useState } from "react";
import ZenSphere from "@/components/ZenSphere";

/**
 * Title slide for the ZenPay interactive pitch deck.
 * Particle sphere intro, then "zenpay" wordmark fades in.
 */
export default function TitleSlide() {
  const [showWordmark, setShowWordmark] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShowWordmark(true), 1600);
    const t2 = setTimeout(() => setShowHint(true), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <section
      data-testid="title-slide"
      className="relative h-screen w-screen overflow-hidden bg-black text-white"
    >
      {/* particle sphere fills the viewport */}
      <div className="absolute inset-0">
        <ZenSphere count={3200} radius={300} />
      </div>

      {/* subtle vignette so the wordmark reads cleanly */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)",
        }}
      />

      {/* wordmark */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <h1
          data-testid="wordmark"
          className={`select-none text-white font-light tracking-[0.35em] text-5xl sm:text-6xl lg:text-7xl transition-all duration-[1800ms] ease-out ${
            showWordmark
              ? "opacity-100 translate-y-0 blur-0"
              : "opacity-0 translate-y-2 blur-[4px]"
          }`}
          style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
        >
          zenpay
        </h1>
        <p
          data-testid="tagline"
          className={`mt-6 text-xs sm:text-sm tracking-[0.5em] text-white/50 uppercase transition-opacity duration-[1600ms] ${
            showWordmark ? "opacity-100" : "opacity-0"
          }`}
        >
          payments, in stillness
        </p>
      </div>

      {/* deck progress + hint */}
      <div
        className={`absolute bottom-8 left-0 right-0 flex items-center justify-between px-6 sm:px-10 text-white/50 transition-opacity duration-1000 ${
          showHint ? "opacity-100" : "opacity-0"
        }`}
      >
        <span
          data-testid="slide-index"
          className="text-xs tracking-[0.4em] uppercase"
        >
          01 / —
        </span>
        <span
          data-testid="scroll-hint"
          className="text-xs tracking-[0.4em] uppercase animate-pulse"
        >
          press space →
        </span>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";

/**
 * Slide 1 overlay — fades in ZENPAY wordmark + subtitle after the sphere stabilizes.
 * Does not touch the particle behavior; pure DOM opacity transition.
 */
export default function SlideTitle() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // sphere is visually stable around ~5s after mount (max delay 1.6s + dur ~3.8s)
    const t = setTimeout(() => setShow(true), 5500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-6 text-center">
      <h1
        data-testid="zenpay-wordmark"
        className={`select-none text-white font-light text-5xl sm:text-6xl lg:text-7xl tracking-[0.4em] transition-opacity duration-[1600ms] ease-out ${
          show ? "opacity-100" : "opacity-0"
        }`}
        style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
      >
        ZENPAY
      </h1>
      <p
        data-testid="zenpay-subtitle"
        className={`mt-6 text-xs sm:text-sm tracking-[0.35em] uppercase text-white/55 transition-opacity duration-[1600ms] ease-out ${
          show ? "opacity-100 delay-300" : "opacity-0"
        }`}
        style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
      >
        Prevents fraud before it happens
      </p>
    </div>
  );
}

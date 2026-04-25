import { useEffect, useRef, useState } from "react";

/**
 * Slide 2 — Problem.
 * Two columns: "QR PAYMENT SCAM" and "CALL SCAM".
 * Each shows: title, BALANCE label, red RM amount, draining red bar, and a
 * large empty media placeholder reserved below.
 *
 * Placeholders fade in first. A "Start scenario" button triggers a 3s
 * countdown of both balances from RM10,000 to RM0 (with synchronized bar
 * drain). After the countdown, the final problem statement fades in.
 */
const START = 10000;
const RED = "#ef3b3b";

const fmt = (n) => `RM${n.toLocaleString()}`;

export default function SlideProblem({ active }) {
  const [balance, setBalance] = useState(START);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const rafRef = useRef(0);

  // Reset when entering/leaving the slide
  useEffect(() => {
    if (!active) {
      setStarted(false);
      setDone(false);
      setBalance(START);
      setShowContent(false);
      cancelAnimationFrame(rafRef.current);
      return;
    }
    // placeholders fade in first; content cascades in after
    const t = setTimeout(() => setShowContent(true), 450);
    return () => clearTimeout(t);
  }, [active]);

  // 3-second drain animation
  useEffect(() => {
    if (!started) return;
    const t0 = performance.now();
    const dur = 3000;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - t, 2); // ease-out quad
      setBalance(Math.round(START * (1 - eased)));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setBalance(0);
        setDone(true);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [started]);

  const pct = balance / START; // 1 → 0

  const columns = [
    { id: "qr", label: "QR PAYMENT SCAM" },
    { id: "call", label: "CALL SCAM" },
  ];

  return (
    <div
      className="absolute inset-0 flex flex-col px-10 sm:px-16 lg:px-24 pt-14 pb-28"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* two columns */}
      <div className="flex-1 flex justify-between items-stretch gap-10 sm:gap-16">
        {columns.map((col, idx) => (
          <div
            key={col.id}
            className="flex flex-col w-[36%] max-w-md"
            data-testid={`column-${col.id}`}
          >
            {/* column title */}
            <p
              className={`text-xs sm:text-sm tracking-[0.4em] uppercase text-white/85 transition-opacity duration-[800ms] ease-out ${
                showContent ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDelay: showContent ? "350ms" : "0ms" }}
            >
              {col.label}
            </p>

            {/* balance block */}
            <div
              className={`mt-7 transition-opacity duration-[800ms] ease-out ${
                showContent ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDelay: showContent ? "550ms" : "0ms" }}
            >
              <p className="text-[10px] sm:text-[11px] tracking-[0.35em] uppercase text-white/45">
                Balance
              </p>
              <p
                data-testid={`balance-${col.id}`}
                className="mt-2 text-4xl sm:text-5xl lg:text-6xl font-light tabular-nums"
                style={{ color: RED, letterSpacing: "0.02em" }}
              >
                {fmt(balance)}
              </p>

              {/* drain bar */}
              <div className="mt-4 w-full max-w-[280px] h-[3px] bg-white/10 overflow-hidden">
                <div
                  data-testid={`bar-${col.id}`}
                  className="h-full"
                  style={{
                    width: `${pct * 100}%`,
                    backgroundColor: RED,
                  }}
                />
              </div>
            </div>

            {/* media placeholder — fades in first */}
            <div
              data-testid={`media-${col.id}`}
              className={`mt-10 w-full flex-1 min-h-[180px] rounded-md border border-white/[0.07] transition-opacity duration-[900ms] ease-out ${
                active ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDelay: active ? "100ms" : "0ms" }}
              aria-label={`${col.label} media placeholder`}
            />
          </div>
        ))}
      </div>

      {/* Final problem statement — appears only after countdown completes */}
      <p
        data-testid="problem-final"
        className={`mt-10 text-center text-xl sm:text-2xl lg:text-3xl text-white font-light leading-snug transition-opacity duration-[1100ms] ease-out ${
          done ? "opacity-100" : "opacity-0"
        }`}
      >
        Scams look normal until the money is gone.
      </p>

      {/* Start scenario button — centered above progress dots */}
      <button
        type="button"
        data-testid="start-scenario-btn"
        onClick={() => !started && setStarted(true)}
        disabled={started}
        className={`absolute bottom-[72px] left-1/2 -translate-x-1/2 px-5 py-2 text-[11px] sm:text-xs tracking-[0.4em] uppercase border border-white/25 text-white/70 hover:text-white hover:border-white/60 transition-all duration-300 disabled:opacity-0 disabled:pointer-events-none ${
          showContent && !started ? "opacity-100" : "opacity-0"
        }`}
        style={{
          transitionDelay: showContent && !started ? "900ms" : "0ms",
          fontFamily: "'Inter', system-ui, sans-serif",
        }}
      >
        Start scenario
      </button>
    </div>
  );
}

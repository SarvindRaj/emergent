import { useEffect, useState } from "react";

/**
 * Slide 4 — Impact.
 * Mirrors the layout of Slide 2 (Problem) but flips the outcome: when the
 * scenario runs, ZenPay intercepts the transaction before the money moves.
 * Balances stay at RM10,000, bars do NOT drain, and a small "Blocked" chip
 * appears next to each balance. A final message sums it up at the end.
 */
const START = 10000;
const RED = "#ef3b3b";
const fmt = (n) => `RM${n.toLocaleString()}`;

export default function SlideImpact({ active }) {
  const [started, setStarted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [done, setDone] = useState(false);
  const [showContent, setShowContent] = useState(false);

  // Reset on enter/leave
  useEffect(() => {
    if (!active) {
      setStarted(false);
      setBlocked(false);
      setDone(false);
      setShowContent(false);
      return;
    }
    const t = setTimeout(() => setShowContent(true), 450);
    return () => clearTimeout(t);
  }, [active]);

  // After click: brief simulated attempt, then block, then final message
  useEffect(() => {
    if (!started) return;
    const tBlock = setTimeout(() => setBlocked(true), 1500);
    const tDone = setTimeout(() => setDone(true), 2400);
    return () => {
      clearTimeout(tBlock);
      clearTimeout(tDone);
    };
  }, [started]);

  const columns = [
    {
      id: "qr",
      label: "QR PAYMENT SCAM",
      image:
        "https://customer-assets.emergentagent.com/job_particle-zen-flow/artifacts/mrbkys9h_ChatGPT%20Image%20Apr%2026%2C%202026%2C%2002_49_30%20AM.png",
      imageAlt:
        "News article: Couple arrested in Melaka over QR code receipt scam targeting retailers",
    },
    {
      id: "call",
      label: "CALL SCAM",
      image:
        "https://customer-assets.emergentagent.com/job_particle-zen-flow/artifacts/amu0gowe_ChatGPT%20Image%20Apr%2026%2C%202026%2C%2002_43_54%20AM.png",
      imageAlt:
        "News article: Lecturer loses nearly RM100,000 in phone scam posing as police, insurer",
    },
  ];

  return (
    <div
      className="absolute inset-0 flex flex-col px-10 sm:px-16 lg:px-24 pt-14 pb-28"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* two columns — same shape as Slide 2 */}
      <div className="flex-1 flex justify-between items-stretch gap-10 sm:gap-16">
        {columns.map((col) => (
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

              <div className="mt-2 flex items-center gap-3 flex-wrap">
                <p
                  data-testid={`balance-${col.id}`}
                  className="text-4xl sm:text-5xl lg:text-6xl font-light tabular-nums"
                  style={{ color: RED, letterSpacing: "0.02em" }}
                >
                  {fmt(START)}
                </p>

                {/* "Blocked" chip — appears after interception */}
                <span
                  data-testid={`status-${col.id}`}
                  className={`text-[10px] sm:text-[11px] tracking-[0.35em] uppercase px-2.5 py-1 border border-white/35 text-white/85 transition-opacity duration-[700ms] ease-out ${
                    blocked ? "opacity-100" : "opacity-0"
                  }`}
                >
                  Blocked
                </span>
              </div>

              {/* bar stays full; subtle scan pulse while simulating, dims after block */}
              <div className="mt-4 w-full max-w-[280px] h-[3px] bg-white/10 overflow-hidden relative">
                <div
                  data-testid={`bar-${col.id}`}
                  className="h-full transition-opacity duration-[700ms] ease-out"
                  style={{
                    width: "100%",
                    backgroundColor: RED,
                    opacity: blocked ? 0.45 : 1,
                  }}
                />
                {/* subtle interception sweep — only between Run click and Blocked */}
                {started && !blocked && (
                  <span
                    aria-hidden
                    className="absolute top-0 left-0 h-full w-[40%] zen-impact-sweep"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)",
                    }}
                  />
                )}
              </div>
            </div>

            {/* media area: image when provided, plain reserved space otherwise */}
            {col.image ? (
              <div
                data-testid={`media-${col.id}`}
                className={`mt-10 w-full flex-1 min-h-[180px] rounded-md overflow-hidden bg-black/40 transition-opacity duration-[900ms] ease-out ${
                  active ? "opacity-100" : "opacity-0"
                }`}
                style={{ transitionDelay: active ? "100ms" : "0ms" }}
              >
                <img
                  src={col.image}
                  alt={col.imageAlt || ""}
                  className="w-full h-full object-cover object-top"
                  draggable={false}
                />
              </div>
            ) : (
              <div
                data-testid={`media-${col.id}`}
                className={`mt-10 w-full flex-1 min-h-[180px] transition-opacity duration-[900ms] ease-out ${
                  active ? "opacity-100" : "opacity-0"
                }`}
                style={{ transitionDelay: active ? "100ms" : "0ms" }}
                aria-label={`${col.label} media placeholder`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Final message — appears after both attempts are stopped */}
      <p
        data-testid="impact-final"
        className={`mt-10 text-center text-xl sm:text-2xl lg:text-3xl text-white font-light leading-snug transition-opacity duration-[1100ms] ease-out ${
          done ? "opacity-100" : "opacity-0"
        }`}
      >
        ZenPay stops scams before money is sent.
      </p>

      {/* Run button — centered above progress dots, mirrors Slide 2 */}
      <button
        type="button"
        data-testid="run-protection-btn"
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
        Run with protection
      </button>

      {/* one-off keyframes for the subtle bar sweep */}
      <style>{`
        @keyframes zen-impact-sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
        .zen-impact-sweep {
          animation: zen-impact-sweep 1.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

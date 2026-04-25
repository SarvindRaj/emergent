import { useEffect, useState } from "react";

/**
 * Slide 4 — Guardian / High-risk Protection.
 *
 * Top: paused transaction Mum → RM10,000 → ZenPay shield → Scammer.
 * Below the shield, a single vertical dotted line drops straight down to the
 * Guardian Verification block (icon + label + supporting points). The Risk
 * Engine sits in the left column as a quiet supporting signal. A subtle
 * sand-particle pulse softly radiates from the guardian icon to suggest the
 * "human safety layer" activating.
 */

// ---- Dot icons ------------------------------------------------------------

const PERSON_DOTS = (() => {
  const dots = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    dots.push({ x: Math.cos(a) * 9, y: Math.sin(a) * 9 - 14 });
  }
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI + (i / 14) * Math.PI;
    dots.push({ x: Math.cos(a) * 22, y: Math.sin(a) * 22 + 12 });
  }
  return dots;
})();

const SCAMMER_DOTS = (() => {
  const dots = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    dots.push({ x: Math.cos(a) * 17, y: Math.sin(a) * 17 });
  }
  return dots;
})();

const SHIELD_DOTS = (() => {
  const R = 22;
  const dots = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    dots.push({ x: Math.cos(a) * R, y: Math.sin(a) * R });
  }
  dots.push({ x: R * 0.95, y: R * 0.5 });
  dots.push({ x: R * 0.78, y: R * 0.95 });
  dots.push({ x: R * 0.42, y: R * 1.18 });
  dots.push({ x: 0, y: R * 1.3 });
  dots.push({ x: -R * 0.42, y: R * 1.18 });
  dots.push({ x: -R * 0.78, y: R * 0.95 });
  dots.push({ x: -R * 0.95, y: R * 0.5 });
  return dots;
})();

const RED = "#ef3b3b";

function DotIcon({ dots, size = 56, color = "white", r = 2 }) {
  const half = 32;
  const vbExtra = 18;
  return (
    <svg
      width={size}
      height={size + vbExtra}
      viewBox={`-${half} -${half} ${half * 2} ${half * 2 + vbExtra}`}
    >
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={r} fill={color} />
      ))}
    </svg>
  );
}

function ShieldIcon({ size = 64 }) {
  return (
    <svg
      width={size}
      height={size + 18}
      viewBox={`-32 -32 64 ${64 + 18}`}
    >
      {SHIELD_DOTS.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="2.2" fill="white" />
      ))}
      <rect x="-5" y="-2" width="3" height="14" fill={RED} rx="0.4" />
      <rect x="2" y="-2" width="3" height="14" fill={RED} rx="0.4" />
    </svg>
  );
}

function DottedLine({ width = 100, visible, muted = false, durationMs = 700 }) {
  return (
    <div
      className="h-px"
      style={{
        width: visible ? width : 0,
        opacity: visible ? (muted ? 0.3 : 0.55) : 0,
        background:
          "repeating-linear-gradient(to right, rgba(255,255,255,0.85) 0 2px, transparent 2px 6px)",
        transition: `width ${durationMs}ms ease-out, opacity ${durationMs}ms ease-out`,
      }}
    />
  );
}

function VerticalDottedLine({ height = 80, visible, durationMs = 700 }) {
  return (
    <div
      className="w-px"
      style={{
        height: visible ? height : 0,
        opacity: visible ? 0.55 : 0,
        background:
          "repeating-linear-gradient(to bottom, rgba(255,255,255,0.85) 0 2px, transparent 2px 6px)",
        transition: `height ${durationMs}ms ease-out, opacity ${durationMs}ms ease-out`,
      }}
    />
  );
}

// ---- Subtle sand-particle pulse around the Guardian icon -----------------

function GuardianPulse({ active, color = "rgba(255,255,255,0.85)" }) {
  // 8 directions, slight distance variation
  const particles = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    const dist = 52 + (i % 2) * 10;
    return {
      dx: Math.cos(a) * dist,
      dy: Math.sin(a) * dist,
      delay: i * 0.34,
    };
  });
  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      aria-hidden
    >
      {active &&
        particles.map((p, i) => (
          <span
            key={i}
            className="zen-pulse-dot"
            style={{
              "--gx": `${p.dx}px`,
              "--gy": `${p.dy}px`,
              backgroundColor: color,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
    </div>
  );
}

function Tick({ visible, color = "#7dd3a3" }) {
  return (
    <span
      aria-hidden
      className="inline-block ml-2 align-middle"
      style={{
        color,
        opacity: visible ? 1 : 0,
        transform: visible ? "scale(1)" : "scale(0.6)",
        transition:
          "opacity 500ms ease-out, transform 500ms cubic-bezier(0.2, 0.7, 0.3, 1.2)",
      }}
    >
      <svg width="13" height="13" viewBox="0 0 16 16">
        <path
          d="M3.5 8.6 L7 12 L13 5"
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

// ---- Slide ---------------------------------------------------------------

export default function SlideGuardian({ active }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      return;
    }
    const t0 = performance.now() + 300;
    const dur = 3600;
    let raf;
    const tick = (now) => {
      const t = Math.max(0, Math.min(1, (now - t0) / dur));
      setProgress(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const p = progress;
  const showMum = p >= 0.04;
  const showLine1 = p >= 0.1;
  const showAmount = p >= 0.18;
  const showLine2 = p >= 0.24;
  const showShield = p >= 0.32;
  const showLine3 = p >= 0.4;
  const showScammer = p >= 0.44;
  const showRisk = p >= 0.55;
  const showVConn = p >= 0.65;
  const showGuardian = p >= 0.74;
  const showFinal = p >= 0.94;
  const showTick1 = p >= 0.82;
  const showTick2 = p >= 0.86;
  const showTick3 = p >= 0.9;
  const GREEN = "#7dd3a3";

  return (
    <div
      className="absolute inset-0 flex flex-col px-8 sm:px-12 lg:px-20 pt-12 pb-24 overflow-hidden"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      <header className="w-full text-center">
        <p
          data-testid="slide-label"
          className="text-[11px] sm:text-xs tracking-[0.5em] uppercase text-white/45"
        >
          Protection
        </p>
        <h2
          data-testid="slide-title"
          className="mt-5 text-3xl sm:text-4xl lg:text-5xl text-white font-light leading-tight"
        >
          When risk is high, trust steps in.
        </h2>
      </header>

      {/* Transaction row */}
      <div
        data-testid="tx-row"
        className="mt-10 flex items-center justify-center gap-3 sm:gap-5"
      >
        <div
          className="flex flex-col items-center transition-opacity duration-700"
          data-testid="node-mum"
          style={{ opacity: showMum ? 1 : 0 }}
        >
          <DotIcon dots={PERSON_DOTS} size={48} />
          <p className="mt-1 text-[12px] tracking-wide text-white/85">Mum</p>
        </div>

        <DottedLine width={110} visible={showLine1} />

        <div
          data-testid="amount"
          className="text-2xl sm:text-3xl font-light text-white tabular-nums transition-opacity duration-700"
          style={{ letterSpacing: "0.03em", opacity: showAmount ? 1 : 0 }}
        >
          RM10,000
        </div>

        <DottedLine width={70} visible={showLine2} />

        <div
          data-testid="shield"
          className="flex flex-col items-center transition-all duration-700"
          style={{
            opacity: showShield ? 1 : 0,
            transform: showShield ? "scale(1)" : "scale(0.92)",
          }}
        >
          <ShieldIcon size={64} />
          <p
            className="mt-1 text-[10px] tracking-[0.35em] uppercase"
            style={{ color: RED }}
          >
            Paused
          </p>
        </div>

        <DottedLine width={70} visible={showLine3} muted />

        <div
          className="flex flex-col items-center transition-opacity duration-700"
          data-testid="node-scammer"
          style={{ opacity: showScammer ? 0.7 : 0 }}
        >
          <DotIcon dots={SCAMMER_DOTS} size={42} />
          <p className="mt-1 text-[12px] tracking-wide text-white/65">Scammer</p>
        </div>
      </div>

      {/* Lower section: Risk Engine | Guardian (centered under shield) | spacer */}
      <div className="flex-1 grid grid-cols-3 gap-6 mt-4 items-start">
        {/* Risk Engine — supportive, left column */}
        <div
          data-testid="risk-engine"
          className="pt-14 pl-2 transition-opacity duration-[800ms]"
          style={{ opacity: showRisk ? 1 : 0 }}
        >
          <p className="text-[11px] sm:text-xs tracking-[0.45em] uppercase text-white/65">
            Risk Engine
          </p>
          <ul className="mt-4 space-y-2 text-[13px] sm:text-[14px] text-white/65 leading-relaxed">
            <li>· Unusual amount</li>
            <li>· Unknown recipient</li>
            <li>· Suspicious receiving pattern</li>
          </ul>
        </div>

        {/* Center column — straight vertical connector + guardian directly under shield */}
        <div className="flex flex-col items-center" data-testid="guardian">
          <VerticalDottedLine height={64} visible={showVConn} />

          <div
            className="mt-4 flex flex-col items-center transition-opacity duration-[900ms]"
            style={{ opacity: showGuardian ? 1 : 0 }}
          >
            <div className="relative w-[150px] h-[130px] flex items-center justify-center">
              <GuardianPulse active={showGuardian} color={GREEN} />
              <DotIcon dots={PERSON_DOTS} size={92} r={2.5} color={GREEN} />
            </div>
            <p className="mt-2 text-sm sm:text-base tracking-[0.4em] uppercase text-white">
              Guardian Verification
            </p>
            <ul className="mt-4 text-center space-y-2 text-[13px] sm:text-[14px] text-white/85 leading-relaxed">
              <li>
                Son receives request
                <Tick visible={showTick1} color={GREEN} />
              </li>
              <li>
                Reviews transaction
                <Tick visible={showTick2} color={GREEN} />
              </li>
              <li>
                Approves or denies
                <Tick visible={showTick3} color={GREEN} />
              </li>
            </ul>
          </div>
        </div>

        {/* Right spacer for symmetry */}
        <div />
      </div>

      <p
        data-testid="guardian-final"
        className="absolute bottom-20 left-0 right-0 text-center text-xl sm:text-2xl text-white font-light transition-opacity duration-1000"
        style={{ opacity: showFinal ? 1 : 0 }}
      >
        Money does not move until verified.
      </p>

      <style>{`
        @keyframes zen-guardian-pulse {
          0%   { transform: translate(0,0) scale(0.4); opacity: 0; }
          25%  { opacity: 0.55; }
          100% { transform: translate(var(--gx), var(--gy)) scale(1); opacity: 0; }
        }
        .zen-pulse-dot {
          position: absolute;
          width: 2.5px;
          height: 2.5px;
          border-radius: 9999px;
          animation: zen-guardian-pulse 2.8s ease-out infinite;
          will-change: transform, opacity;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}

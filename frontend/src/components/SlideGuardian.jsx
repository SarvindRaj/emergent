import { useEffect, useState } from "react";

/**
 * Slide 4 — Guardian / High-risk Protection.
 *
 * Center: a paused transaction Mum → RM10,000 → Unknown Recipient with a
 * ZenPay shield checkpoint between Mum and Unknown.
 * Below: Risk Engine signals (left, supportive) and Guardian Verification
 * (right, visually emphasized with a person icon).
 * Animation order: tx line draws → shield pauses → risk engine fades in →
 * guardian fades in → final message.
 */

// ---- Dot icons ------------------------------------------------------------

const PERSON_DOTS = (() => {
  const dots = [];
  const headSeg = 14;
  for (let i = 0; i < headSeg; i++) {
    const a = (i / headSeg) * Math.PI * 2;
    dots.push({ x: Math.cos(a) * 9, y: Math.sin(a) * 9 - 14 });
  }
  const bodySeg = 14;
  for (let i = 0; i <= bodySeg; i++) {
    const a = Math.PI + (i / bodySeg) * Math.PI;
    dots.push({ x: Math.cos(a) * 22, y: Math.sin(a) * 22 + 12 });
  }
  return dots;
})();

const UNKNOWN_DOTS = (() => {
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
  // top arc (semi-circle, π → 2π = top half)
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    dots.push({ x: Math.cos(a) * R, y: Math.sin(a) * R });
  }
  // sides + bottom point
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

function DotIcon({ dots, size = 56, color = "white", r = 2, vbExtra = 18 }) {
  const half = 32;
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

function ShieldIcon({ size = 64, color = "white", barColor = RED }) {
  return (
    <svg
      width={size}
      height={size + 18}
      viewBox={`-32 -32 64 ${64 + 18}`}
    >
      {SHIELD_DOTS.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r="2.2" fill={color} />
      ))}
      {/* paused bars */}
      <rect x="-5" y="-2" width="3" height="14" fill={barColor} rx="0.4" />
      <rect x="2" y="-2" width="3" height="14" fill={barColor} rx="0.4" />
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

// ---- Slide ----------------------------------------------------------------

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
  const showUnknown = p >= 0.44;
  const showRisk = p >= 0.55;
  const showVConn = p >= 0.66;
  const showGuardian = p >= 0.74;
  const showFinal = p >= 0.92;

  return (
    <div
      className="absolute inset-0 flex flex-col px-8 sm:px-12 lg:px-20 pt-12 pb-24"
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
        {/* Mum */}
        <div
          className={`flex flex-col items-center transition-opacity duration-700 ${
            showMum ? "opacity-100" : "opacity-0"
          }`}
          data-testid="node-mum"
        >
          <DotIcon dots={PERSON_DOTS} size={48} />
          <p className="mt-1 text-[12px] tracking-wide text-white/85">Mum</p>
        </div>

        <DottedLine width={110} visible={showLine1} />

        {/* Amount */}
        <div
          data-testid="amount"
          className="text-2xl sm:text-3xl font-light text-white tabular-nums transition-opacity duration-700"
          style={{
            letterSpacing: "0.03em",
            opacity: showAmount ? 1 : 0,
          }}
        >
          RM10,000
        </div>

        <DottedLine width={70} visible={showLine2} />

        {/* Shield (paused) */}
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

        {/* Unknown Recipient */}
        <div
          className={`flex flex-col items-center transition-opacity duration-700 ${
            showUnknown ? "opacity-65" : "opacity-0"
          }`}
          data-testid="node-unknown"
        >
          <DotIcon dots={UNKNOWN_DOTS} size={42} />
          <p className="mt-1 text-[12px] tracking-wide text-white/55">
            Unknown Recipient
          </p>
        </div>
      </div>

      {/* Diagonal dotted connection from the shield to Guardian Verification */}
      <svg
        className="absolute pointer-events-none"
        style={{
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          overflow: "visible",
        }}
        aria-hidden
      >
        <line
          x1="50%"
          y1="40%"
          x2="73%"
          y2="68%"
          stroke="rgba(255,255,255,0.5)"
          strokeWidth="1"
          strokeDasharray="2 5"
          style={{
            opacity: showVConn ? 1 : 0,
            transition: "opacity 800ms ease-out",
          }}
        />
      </svg>

      {/* Two columns — Risk Engine (supportive) | Guardian Verification (emphasized) */}
      <div className="flex-1 grid grid-cols-2 gap-10 sm:gap-16 mt-12">
        {/* Risk Engine */}
        <div
          data-testid="risk-engine"
          className="flex flex-col items-start transition-opacity duration-[800ms]"
          style={{ opacity: showRisk ? 1 : 0 }}
        >
          <p className="text-[11px] sm:text-xs tracking-[0.45em] uppercase text-white/65">
            Risk Engine
          </p>
          <ul className="mt-5 space-y-2 text-[13px] sm:text-[14px] text-white/65 leading-relaxed">
            <li>· Unusual amount</li>
            <li>· Unknown recipient</li>
            <li>· Suspicious receiving pattern</li>
          </ul>
        </div>

        {/* Guardian Verification — larger, with icon */}
        <div
          data-testid="guardian"
          className="flex items-start gap-6 sm:gap-8 transition-opacity duration-[900ms]"
          style={{ opacity: showGuardian ? 1 : 0 }}
        >
          <div className="shrink-0">
            <DotIcon dots={PERSON_DOTS} size={88} r={2.4} />
          </div>
          <div>
            <p className="text-sm sm:text-base tracking-[0.4em] uppercase text-white">
              Guardian Verification
            </p>
            <ul className="mt-5 space-y-2.5 text-[14px] sm:text-[15px] text-white/85 leading-relaxed">
              <li>· Son receives request</li>
              <li>· Reviews transaction</li>
              <li>· Approves or denies</li>
            </ul>
          </div>
        </div>
      </div>

      <p
        data-testid="guardian-final"
        className="mt-6 text-center text-xl sm:text-2xl text-white font-light transition-opacity duration-1000"
        style={{ opacity: showFinal ? 1 : 0 }}
      >
        Money does not move until verified.
      </p>
    </div>
  );
}

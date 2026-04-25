import { useEffect, useState } from "react";

/**
 * Slide 3 — Solution.
 * Two symmetrical sections (User Behaviour / Recipient Behaviour). Each shows
 * a central dot icon with three thin dotted branches extending to short text
 * labels. Animation is minimal: icon dots fade in, branch lines extend, labels
 * fade in once their branch reaches its endpoint, then everything stays static.
 */
const BOX_W = 600;
const BOX_H = 440;
const CX = BOX_W / 2;
const CY = BOX_H / 2;
const BRANCH_LEN = 130;
const ICON_GAP = 36; // start lines outside the icon

const ANGLES_DEG = [-90, 30, 150]; // top, lower-right, lower-left

// User silhouette built from dots: small head circle + shoulders arc
const USER_ICON = (() => {
  const dots = [];
  const headR = 11;
  const headCY = -16;
  const headSeg = 14;
  for (let i = 0; i < headSeg; i++) {
    const a = (i / headSeg) * Math.PI * 2;
    dots.push({ x: Math.cos(a) * headR, y: Math.sin(a) * headR + headCY });
  }
  const bodyR = 26;
  const bodyCY = 14;
  const bodySeg = 14;
  for (let i = 0; i <= bodySeg; i++) {
    // top half-arc (π → 2π) draws the shoulder dome
    const a = Math.PI + (i / bodySeg) * Math.PI;
    dots.push({ x: Math.cos(a) * bodyR, y: Math.sin(a) * bodyR + bodyCY });
  }
  return dots;
})();

// Recipient icon: a clean ring of dots (a generic node)
const RECIPIENT_ICON = (() => {
  const dots = [];
  const r = 18;
  const seg = 18;
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    dots.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }
  // small center dot for "account" feel
  dots.push({ x: 0, y: 0 });
  return dots;
})();

const USER_BRANCHES = [
  "Usually spends around RM200",
  "Usually stays in PJ",
  "Usually transfers to known contacts",
];
const RECIPIENT_BRANCHES = [
  "New or unknown account",
  "Linked to risky transactions",
  "Unusual receiving patterns",
];

function angleAnchor(deg) {
  // maps an angle (deg) to a CSS translate that anchors the label in
  // the natural reading direction relative to the branch endpoint
  if (deg === -90) return "translate(-50%, -110%)"; // above
  if (deg === 30) return "translate(8px, -50%)"; // right of point
  if (deg === 150) return "translate(calc(-100% - 8px), -50%)"; // left of point
  return "translate(0,0)";
}

function BehaviourBox({ title, icon, labels, progress, iconShown }) {
  return (
    <div
      className="relative"
      style={{ width: BOX_W, height: BOX_H }}
      data-testid={`box-${title.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <p
        className="absolute top-0 left-0 text-xs sm:text-sm tracking-[0.4em] uppercase text-white/85"
        style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
      >
        {title}
      </p>

      <svg
        viewBox={`0 0 ${BOX_W} ${BOX_H}`}
        width={BOX_W}
        height={BOX_H}
        className="absolute inset-0 overflow-visible"
      >
        {/* icon dots */}
        {icon.map((d, i) => (
          <circle
            key={`d-${i}`}
            cx={CX + d.x}
            cy={CY + d.y}
            r="2.2"
            fill="white"
            style={{
              opacity: iconShown ? 1 : 0,
              transition: `opacity 700ms ease-out ${i * 18}ms`,
            }}
          />
        ))}

        {/* branch lines */}
        {ANGLES_DEG.map((deg, i) => {
          const rad = (deg * Math.PI) / 180;
          const sx = CX + Math.cos(rad) * ICON_GAP;
          const sy = CY + Math.sin(rad) * ICON_GAP;
          const ex = CX + Math.cos(rad) * (ICON_GAP + BRANCH_LEN);
          const ey = CY + Math.sin(rad) * (ICON_GAP + BRANCH_LEN);
          // staggered per-branch progress
          const start = i * 0.18;
          const span = 1 - start;
          const lp = Math.max(0, Math.min(1, (progress - start) / span));
          const cx2 = sx + (ex - sx) * lp;
          const cy2 = sy + (ey - sy) * lp;
          return (
            <line
              key={`l-${i}`}
              x1={sx}
              y1={sy}
              x2={cx2}
              y2={cy2}
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1"
              strokeDasharray="2 4"
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* labels overlaid as HTML for clean wrapping */}
      {ANGLES_DEG.map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const ex = CX + Math.cos(rad) * (ICON_GAP + BRANCH_LEN);
        const ey = CY + Math.sin(rad) * (ICON_GAP + BRANCH_LEN);
        const start = i * 0.18;
        const lp = Math.max(0, Math.min(1, (progress - start) / (1 - start)));
        const visible = lp >= 1;
        return (
          <span
            key={`lab-${i}`}
            data-testid={`label-${title.toLowerCase().replace(/\s+/g, "-")}-${i}`}
            className="absolute text-[12px] sm:text-[13px] leading-snug text-white/75 pointer-events-none transition-opacity duration-700"
            style={{
              left: ex,
              top: ey,
              transform: angleAnchor(deg),
              maxWidth: 180,
              textAlign: deg === 150 ? "right" : deg === 30 ? "left" : "center",
              opacity: visible ? 1 : 0,
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            {labels[i]}
          </span>
        );
      })}
    </div>
  );
}

export default function SlideSolution({ active }) {
  const [iconShown, setIconShown] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) {
      setIconShown(false);
      setProgress(0);
      return;
    }
    const tIcon = setTimeout(() => setIconShown(true), 200);

    // start extending lines after icons have settled
    const startAt = performance.now() + 900;
    const dur = 1600;
    let raf;
    const tick = (now) => {
      const t = Math.max(0, Math.min(1, (now - startAt) / dur));
      setProgress(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      clearTimeout(tIcon);
      cancelAnimationFrame(raf);
    };
  }, [active]);

  return (
    <div
      className="absolute inset-0 flex flex-col px-10 sm:px-16 lg:px-24 pt-14 pb-28"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* heading */}
      <header className="w-full text-center">
        <p
          data-testid="slide-label"
          className="text-[11px] sm:text-xs tracking-[0.5em] uppercase text-white/45"
        >
          SOLUTION
        </p>
        <h2
          data-testid="slide-title"
          className="mt-5 text-3xl sm:text-4xl lg:text-5xl text-white font-light leading-tight"
        >
          Verify intent before money moves
        </h2>
      </header>

      {/* two equal sections, each with its centered behaviour visualization */}
      <div className="flex-1 flex justify-between items-center gap-10 sm:gap-16 mt-10">
        <div className="flex-1 flex justify-center">
          <BehaviourBox
            title="USER BEHAVIOUR"
            icon={USER_ICON}
            labels={USER_BRANCHES}
            progress={progress}
            iconShown={iconShown}
          />
        </div>
        <div className="flex-1 flex justify-center">
          <BehaviourBox
            title="RECIPIENT BEHAVIOUR"
            icon={RECIPIENT_ICON}
            labels={RECIPIENT_BRANCHES}
            progress={progress}
            iconShown={iconShown}
          />
        </div>
      </div>
    </div>
  );
}

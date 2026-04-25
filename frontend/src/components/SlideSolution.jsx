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

/**
 * UserBehaviourBox — central "User Behaviour" node with 3 main branches
 * (Transaction, Location, Usage) radiating outward. Each main branch ends in
 * a category label, and smaller dotted sub-branches extend further out to
 * the supporting points.
 */
const USER_TREE = {
  iconCenter: { x: 360, y: 280 },
  // main branches — angle in degrees, length in px, where category label sits
  // animation thresholds are in [0..1] over the SlideSolution global progress
  mains: [
    {
      id: "transaction",
      label: "Transaction behaviour",
      angle: -90, // top
      len: 110,
      labelDir: "above",
      mainStart: 0.0,
      mainEnd: 0.34,
      // sub branches for this category
      subs: [
        {
          id: "tx-1",
          label: "Usually spends around RM200 per week",
          angle: -55,
          len: 95,
          subStart: 0.4,
          subEnd: 0.62,
          align: "right", // text extends to the right of leaf point
        },
        {
          id: "tx-2",
          label: "Usually transfers to known contacts",
          angle: -125,
          len: 95,
          subStart: 0.42,
          subEnd: 0.64,
          align: "left", // text extends to the left of leaf point
        },
      ],
    },
    {
      id: "location",
      label: "Location behaviour",
      angle: 30, // lower-right
      len: 110,
      labelDir: "right",
      mainStart: 0.06,
      mainEnd: 0.4,
      subs: [
        {
          id: "loc-1",
          label: "Usually transacts within Selangor",
          angle: 30,
          len: 95,
          subStart: 0.46,
          subEnd: 0.7,
          align: "right",
        },
      ],
    },
    {
      id: "usage",
      label: "Usage behaviour",
      angle: 150, // lower-left
      len: 110,
      labelDir: "left",
      mainStart: 0.12,
      mainEnd: 0.46,
      subs: [
        {
          id: "us-1",
          label: "Usually active during daytime",
          angle: 150,
          len: 95,
          subStart: 0.52,
          subEnd: 0.76,
          align: "left",
        },
      ],
    },
  ],
};

const dToR = (d) => (d * Math.PI) / 180;

function lerpProgress(progress, start, end) {
  return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

function UserBehaviourBox({ progress, iconShown }) {
  const W = 720;
  const H = 480;
  const cx = USER_TREE.iconCenter.x;
  const cy = USER_TREE.iconCenter.y;
  const ICON_PAD = 36; // start of main branch sits outside the icon dots

  return (
    <div
      data-testid="box-user-behaviour"
      className="relative"
      style={{ width: W, height: H }}
    >
      {/* the central "User Behaviour" caption already labels the icon —
          no separate top-left section caption to keep the upper-left clear
          for the Transaction leaf labels */}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className="absolute inset-0 overflow-visible"
      >
        {/* central user icon dots */}
        {USER_ICON.map((d, i) => (
          <circle
            key={`d-${i}`}
            cx={cx + d.x}
            cy={cy + d.y}
            r="2.4"
            fill="white"
            style={{
              opacity: iconShown ? 1 : 0,
              transition: `opacity 700ms ease-out ${i * 18}ms`,
            }}
          />
        ))}

        {/* main branches: icon → category node */}
        {USER_TREE.mains.map((m) => {
          const a = dToR(m.angle);
          const sx = cx + Math.cos(a) * ICON_PAD;
          const sy = cy + Math.sin(a) * ICON_PAD;
          const ex = cx + Math.cos(a) * (ICON_PAD + m.len);
          const ey = cy + Math.sin(a) * (ICON_PAD + m.len);
          const lp = lerpProgress(progress, m.mainStart, m.mainEnd);
          const cx2 = sx + (ex - sx) * lp;
          const cy2 = sy + (ey - sy) * lp;
          return (
            <line
              key={`main-${m.id}`}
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

        {/* category junction dots */}
        {USER_TREE.mains.map((m) => {
          const a = dToR(m.angle);
          const ex = cx + Math.cos(a) * (ICON_PAD + m.len);
          const ey = cy + Math.sin(a) * (ICON_PAD + m.len);
          const visible = progress >= m.mainEnd;
          return (
            <circle
              key={`node-${m.id}`}
              cx={ex}
              cy={ey}
              r="2.5"
              fill="white"
              style={{
                opacity: visible ? 0.9 : 0,
                transition: "opacity 500ms ease-out",
              }}
            />
          );
        })}

        {/* sub branches: category → leaf */}
        {USER_TREE.mains.flatMap((m) => {
          const a = dToR(m.angle);
          const startX = cx + Math.cos(a) * (ICON_PAD + m.len);
          const startY = cy + Math.sin(a) * (ICON_PAD + m.len);
          return m.subs.map((s) => {
            const sa = dToR(s.angle);
            const ex = startX + Math.cos(sa) * s.len;
            const ey = startY + Math.sin(sa) * s.len;
            const lp = lerpProgress(progress, s.subStart, s.subEnd);
            const cx2 = startX + (ex - startX) * lp;
            const cy2 = startY + (ey - startY) * lp;
            return (
              <line
                key={`sub-${s.id}`}
                x1={startX}
                y1={startY}
                x2={cx2}
                y2={cy2}
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1"
                strokeDasharray="2 4"
                strokeLinecap="round"
              />
            );
          });
        })}

        {/* leaf endpoint dots */}
        {USER_TREE.mains.flatMap((m) => {
          const a = dToR(m.angle);
          const startX = cx + Math.cos(a) * (ICON_PAD + m.len);
          const startY = cy + Math.sin(a) * (ICON_PAD + m.len);
          return m.subs.map((s) => {
            const sa = dToR(s.angle);
            const ex = startX + Math.cos(sa) * s.len;
            const ey = startY + Math.sin(sa) * s.len;
            const visible = progress >= s.subEnd;
            return (
              <circle
                key={`leaf-${s.id}`}
                cx={ex}
                cy={ey}
                r="1.8"
                fill="white"
                style={{
                  opacity: visible ? 0.7 : 0,
                  transition: "opacity 500ms ease-out",
                }}
              />
            );
          });
        })}
      </svg>

      {/* "User Behaviour" caption directly under the icon */}
      <span
        className={`absolute text-[12px] sm:text-[13px] text-white/85 tracking-wide whitespace-nowrap transition-opacity duration-700 ${
          iconShown ? "opacity-100" : "opacity-0"
        }`}
        style={{
          left: cx,
          top: cy + 50,
          transform: "translate(-50%, 0)",
          transitionDelay: iconShown ? "400ms" : "0ms",
          fontFamily: "'Inter', system-ui, sans-serif",
        }}
      >
        User Behaviour
      </span>

      {/* category labels */}
      {USER_TREE.mains.map((m) => {
        const a = dToR(m.angle);
        const ex = cx + Math.cos(a) * (ICON_PAD + m.len);
        const ey = cy + Math.sin(a) * (ICON_PAD + m.len);
        const visible = progress >= m.mainEnd;
        const offset = 14;
        let style = {};
        if (m.labelDir === "above") {
          style = {
            left: ex,
            top: ey - offset,
            transform: "translate(-50%, -100%)",
            textAlign: "center",
          };
        } else if (m.labelDir === "right") {
          style = {
            left: ex + offset,
            top: ey,
            transform: "translate(0, -50%)",
            textAlign: "left",
          };
        } else if (m.labelDir === "left") {
          style = {
            left: ex - offset,
            top: ey,
            transform: "translate(-100%, -50%)",
            textAlign: "right",
          };
        }
        return (
          <span
            key={`cat-${m.id}`}
            data-testid={`user-cat-${m.id}`}
            className="absolute text-[13px] sm:text-[14px] text-white/90 whitespace-nowrap pointer-events-none transition-opacity duration-700"
            style={{
              ...style,
              opacity: visible ? 1 : 0,
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            {m.label}
          </span>
        );
      })}

      {/* leaf labels */}
      {USER_TREE.mains.flatMap((m) => {
        const a = dToR(m.angle);
        const startX = cx + Math.cos(a) * (ICON_PAD + m.len);
        const startY = cy + Math.sin(a) * (ICON_PAD + m.len);
        return m.subs.map((s) => {
          const sa = dToR(s.angle);
          const ex = startX + Math.cos(sa) * s.len;
          const ey = startY + Math.sin(sa) * s.len;
          const visible = progress >= s.subEnd;
          const offset = 10;
          const style =
            s.align === "right"
              ? {
                  left: ex + offset,
                  top: ey,
                  transform: "translate(0, -50%)",
                  textAlign: "left",
                }
              : {
                  left: ex - offset,
                  top: ey,
                  transform: "translate(-100%, -50%)",
                  textAlign: "right",
                };
          return (
            <span
              key={`leaf-${s.id}`}
              data-testid={`user-leaf-${s.id}`}
              className="absolute text-[11px] sm:text-[12px] text-white/55 leading-snug pointer-events-none transition-opacity duration-700"
              style={{
                ...style,
                opacity: visible ? 1 : 0,
                maxWidth: 220,
                fontFamily: "'Inter', system-ui, sans-serif",
              }}
            >
              {s.label}
            </span>
          );
        });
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
    const dur = 2400;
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
          Verify before money moves
        </h2>
      </header>

      {/* two equal sections, each with its centered behaviour visualization */}
      <div className="flex-1 flex justify-between items-center gap-10 sm:gap-16 mt-10">
        <div className="flex-1 flex justify-center">
          <UserBehaviourBox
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

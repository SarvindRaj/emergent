import { useEffect, useRef, useState } from "react";

/**
 * Slide 3 — Solution.
 * Two symmetrical hierarchical tree visualizations: User Behaviour (left)
 * and Recipient Behaviour (right). Both boxes share identical intrinsic
 * dimensions and are wrapped in `ScaledFit`, which scales the box down to
 * fit narrower viewports while keeping the aspect ratio.
 */

// ---- Icon dot patterns ----------------------------------------------------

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
    const a = Math.PI + (i / bodySeg) * Math.PI;
    dots.push({ x: Math.cos(a) * bodyR, y: Math.sin(a) * bodyR + bodyCY });
  }
  return dots;
})();

const RECIPIENT_ICON = (() => {
  const dots = [];
  const r = 18;
  const seg = 18;
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    dots.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
  }
  dots.push({ x: 0, y: 0 });
  return dots;
})();

// ---- Tree configurations --------------------------------------------------

const USER_TREE = [
  {
    id: "transaction",
    label: "Transaction behaviour",
    angle: -90,
    len: 110,
    labelDir: "above",
    mainStart: 0.0,
    mainEnd: 0.34,
    subs: [
      {
        id: "tx-1",
        label: "Usually spends around RM200 per week",
        angle: -55,
        len: 95,
        align: "right",
        subStart: 0.4,
        subEnd: 0.62,
      },
      {
        id: "tx-2",
        label: "Usually transfers to known contacts",
        angle: -125,
        len: 95,
        align: "left",
        subStart: 0.42,
        subEnd: 0.64,
      },
    ],
  },
  {
    id: "location",
    label: "Location behaviour",
    angle: 30,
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
        align: "right",
        subStart: 0.46,
        subEnd: 0.7,
      },
    ],
  },
  {
    id: "usage",
    label: "Usage behaviour",
    angle: 150,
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
        align: "left",
        subStart: 0.52,
        subEnd: 0.76,
      },
    ],
  },
];

const RECIPIENT_TREE = [
  {
    id: "transaction",
    label: "Transaction behaviour",
    angle: -90,
    len: 110,
    labelDir: "above",
    mainStart: 0.0,
    mainEnd: 0.34,
    subs: [
      {
        id: "rx-1",
        label: "Usually receives around RM500 in sales",
        angle: -125,
        len: 88,
        align: "left",
        maxWidth: 165,
        subStart: 0.4,
        subEnd: 0.62,
      },
      {
        id: "rx-2",
        label: "Immediately transfers out after receiving money",
        angle: -90,
        len: 92,
        align: "above",
        maxWidth: 200,
        subStart: 0.42,
        subEnd: 0.64,
      },
      {
        id: "rx-3",
        label: "Linked to suspicious transactions",
        angle: -55,
        len: 88,
        align: "right",
        maxWidth: 165,
        subStart: 0.44,
        subEnd: 0.66,
      },
    ],
  },
  {
    id: "location",
    label: "Location behaviour",
    angle: 30,
    len: 110,
    labelDir: "right",
    mainStart: 0.06,
    mainEnd: 0.4,
    subs: [
      {
        id: "rloc-1",
        label: "Usually operates from different locations",
        angle: 15,
        len: 75,
        align: "right",
        maxWidth: 150,
        subStart: 0.46,
        subEnd: 0.7,
      },
      {
        id: "rloc-2",
        label: "Location does not match normal pattern",
        angle: 55,
        len: 75,
        align: "right",
        maxWidth: 150,
        subStart: 0.48,
        subEnd: 0.72,
      },
    ],
  },
  {
    id: "usage",
    label: "Usage behaviour",
    angle: 150,
    len: 110,
    labelDir: "left",
    mainStart: 0.12,
    mainEnd: 0.46,
    subs: [
      {
        id: "rus-1",
        label: "High frequency of incoming transfers",
        angle: 165,
        len: 75,
        align: "left",
        maxWidth: 150,
        subStart: 0.52,
        subEnd: 0.76,
      },
      {
        id: "rus-2",
        label: "Active at unusual hours",
        angle: 125,
        len: 75,
        align: "left",
        maxWidth: 150,
        subStart: 0.54,
        subEnd: 0.78,
      },
    ],
  },
];

// ---- Helpers --------------------------------------------------------------

const dToR = (d) => (d * Math.PI) / 180;
const lerp = (p, s, e) => Math.max(0, Math.min(1, (p - s) / (e - s)));

function catLabelStyle(dir, ex, ey, offset = 14) {
  if (dir === "above") {
    return {
      left: ex,
      top: ey - offset,
      transform: "translate(-50%, -100%)",
      textAlign: "center",
    };
  }
  if (dir === "right") {
    return {
      left: ex + offset,
      top: ey,
      transform: "translate(0, -50%)",
      textAlign: "left",
    };
  }
  return {
    left: ex - offset,
    top: ey,
    transform: "translate(-100%, -50%)",
    textAlign: "right",
  };
}

function leafLabelStyle(align, ex, ey, offset = 10) {
  if (align === "above") {
    return {
      left: ex,
      top: ey - offset,
      transform: "translate(-50%, -100%)",
      textAlign: "center",
    };
  }
  if (align === "right") {
    return {
      left: ex + offset,
      top: ey,
      transform: "translate(0, -50%)",
      textAlign: "left",
    };
  }
  return {
    left: ex - offset,
    top: ey,
    transform: "translate(-100%, -50%)",
    textAlign: "right",
  };
}

// ---- ScaledFit: scales a fixed-sized child to fit a fluid container -------

function ScaledFit({ width, height, children }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      setScale(Math.min(1, cw / width, ch / height));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, height]);

  return (
    <div
      ref={wrapRef}
      className="relative w-full"
      style={{ height: height * scale, maxWidth: width }}
    >
      <div
        style={{
          width,
          height,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ---- Generic tree visualisation -------------------------------------------

function TreeBox({
  testid,
  W,
  H,
  iconCenter,
  icon,
  rootLabel,
  tree,
  progress,
  iconShown,
  defaultLeafMaxWidth = 200,
}) {
  const { x: cx, y: cy } = iconCenter;
  const ICON_PAD = 36;

  return (
    <div
      data-testid={testid}
      className="relative"
      style={{ width: W, height: H }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className="absolute inset-0 overflow-visible"
      >
        {icon.map((d, i) => (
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

        {tree.map((m) => {
          const a = dToR(m.angle);
          const sx = cx + Math.cos(a) * ICON_PAD;
          const sy = cy + Math.sin(a) * ICON_PAD;
          const ex = cx + Math.cos(a) * (ICON_PAD + m.len);
          const ey = cy + Math.sin(a) * (ICON_PAD + m.len);
          const lp = lerp(progress, m.mainStart, m.mainEnd);
          return (
            <line
              key={`main-${m.id}`}
              x1={sx}
              y1={sy}
              x2={sx + (ex - sx) * lp}
              y2={sy + (ey - sy) * lp}
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1"
              strokeDasharray="2 4"
              strokeLinecap="round"
            />
          );
        })}

        {tree.map((m) => {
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

        {tree.flatMap((m) => {
          const a = dToR(m.angle);
          const sxJ = cx + Math.cos(a) * (ICON_PAD + m.len);
          const syJ = cy + Math.sin(a) * (ICON_PAD + m.len);
          return m.subs.map((s) => {
            const sa = dToR(s.angle);
            const ex = sxJ + Math.cos(sa) * s.len;
            const ey = syJ + Math.sin(sa) * s.len;
            const lp = lerp(progress, s.subStart, s.subEnd);
            return (
              <line
                key={`sub-${s.id}`}
                x1={sxJ}
                y1={syJ}
                x2={sxJ + (ex - sxJ) * lp}
                y2={syJ + (ey - syJ) * lp}
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="1"
                strokeDasharray="2 4"
                strokeLinecap="round"
              />
            );
          });
        })}

        {tree.flatMap((m) => {
          const a = dToR(m.angle);
          const sxJ = cx + Math.cos(a) * (ICON_PAD + m.len);
          const syJ = cy + Math.sin(a) * (ICON_PAD + m.len);
          return m.subs.map((s) => {
            const sa = dToR(s.angle);
            const ex = sxJ + Math.cos(sa) * s.len;
            const ey = syJ + Math.sin(sa) * s.len;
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
        {rootLabel}
      </span>

      {tree.map((m) => {
        const a = dToR(m.angle);
        const ex = cx + Math.cos(a) * (ICON_PAD + m.len);
        const ey = cy + Math.sin(a) * (ICON_PAD + m.len);
        const visible = progress >= m.mainEnd;
        return (
          <span
            key={`cat-${m.id}`}
            data-testid={`${testid}-cat-${m.id}`}
            className="absolute text-[13px] sm:text-[14px] text-white/90 whitespace-nowrap pointer-events-none transition-opacity duration-700"
            style={{
              ...catLabelStyle(m.labelDir, ex, ey),
              opacity: visible ? 1 : 0,
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            {m.label}
          </span>
        );
      })}

      {tree.flatMap((m) => {
        const a = dToR(m.angle);
        const sxJ = cx + Math.cos(a) * (ICON_PAD + m.len);
        const syJ = cy + Math.sin(a) * (ICON_PAD + m.len);
        return m.subs.map((s) => {
          const sa = dToR(s.angle);
          const ex = sxJ + Math.cos(sa) * s.len;
          const ey = syJ + Math.sin(sa) * s.len;
          const visible = progress >= s.subEnd;
          return (
            <span
              key={`leaf-${s.id}`}
              data-testid={`${testid}-leaf-${s.id}`}
              className="absolute text-[11px] sm:text-[12px] text-white/55 leading-snug pointer-events-none transition-opacity duration-700"
              style={{
                ...leafLabelStyle(s.align, ex, ey),
                opacity: visible ? 1 : 0,
                maxWidth: s.maxWidth ?? defaultLeafMaxWidth,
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

// ---- Slide ----------------------------------------------------------------

const BOX_W = 720;
const BOX_H = 480;
const ICON_CENTER = { x: 360, y: 280 };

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
    const startAt = performance.now() + 900;
    const dur = 2800;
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
      className="absolute inset-0 flex flex-col px-8 sm:px-12 lg:px-20 pt-14 pb-28"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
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

      <div className="flex-1 flex justify-between items-center gap-6 sm:gap-10 mt-10 min-h-0">
        <div className="flex-1 flex justify-center min-w-0">
          <ScaledFit width={BOX_W} height={BOX_H}>
            <TreeBox
              testid="user"
              W={BOX_W}
              H={BOX_H}
              iconCenter={ICON_CENTER}
              icon={USER_ICON}
              rootLabel="User Behaviour"
              tree={USER_TREE}
              progress={progress}
              iconShown={iconShown}
              defaultLeafMaxWidth={220}
            />
          </ScaledFit>
        </div>
        <div className="flex-1 flex justify-center min-w-0">
          <ScaledFit width={BOX_W} height={BOX_H}>
            <TreeBox
              testid="recipient"
              W={BOX_W}
              H={BOX_H}
              iconCenter={ICON_CENTER}
              icon={RECIPIENT_ICON}
              rootLabel="Recipient Behaviour"
              tree={RECIPIENT_TREE}
              progress={progress}
              iconShown={iconShown}
              defaultLeafMaxWidth={170}
            />
          </ScaledFit>
        </div>
      </div>
    </div>
  );
}

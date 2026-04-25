import { useEffect, useRef } from "react";

/**
 * Minimal zen sphere — dots fade in scattered, drift to sphere targets, stabilize.
 * - Pure canvas 2D, no libraries, no physics.
 * - 300-600 white particles, sand-sized.
 * - After formation, only very subtle micro-jitter remains.
 */
export default function ZenSphere({
  count = 480,
  radius = 220,
  className = "",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Fibonacci-lattice sphere targets (3D)
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const particles = new Array(count);
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = 1 - 2 * t;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const tx = Math.cos(theta) * r * radius;
      const ty = y * radius;
      const tz = Math.sin(theta) * r * radius;

      // scattered start near center (within a small disk)
      const a = Math.random() * Math.PI * 2;
      const rr = Math.random() * 60;
      const sx = Math.cos(a) * rr + (Math.random() - 0.5) * 20;
      const sy = Math.sin(a) * rr + (Math.random() - 0.5) * 20;
      const sz = (Math.random() - 0.5) * 60;

      particles[i] = {
        // current position (animates from start -> target)
        x: sx,
        y: sy,
        z: sz,
        // start
        sx,
        sy,
        sz,
        // target on sphere
        tx,
        ty,
        tz,
        // staggered timing (seconds)
        delay: Math.random() * 1.6,
        dur: 2.4 + Math.random() * 1.4,
        // micro-jitter phase for subtle ambient motion after settle
        jx: Math.random() * Math.PI * 2,
        jy: Math.random() * Math.PI * 2,
        jz: Math.random() * Math.PI * 2,
      };
    }

    const start = performance.now();
    const fov = 700;
    let raf;

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const draw = (now) => {
      const elapsed = (now - start) / 1000; // seconds

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // very slow ambient rotation — only kicks in after most particles settle
      const settleT = Math.max(0, Math.min(1, (elapsed - 3.0) / 1.5));
      const angle = settleT * 0.0 + (elapsed > 3.0 ? (elapsed - 3.0) * 0.05 : 0);
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      for (let i = 0; i < count; i++) {
        const p = particles[i];

        // per-particle progress 0..1
        const local = (elapsed - p.delay) / p.dur;
        const progress = Math.max(0, Math.min(1, local));
        const fadeIn = Math.max(0, Math.min(1, (elapsed - p.delay) / 0.6));
        const e = easeInOutCubic(progress);

        // interpolate start -> target
        let x = p.sx + (p.tx - p.sx) * e;
        let y = p.sy + (p.ty - p.sy) * e;
        let z = p.sz + (p.tz - p.sz) * e;

        // subtle ambient jitter once settled (tiny — calm)
        if (progress >= 1) {
          const j = 0.6;
          x += Math.sin(elapsed * 0.6 + p.jx) * j;
          y += Math.cos(elapsed * 0.5 + p.jy) * j;
          z += Math.sin(elapsed * 0.4 + p.jz) * j;
        }

        // rotate around Y for the gentle stabilized spin
        const xr = x * cosA + z * sinA;
        const zr = -x * sinA + z * cosA;
        const yr = y;

        const scale = fov / (fov + zr + 60);
        const sx = cx + xr * scale;
        const sy = cy + yr * scale;

        // depth shading + fade-in
        const depth = (zr + radius) / (radius * 2); // 0..1
        const alpha = (0.45 + depth * 0.55) * fadeIn;
        const size = (0.8 + depth * 0.9) * scale;

        if (alpha <= 0) continue;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [count, radius]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="zen-sphere-canvas"
      className={`block w-full h-full ${className}`}
    />
  );
}

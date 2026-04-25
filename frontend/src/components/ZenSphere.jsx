import { useEffect, useRef } from "react";

/**
 * ZenSphere — a zen particle intro.
 * - Tiny white "sand" dots arranged on a sphere via Fibonacci lattice
 * - Slowly rotates around the Y-axis
 * - A subtle stream of particles drifts down forming a soft sand pile beneath
 * Pure canvas 2D + manual 3D projection (no extra deps).
 */
export default function ZenSphere({
  count = 3000,
  radius = 220,
  rotationSpeed = 0.0025,
  className = "",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // --- Build sphere points via Fibonacci lattice ---
    const points = new Array(count);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = 1 - 2 * t; // -1..1
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      points[i] = {
        x: x * radius,
        y: y * radius,
        z: z * radius,
        // micro twinkle phase
        ph: Math.random() * Math.PI * 2,
      };
    }

    // --- Falling sand particles (small stream from sphere bottom) ---
    const sand = [];
    const maxSand = 260;
    const spawnSand = () => {
      // Spawn from a small disk near the sphere's bottom
      const a = Math.random() * Math.PI * 2;
      const rr = Math.random() * radius * 0.18;
      sand.push({
        x: Math.cos(a) * rr,
        y: radius * 0.95 + Math.random() * 6,
        z: Math.sin(a) * rr,
        vy: 0.6 + Math.random() * 0.6,
        life: 0,
        max: 90 + Math.random() * 60,
      });
    };

    // --- Animation loop ---
    let raf;
    let angle = 0;
    let intro = 0; // 0..1 assemble-in progress

    const fov = 600; // perspective focal length
    const groundY = radius + 60; // visual ground level (in world units)

    const draw = () => {
      angle += rotationSpeed;
      intro = Math.min(1, intro + 0.012);

      // clear to pure black each frame
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);

      // sphere points
      for (let i = 0; i < count; i++) {
        const p = points[i];
        // rotate around Y
        const xr = p.x * cosA + p.z * sinA;
        const zr = -p.x * sinA + p.z * cosA;
        const yr = p.y;

        // perspective
        const scale = fov / (fov + zr + 80);

        // assemble-in: particles ease out from center
        const e = easeOutCubic(intro);
        const sx = cx + xr * scale * e;
        const sy = cy + yr * scale * e;

        // depth-based alpha & size for that "sand" depth feel
        const depth = (zr + radius) / (radius * 2); // 0 (back) .. 1 (front)
        const baseAlpha = 0.55 + depth * 0.45;
        const tw = 0.88 + 0.12 * Math.sin(angle * 4 + p.ph);
        const alpha = baseAlpha * tw * (0.25 + 0.75 * intro);
        const size = (1.0 + depth * 1.3) * scale;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
      }

      // spawn & render sand stream
      if (intro > 0.6 && sand.length < maxSand) {
        if (Math.random() < 0.7) spawnSand();
        if (Math.random() < 0.7) spawnSand();
      }

      for (let i = sand.length - 1; i >= 0; i--) {
        const s = sand[i];
        s.y += s.vy;
        s.life += 1;

        // settle near groundY
        if (s.y > groundY) {
          s.y = groundY + (Math.random() - 0.5) * 2;
          s.vy = 0;
        }

        const xr = s.x * cosA + s.z * sinA;
        const zr = -s.x * sinA + s.z * cosA;
        const scale = fov / (fov + zr + 80);
        const sx = cx + xr * scale;
        const sy = cy + s.y * scale;

        const fade = 1 - s.life / s.max;
        const a = Math.max(0, Math.min(1, fade)) * 0.85;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctx.arc(sx, sy, 0.9 * scale, 0, Math.PI * 2);
        ctx.fill();

        if (s.life >= s.max) sand.splice(i, 1);
      }

      // soft ground glow (the pile)
      const gradY = cy + groundY;
      const grd = ctx.createRadialGradient(cx, gradY, 2, cx, gradY, 180);
      grd.addColorStop(0, "rgba(255,255,255,0.18)");
      grd.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.ellipse(cx, gradY, 180, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [count, radius, rotationSpeed]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="zen-sphere-canvas"
      className={`block w-full h-full ${className}`}
    />
  );
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

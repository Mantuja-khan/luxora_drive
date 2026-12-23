import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  driftPhase: number;
  driftSpeed: number;
  opacity: number;
}

/**
 * Hero-scoped slow winter snowfall rendered inside its parent relative container.
 * Adapts to the exact container size via ResizeObserver so snow stays strictly
 * inside the Hero section and never overlays lower page sections.
 */
export function SnowfallOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = Math.max(parent.clientWidth || window.innerWidth, 1);
    let height = Math.max(parent.clientHeight || 400, 1);

    const createFlake = (randomY: boolean): Snowflake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -12 - Math.random() * 24,
      radius: 1.5 + Math.random() * 2.2,
      // Slow, gentle winter fall speed (~15 to 45 px/sec at 60fps)
      speedY: 0.24 + Math.random() * 0.52,
      speedX: (Math.random() - 0.5) * 0.2,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.004 + Math.random() * 0.009,
      opacity: 0.45 + Math.random() * 0.42,
    });

    const targetCount = () => (width < 768 ? 24 : 42);
    let flakes: Snowflake[] = [];

    const syncSize = () => {
      const nextW = Math.max(parent.clientWidth || window.innerWidth, 1);
      const nextH = Math.max(parent.clientHeight || 360, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = targetCount();
      if (flakes.length === 0) {
        flakes = Array.from({ length: count }, () => createFlake(true));
      } else if (flakes.length < count) {
        while (flakes.length < count) flakes.push(createFlake(true));
      } else if (flakes.length > count) {
        flakes.length = count;
      }
    };

    syncSize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => syncSize()) : null;
    resizeObserver?.observe(parent);
    window.addEventListener("resize", syncSize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtFactor = Math.min(2.5, Math.max(0.25, (now - lastTime) / 16.67));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i]!;
        flake.driftPhase += flake.driftSpeed * dtFactor;
        flake.y += flake.speedY * dtFactor;
        flake.x += (flake.speedX + Math.sin(flake.driftPhase) * 0.22) * dtFactor;

        if (flake.x > width + 12) flake.x = -12;
        else if (flake.x < -12) flake.x = width + 12;

        if (flake.y > height + 12) {
          flakes[i] = createFlake(false);
          continue;
        }

        // Outer soft winter glow halo
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius * 1.75, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215, 235, 255, ${(flake.opacity * 0.24).toFixed(2)})`;
        ctx.fill();

        // Crisp bright snowflake core
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${flake.opacity.toFixed(2)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", syncSize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 25,
      }}
    />
  );
}

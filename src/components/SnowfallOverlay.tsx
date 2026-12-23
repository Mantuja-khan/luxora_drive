import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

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
 * Full-page slow winter snowfall rendered into document.body via React Portal
 * so parent transforms/overflow on sections cannot hide it. Spans from hero
 * all the way to footer with pointer-events disabled.
 */
export function SnowfallOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || typeof window === "undefined") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = Math.max(window.innerWidth, document.documentElement.clientWidth || 0);
    let height = Math.max(window.innerHeight, document.documentElement.clientHeight || 0);

    const resize = () => {
      width = Math.max(window.innerWidth, document.documentElement.clientWidth || 0);
      height = Math.max(window.innerHeight, document.documentElement.clientHeight || 0);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const flakeCount = width < 768 ? 22 : 42;
    const createFlake = (randomY: boolean): Snowflake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -12 - Math.random() * 30,
      radius: 1.5 + Math.random() * 2.2,
      // Slow, gentle winter fall speed (~15 to 45 px/sec at 60fps)
      speedY: 0.24 + Math.random() * 0.52,
      speedX: (Math.random() - 0.5) * 0.2,
      driftPhase: Math.random() * Math.PI * 2,
      driftSpeed: 0.004 + Math.random() * 0.009,
      opacity: 0.45 + Math.random() * 0.4,
    });

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => createFlake(true));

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
      window.removeEventListener("resize", resize);
    };
  }, [mounted]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 45,
      }}
    />,
    document.body
  );
}

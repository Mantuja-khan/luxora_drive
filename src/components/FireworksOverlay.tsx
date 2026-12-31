import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { fireworksAudio } from "@/lib/fireworks-audio";

interface FireworksOverlayProps {
  className?: string;
}

type FireworkStyle =
  | "chrysanthemum"
  | "red_gold_sparkle"
  | "blue_silver_starburst"
  | "multicolor_peony"
  | "golden_willow";

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  style: FireworkStyle;
  scale: number;
  age: number;
  wobblePhase: number;
  wobbleFreq: number;
  sparkTimer: number;
  smokeTimer: number;
  trail: TrailPoint[];
}

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  age: number;
  life: number;
  size: number;
  color: RgbColor;
  tailColor: RgbColor;
  hotCore: boolean;
  twinkleFreq: number;
  twinklePhase: number;
  trailMax: number;
  trail: TrailPoint[];
}

interface MicroSpark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  drag: number;
  gravity: number;
  age: number;
  life: number;
  size: number;
  color: RgbColor;
}

interface SmokeCloud {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  age: number;
  life: number;
  alpha: number;
  tint: RgbColor;
}

interface SkyFlash {
  x: number;
  y: number;
  radius: number;
  age: number;
  life: number;
  alpha: number;
  color: RgbColor;
}

const STYLES: FireworkStyle[] = [
  "chrysanthemum",
  "red_gold_sparkle",
  "blue_silver_starburst",
  "multicolor_peony",
  "golden_willow",
];

const COLOR_GOLD_BRIGHT: RgbColor = { r: 255, g: 222, b: 120 };
const COLOR_GOLD_DEEP: RgbColor = { r: 255, g: 162, b: 36 };
const COLOR_WILLOW_WARM: RgbColor = { r: 255, g: 196, b: 84 };
const COLOR_WILLOW_EMBER: RgbColor = { r: 228, g: 112, b: 22 };
const COLOR_CRIMSON: RgbColor = { r: 255, g: 42, b: 74 };
const COLOR_RUBY_GLOW: RgbColor = { r: 255, g: 92, b: 56 };
const COLOR_CHAMPAGNE: RgbColor = { r: 255, g: 236, b: 168 };
const COLOR_BLUE_COBALT: RgbColor = { r: 64, g: 158, b: 255 };
const COLOR_BLUE_ELECTRIC: RgbColor = { r: 122, g: 214, b: 255 };
const COLOR_SILVER_WHITE: RgbColor = { r: 235, g: 245, b: 255 };
const COLOR_WHITE_HOT: RgbColor = { r: 255, g: 250, b: 235 };

const PEONY_PALETTE: RgbColor[] = [
  { r: 255, g: 208, b: 74 },  // Warm Imperial Gold
  { r: 255, g: 56, b: 100 },  // Ruby Rose
  { r: 196, g: 108, b: 255 }, // Royal Amethyst
  { r: 58, g: 232, b: 178 },  // Emerald Mint
  { r: 70, g: 198, b: 255 },  // Azure Cyan
];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Generates an offscreen soft radial glow sprite once per RGB color
 * so 60 FPS particle bloom uses GPU-accelerated drawImage instead of
 * allocating hundreds of CanvasGradients each frame.
 */
function createGlowSprite(color: RgbColor, size = 64): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.16, `rgba(${color.r}, ${color.g}, ${color.b}, 0.88)`);
  grad.addColorStop(0.42, `rgba(${color.r}, ${color.g}, ${color.b}, 0.28)`);
  grad.addColorStop(0.75, `rgba(${color.r}, ${color.g}, ${color.b}, 0.06)`);
  grad.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function createSmokeSprite(size = 128): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, size * 0.05, half, half, half);
  grad.addColorStop(0, "rgba(215, 210, 205, 0.55)");
  grad.addColorStop(0.45, "rgba(180, 178, 182, 0.24)");
  grad.addColorStop(0.78, "rgba(130, 132, 140, 0.07)");
  grad.addColorStop(1, "rgba(110, 112, 120, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export function FireworksOverlay({ className = "" }: FireworksOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isAudioActive, setIsAudioActive] = useState(false);
  const isMutedRef = useRef(false);
  const launchImmediateRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
    fireworksAudio.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    const unsubscribe = fireworksAudio.subscribeUnlock((unlocked) => {
      if (unlocked) {
        setIsAudioActive(true);
      }
    });

    const unlockOnGesture = () => {
      if (isMutedRef.current || fireworksAudio.isUnlocked()) return;
      void fireworksAudio.unlock().then((ok) => {
        if (ok) {
          setIsAudioActive(true);
        }
      });
    };

    // Use only valid user-activation gestures (touchend / click / mouseup / keydown)
    // Avoiding touchstart/pointerdown so mobile scrolling never gets rejected as non-gesture
    window.addEventListener("touchend", unlockOnGesture, { capture: true, passive: true });
    window.addEventListener("click", unlockOnGesture, { capture: true, passive: true });
    window.addEventListener("mouseup", unlockOnGesture, { capture: true, passive: true });
    window.addEventListener("keydown", unlockOnGesture, { capture: true, passive: true });

    return () => {
      unsubscribe();
      window.removeEventListener("touchend", unlockOnGesture, { capture: true });
      window.removeEventListener("click", unlockOnGesture, { capture: true });
      window.removeEventListener("mouseup", unlockOnGesture, { capture: true });
      window.removeEventListener("keydown", unlockOnGesture, { capture: true });
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const glowSpriteCache = new Map<string, HTMLCanvasElement>();
    const smokeSprite = createSmokeSprite(128);

    const getGlowSprite = (color: RgbColor): HTMLCanvasElement => {
      const key = `${color.r},${color.g},${color.b}`;
      let sprite = glowSpriteCache.get(key);
      if (!sprite) {
        sprite = createGlowSprite(color, 64);
        glowSpriteCache.set(key, sprite);
      }
      return sprite;
    };

    // Pre-warm frequently used sprites
    [
      COLOR_WHITE_HOT,
      COLOR_GOLD_BRIGHT,
      COLOR_GOLD_DEEP,
      COLOR_WILLOW_WARM,
      COLOR_CRIMSON,
      COLOR_CHAMPAGNE,
      COLOR_BLUE_COBALT,
      COLOR_BLUE_ELECTRIC,
      COLOR_SILVER_WHITE,
      ...PEONY_PALETTE,
    ].forEach(getGlowSprite);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isInViewport = true;
    let isTabVisible = document.visibilityState === "visible";
    let isDisposed = false;
    let rafId = 0;
    let lastTime = performance.now();

    const rockets: Rocket[] = [];
    const stars: StarParticle[] = [];
    const microSparks: MicroSpark[] = [];
    const smokeClouds: SmokeCloud[] = [];
    const skyFlashes: SkyFlash[] = [];
    const pendingVolleyTimeouts: number[] = [];

    let nextLaunchCountdown = 0.25; // Start right away after page opens
    let lastStyleIndex = -1;

    const pickStyle = (): FireworkStyle => {
      let idx = Math.floor(Math.random() * STYLES.length);
      if (idx === lastStyleIndex) {
        idx = (idx + 1 + Math.floor(Math.random() * (STYLES.length - 1))) % STYLES.length;
      }
      lastStyleIndex = idx;
      return STYLES[idx] ?? "chrysanthemum";
    };

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launchSingleRocket = (
      xRatio?: number,
      targetYRatio?: number,
      forcedStyle?: FireworkStyle,
      forcedScale?: number
    ) => {
      if (width <= 0 || height <= 0) return;
      const isCompact = width < 640;
      const startX = (xRatio ?? rand(0.1, 0.9)) * width;
      const startY = height + 10;
      const targetY = (targetYRatio ?? rand(isCompact ? 0.16 : 0.14, isCompact ? 0.44 : 0.48)) * height;

      // Slight horizontal drift so every trajectory feels organic
      const horizontalReach = clamp(
        rand(-width * 0.1, width * 0.1),
        -startX + width * 0.08,
        width * 0.92 - startX
      );
      const flightDist = startY - targetY;
      const ascentSpeed = rand(height * 0.62, height * 0.88);
      const approxDuration = flightDist / ascentSpeed;

      rockets.push({
        x: startX,
        y: startY,
        vx: horizontalReach / approxDuration,
        vy: -ascentSpeed - 85 * approxDuration * 0.5,
        targetY,
        style: forcedStyle ?? pickStyle(),
        scale: forcedScale ?? rand(0.86, 1.24),
        age: 0,
        wobblePhase: rand(0, Math.PI * 2),
        wobbleFreq: rand(7, 12),
        sparkTimer: 0,
        smokeTimer: 0,
        trail: [{ x: startX, y: startY }],
      });

      const pan = ((startX / width) * 2 - 1) * 0.75;
      fireworksAudio.playRocketLaunch(pan, approxDuration);
    };

    const scheduleLaunch = () => {
      // Occasionally launch 2-3 synchronized rockets together (~28% chance)
      if (Math.random() < 0.28) {
        const count = Math.random() < 0.55 ? 2 : 3;
        const syncStyle = Math.random() < 0.65 ? pickStyle() : undefined;
        const sharedAlt = rand(0.17, 0.38);

        for (let i = 0; i < count; i++) {
          const delayMs = i === 0 ? 0 : Math.round(rand(70, 230) * i);
          const xAnchor =
            count === 2
              ? i === 0
                ? rand(0.16, 0.38)
                : rand(0.62, 0.84)
              : i === 0
                ? rand(0.14, 0.28)
                : i === 1
                  ? rand(0.42, 0.58)
                  : rand(0.72, 0.86);

          const tid = window.setTimeout(() => {
            if (!isDisposed && isInViewport && isTabVisible) {
              launchSingleRocket(
                xAnchor,
                clamp(sharedAlt + rand(-0.04, 0.05), 0.14, 0.46),
                syncStyle ?? pickStyle(),
                rand(0.92, 1.18)
              );
            }
          }, delayMs);
          pendingVolleyTimeouts.push(tid);
        }
      } else {
        launchSingleRocket();
      }
    };

    const detonateRocket = (rocket: Rocket) => {
      const baseSpan = Math.min(width, height * 1.45);
      const isCompact = width < 640;
      const mobileScale = isCompact ? 0.72 : 1;
      const radiusFactor = clamp((baseSpan / 760) * rocket.scale * mobileScale, 0.48, 1.38);
      const cx = rocket.x;
      const cy = rocket.y;

      const burstPan = width > 0 ? ((cx / width) * 2 - 1) * 0.8 : 0;
      fireworksAudio.playFireworkBurst(burstPan, rocket.style, rocket.scale);

      const addStar = (
        vx: number,
        vy: number,
        opts: {
          drag: number;
          gravity: number;
          life: number;
          size: number;
          color: RgbColor;
          tailColor: RgbColor;
          hotCore?: boolean;
          twinkleFreq?: number;
          trailMax: number;
        }
      ) => {
        if (stars.length > 1400) return;
        stars.push({
          x: cx,
          y: cy,
          vx,
          vy,
          drag: opts.drag,
          gravity: opts.gravity,
          age: 0,
          life: opts.life,
          size: opts.size,
          color: opts.color,
          tailColor: opts.tailColor,
          hotCore: opts.hotCore ?? true,
          twinkleFreq: opts.twinkleFreq ?? 0,
          twinklePhase: rand(0, Math.PI * 2),
          trailMax: opts.trailMax,
          trail: [{ x: cx, y: cy }],
        });
      };

      // Random 3D spherical projection tilt so bursts look genuinely volumetric
      const tiltX = rand(-0.42, 0.42);
      const tiltY = rand(-0.42, 0.42);
      const cosTx = Math.cos(tiltX);
      const sinTx = Math.sin(tiltX);
      const cosTy = Math.cos(tiltY);
      const sinTy = Math.sin(tiltY);

      const project3DSphereVelocity = (speed: number) => {
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2 * Math.PI;
        const phi = Math.acos(2 * v - 1);
        let dx = Math.sin(phi) * Math.cos(theta);
        let dy = Math.sin(phi) * Math.sin(theta);
        let dz = Math.cos(phi);

        // Rotate X & Y
        const y1 = dy * cosTx - dz * sinTx;
        const z1 = dy * sinTx + dz * cosTx;
        const x2 = dx * cosTy + z1 * sinTy;
        const z2 = -dx * sinTy + z1 * cosTy;
        dx = x2;
        dy = y1;
        dz = z2;

        // Slight perspective depth boost near camera
        const depth = 1 + dz * 0.12;
        return { vx: dx * speed * depth, vy: dy * speed * depth };
      };

      let flashColor = COLOR_GOLD_BRIGHT;
      let smokeTint = { r: 235, g: 205, b: 170 };

      if (rocket.style === "chrysanthemum") {
        flashColor = COLOR_GOLD_BRIGHT;
        smokeTint = { r: 245, g: 215, b: 165 };
        const outerCount = isCompact ? 88 : 130;
        const baseSpeed = rand(215, 285) * radiusFactor;

        for (let i = 0; i < outerCount; i++) {
          const vel = project3DSphereVelocity(baseSpeed * rand(0.84, 1.08));
          addStar(vel.vx, vel.vy, {
            drag: 0.976,
            gravity: 68,
            life: rand(1.45, 2.05),
            size: rand(2.1, 3.2),
            color: COLOR_GOLD_BRIGHT,
            tailColor: COLOR_GOLD_DEEP,
            hotCore: true,
            twinkleFreq: rand(0, 6),
            trailMax: 15,
          });
        }
        // Inner chrysanthemum pistil ring
        const innerCount = Math.round(outerCount * 0.35);
        for (let i = 0; i < innerCount; i++) {
          const vel = project3DSphereVelocity(baseSpeed * rand(0.42, 0.56));
          addStar(vel.vx, vel.vy, {
            drag: 0.972,
            gravity: 62,
            life: rand(1.05, 1.45),
            size: rand(1.8, 2.6),
            color: COLOR_WHITE_HOT,
            tailColor: COLOR_GOLD_BRIGHT,
            hotCore: true,
            trailMax: 10,
          });
        }
      } else if (rocket.style === "red_gold_sparkle") {
        flashColor = COLOR_CRIMSON;
        smokeTint = { r: 235, g: 175, b: 175 };
        const redCount = isCompact ? 76 : 112;
        const baseSpeed = rand(210, 275) * radiusFactor;

        for (let i = 0; i < redCount; i++) {
          const vel = project3DSphereVelocity(baseSpeed * rand(0.86, 1.08));
          addStar(vel.vx, vel.vy, {
            drag: 0.973,
            gravity: 66,
            life: rand(1.35, 1.9),
            size: rand(2.2, 3.3),
            color: COLOR_CRIMSON,
            tailColor: COLOR_RUBY_GLOW,
            hotCore: true,
            twinkleFreq: rand(8, 16),
            trailMax: 12,
          });
        }
        // Glittering crackling champagne-gold inner core & halo
        const goldCount = Math.round(redCount * 0.65);
        for (let i = 0; i < goldCount; i++) {
          const vel = project3DSphereVelocity(baseSpeed * rand(0.38, 0.92));
          addStar(vel.vx, vel.vy, {
            drag: 0.962,
            gravity: 78,
            life: rand(1.5, 2.35),
            size: rand(1.7, 2.7),
            color: COLOR_CHAMPAGNE,
            tailColor: COLOR_GOLD_DEEP,
            hotCore: true,
            twinkleFreq: rand(18, 34), // Strong glittering strobe
            trailMax: 8,
          });
        }
      } else if (rocket.style === "blue_silver_starburst") {
        flashColor = COLOR_BLUE_ELECTRIC;
        smokeTint = { r: 195, g: 215, b: 245 };
        const rayCount = isCompact ? 72 : 108;
        const baseSpeed = rand(245, 315) * radiusFactor;

        for (let i = 0; i < rayCount; i++) {
          const isSilverTip = i % 3 === 0;
          const vel = project3DSphereVelocity(baseSpeed * rand(0.82, 1.12));
          addStar(vel.vx, vel.vy, {
            drag: 0.977,
            gravity: 58,
            life: rand(1.25, 1.8),
            size: isSilverTip ? rand(2.3, 3.4) : rand(2.0, 3.0),
            color: isSilverTip ? COLOR_SILVER_WHITE : COLOR_BLUE_COBALT,
            tailColor: isSilverTip ? COLOR_BLUE_ELECTRIC : COLOR_BLUE_COBALT,
            hotCore: true,
            twinkleFreq: isSilverTip ? rand(14, 24) : 0,
            trailMax: 16,
          });
        }
        // Bright silver-white starburst core streaks
        const coreCount = Math.round(rayCount * 0.4);
        for (let i = 0; i < coreCount; i++) {
          const vel = project3DSphereVelocity(baseSpeed * rand(0.45, 0.72));
          addStar(vel.vx, vel.vy, {
            drag: 0.97,
            gravity: 55,
            life: rand(0.95, 1.4),
            size: rand(1.9, 2.7),
            color: COLOR_SILVER_WHITE,
            tailColor: COLOR_BLUE_ELECTRIC,
            hotCore: true,
            twinkleFreq: rand(16, 26),
            trailMax: 12,
          });
        }
      } else if (rocket.style === "multicolor_peony") {
        const primaryIdx = Math.floor(Math.random() * PEONY_PALETTE.length);
        const primary = PEONY_PALETTE[primaryIdx] ?? COLOR_GOLD_BRIGHT;
        const secondary =
          PEONY_PALETTE[(primaryIdx + 2) % PEONY_PALETTE.length] ?? COLOR_CRIMSON;
        const accent =
          PEONY_PALETTE[(primaryIdx + 4) % PEONY_PALETTE.length] ?? COLOR_BLUE_ELECTRIC;
        flashColor = primary;
        smokeTint = {
          r: Math.round((primary.r + 200) * 0.5),
          g: Math.round((primary.g + 200) * 0.5),
          b: Math.round((primary.b + 200) * 0.5),
        };

        const count = isCompact ? 92 : 140;
        const baseSpeed = rand(195, 260) * radiusFactor;

        for (let i = 0; i < count; i++) {
          const ratio = i / count;
          const colorChoice =
            ratio < 0.45 ? primary : ratio < 0.78 ? secondary : accent;
          const vel = project3DSphereVelocity(baseSpeed * rand(0.76, 1.06));
          addStar(vel.vx, vel.vy, {
            drag: 0.968,
            gravity: 64,
            life: rand(1.25, 1.85),
            size: rand(2.2, 3.4),
            color: colorChoice,
            tailColor: colorChoice,
            hotCore: true,
            twinkleFreq: rand(6, 14),
            trailMax: 9,
          });
        }
      } else {
        // Massive Golden Willow with long falling spark trails
        flashColor = COLOR_GOLD_BRIGHT;
        smokeTint = { r: 245, g: 208, b: 145 };
        const count = isCompact ? 84 : 132;
        const baseSpeed = rand(230, 305) * radiusFactor * 1.12;

        for (let i = 0; i < count; i++) {
          const vel = project3DSphereVelocity(baseSpeed * rand(0.72, 1.08));
          addStar(vel.vx, vel.vy, {
            drag: 0.955, // Strong air drag creates classic weeping willow canopy
            gravity: 92, // Heavy charcoal embers droop slowly in long golden curtains
            life: rand(2.35, 3.35),
            size: rand(2.1, 3.3),
            color: COLOR_WILLOW_WARM,
            tailColor: COLOR_WILLOW_EMBER,
            hotCore: true,
            twinkleFreq: rand(10, 20),
            trailMax: 22,
          });
        }
      }

      // Secondary crisp scatter micro-sparks near explosion flash
      const microCount = isCompact ? 18 : 30;
      for (let i = 0; i < microCount; i++) {
        if (microSparks.length > 500) break;
        const angle = rand(0, Math.PI * 2);
        const spd = rand(65, 220) * radiusFactor;
        microSparks.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          drag: 0.94,
          gravity: 95,
          age: 0,
          life: rand(0.35, 0.75),
          size: rand(1.1, 1.9),
          color: flashColor,
        });
      }

      // Atmospheric explosion flash bloom
      skyFlashes.push({
        x: cx,
        y: cy,
        radius: 155 * radiusFactor,
        age: 0,
        life: 0.42,
        alpha: rocket.style === "golden_willow" ? 0.56 : 0.48,
        color: flashColor,
      });

      // Subtle atmospheric smoke puffs emerging cleanly from blast core
      const puffCount = isCompact ? 3 : 4;
      for (let i = 0; i < puffCount; i++) {
        if (smokeClouds.length > 60) break;
        const offsetAngle = rand(0, Math.PI * 2);
        const offsetDist = rand(4, 24) * radiusFactor;
        smokeClouds.push({
          x: cx + Math.cos(offsetAngle) * offsetDist,
          y: cy + Math.sin(offsetAngle) * offsetDist,
          vx: rand(-10, 14),
          vy: rand(-14, -4),
          radius: 18 * radiusFactor,
          maxRadius: rand(75, 125) * radiusFactor,
          age: 0,
          life: rand(2.8, 4.4),
          alpha: rand(0.06, 0.11),
          tint: smokeTint,
        });
      }
    };

    const updateAndRender = (now: number) => {
      if (isDisposed) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (width > 0 && height > 0) {
        // Random continuous rocket launch interval (approx 1.0s - 3.0s)
        nextLaunchCountdown -= dt;
        if (nextLaunchCountdown <= 0) {
          scheduleLaunch();
          nextLaunchCountdown = rand(1.0, 2.85);
        }

        const frameDragStep = dt * 60;

        // 1. Update Rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          if (!r) continue;
          r.age += dt;
          const sway = Math.sin(r.age * r.wobbleFreq + r.wobblePhase) * 26;
          r.x += (r.vx + sway) * dt;
          r.y += r.vy * dt;
          r.vy += 85 * dt; // Gravity subtly slows rocket near apex

          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 11) r.trail.shift();

          // Shed fiery exhaust sparks backward
          r.sparkTimer += dt;
          while (r.sparkTimer >= 0.016) {
            r.sparkTimer -= 0.016;
            if (microSparks.length < 500) {
              microSparks.push({
                x: r.x + rand(-1.5, 1.5),
                y: r.y + rand(0, 3),
                px: r.x,
                py: r.y,
                vx: r.vx * 0.15 + rand(-28, 28),
                vy: Math.abs(r.vy) * 0.16 + rand(15, 65),
                drag: 0.94,
                gravity: 110,
                age: 0,
                life: rand(0.18, 0.42),
                size: rand(1.0, 1.8),
                color: Math.random() < 0.45 ? COLOR_GOLD_BRIGHT : COLOR_GOLD_DEEP,
              });
            }
          }

          // Subtle rocket smoke exhaust wisps
          r.smokeTimer += dt;
          if (r.smokeTimer >= 0.075 && smokeClouds.length < 60) {
            r.smokeTimer = 0;
            smokeClouds.push({
              x: r.x,
              y: r.y + 4,
              vx: rand(-6, 8),
              vy: rand(4, 14),
              radius: 5,
              maxRadius: rand(18, 30),
              age: 0,
              life: rand(1.2, 2.0),
              alpha: 0.055,
              tint: { r: 210, g: 195, b: 185 },
            });
          }

          if (r.y <= r.targetY || r.vy >= -40) {
            detonateRocket(r);
            rockets.splice(i, 1);
          }
        }

        // 2. Update Explosion Stars
        for (let i = stars.length - 1; i >= 0; i--) {
          const s = stars[i];
          if (!s) continue;
          s.age += dt;
          if (s.age >= s.life) {
            stars.splice(i, 1);
            continue;
          }

          const dragFactor = Math.pow(s.drag, frameDragStep);
          s.vx *= dragFactor;
          s.vy = s.vy * dragFactor + s.gravity * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;

          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > s.trailMax) s.trail.shift();

          // Willow / chrysanthemum occasional secondary tail micro-embers
          if (s.trailMax >= 16 && s.age < s.life * 0.72 && Math.random() < 0.09 && microSparks.length < 500) {
            microSparks.push({
              x: s.x,
              y: s.y,
              px: s.x,
              py: s.y,
              vx: s.vx * 0.25 + rand(-18, 18),
              vy: s.vy * 0.25 + rand(-8, 22),
              drag: 0.93,
              gravity: 75,
              age: 0,
              life: rand(0.2, 0.45),
              size: rand(0.9, 1.5),
              color: s.tailColor,
            });
          }
        }

        // 3. Update Micro Sparks
        for (let i = microSparks.length - 1; i >= 0; i--) {
          const sp = microSparks[i];
          if (!sp) continue;
          sp.age += dt;
          if (sp.age >= sp.life) {
            microSparks.splice(i, 1);
            continue;
          }
          sp.px = sp.x;
          sp.py = sp.y;
          const dragFactor = Math.pow(sp.drag, frameDragStep);
          sp.vx *= dragFactor;
          sp.vy = sp.vy * dragFactor + sp.gravity * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
        }

        // 4. Update Smoke Clouds
        for (let i = smokeClouds.length - 1; i >= 0; i--) {
          const sm = smokeClouds[i];
          if (!sm) continue;
          sm.age += dt;
          if (sm.age >= sm.life) {
            smokeClouds.splice(i, 1);
            continue;
          }
          const progress = sm.age / sm.life;
          sm.x += sm.vx * dt;
          sm.y += sm.vy * dt;
          sm.radius += (sm.maxRadius - sm.radius) * Math.min(1, dt * 1.45);
          // Slow dissipation
          if (progress > 0.25) {
            sm.alpha *= Math.pow(0.985, frameDragStep);
          }
        }

        // 5. Update Sky Flashes
        for (let i = skyFlashes.length - 1; i >= 0; i--) {
          const fl = skyFlashes[i];
          if (!fl) continue;
          fl.age += dt;
          if (fl.age >= fl.life) {
            skyFlashes.splice(i, 1);
          }
        }

        // ================= RENDER (100% Transparent Canvas) =================
        ctx.clearRect(0, 0, width, height);

        // Pass A: Subtle atmospheric smoke clouds behind bright bursts
        ctx.globalCompositeOperation = "source-over";
        for (const sm of smokeClouds) {
          const p = sm.age / sm.life;
          const envelope = p < 0.2 ? p / 0.2 : Math.pow(1 - (p - 0.2) / 0.8, 1.3);
          const a = sm.alpha * envelope;
          if (a <= 0.004) continue;
          ctx.globalAlpha = a;
          ctx.drawImage(
            smokeSprite,
            sm.x - sm.radius,
            sm.y - sm.radius,
            sm.radius * 2,
            sm.radius * 2
          );
        }

        // Pass B: Additive light emission for sky flashes, rockets, stars & sparks
        ctx.globalCompositeOperation = "lighter";

        // Explosion atmospheric light scatter bloom
        for (const fl of skyFlashes) {
          const p = fl.age / fl.life;
          const fade = Math.pow(1 - p, 2.2);
          const curRadius = fl.radius * (0.55 + p * 0.65);
          ctx.globalAlpha = fl.alpha * fade;
          const sprite = getGlowSprite(fl.color);
          ctx.drawImage(
            sprite,
            fl.x - curRadius,
            fl.y - curRadius,
            curRadius * 2,
            curRadius * 2
          );
        }

        // Ascending Rockets (fiery tail + motion blur + bright tip)
        ctx.lineCap = "round";
        for (const r of rockets) {
          const len = r.trail.length;
          if (len > 1) {
            for (let t = 1; t < len; t++) {
              const p0 = r.trail[t - 1];
              const p1 = r.trail[t];
              if (!p0 || !p1) continue;
              const ratio = t / (len - 1);
              ctx.globalAlpha = ratio * 0.88;
              ctx.strokeStyle =
                ratio > 0.72
                  ? "rgb(255, 245, 200)"
                  : ratio > 0.35
                    ? "rgb(255, 185, 65)"
                    : "rgb(255, 98, 20)";
              ctx.lineWidth = 1.1 + ratio * 2.4;
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }
          }
          // Glowing thruster tip halo
          ctx.globalAlpha = 0.95;
          const rocketGlow = getGlowSprite(COLOR_GOLD_BRIGHT);
          ctx.drawImage(rocketGlow, r.x - 14, r.y - 14, 28, 28);
          ctx.globalAlpha = 1;
          const coreGlow = getGlowSprite(COLOR_WHITE_HOT);
          ctx.drawImage(coreGlow, r.x - 6, r.y - 6, 12, 12);
        }

        // Explosion Stars & Luminous Trails
        for (const s of stars) {
          const progress = s.age / s.life;
          // Smooth thermal fade curve
          const baseAlpha = progress < 0.12 ? 1 : Math.pow(clamp(1 - (progress - 0.12) / 0.88, 0, 1), 1.35);

          let twinkle = 1;
          if (s.twinkleFreq > 0 && progress > 0.28) {
            const strobe = 0.42 + 0.58 * Math.abs(Math.sin(s.age * s.twinkleFreq + s.twinklePhase));
            twinkle = strobe;
          }
          const alpha = baseAlpha * twinkle;
          if (alpha <= 0.015) continue;

          // Draw curved luminous tail using segmented alpha steps for natural burn-off
          const tLen = s.trail.length;
          const firstPt = s.trail[0];
          if (tLen > 1 && firstPt) {
            const midIdx = Math.floor(tLen * 0.55);
            const midPt = s.trail[midIdx] ?? firstPt;

            // Outer warm ember tail
            ctx.globalAlpha = alpha * 0.34;
            ctx.strokeStyle = `rgb(${s.tailColor.r}, ${s.tailColor.g}, ${s.tailColor.b})`;
            ctx.lineWidth = Math.max(0.8, s.size * 0.62);
            ctx.beginPath();
            ctx.moveTo(firstPt.x, firstPt.y);
            for (let t = 1; t <= midIdx; t++) {
              const pt = s.trail[t];
              if (pt) ctx.lineTo(pt.x, pt.y);
            }
            ctx.stroke();

            // Inner intense glowing streak
            ctx.globalAlpha = alpha * 0.78;
            ctx.strokeStyle = `rgb(${s.color.r}, ${s.color.g}, ${s.color.b})`;
            ctx.lineWidth = Math.max(1.0, s.size * 0.88);
            ctx.beginPath();
            ctx.moveTo(midPt.x, midPt.y);
            for (let t = midIdx + 1; t < tLen; t++) {
              const pt = s.trail[t];
              if (pt) ctx.lineTo(pt.x, pt.y);
            }
            ctx.stroke();
          }

          // Luminous star bloom sprite
          const bloomSize = s.size * (2.6 + (1 - progress) * 1.6);
          ctx.globalAlpha = alpha * 0.88;
          const colorSprite = getGlowSprite(s.color);
          ctx.drawImage(
            colorSprite,
            s.x - bloomSize,
            s.y - bloomSize,
            bloomSize * 2,
            bloomSize * 2
          );

          // White-hot thermal core while fresh
          if (s.hotCore && progress < 0.65) {
            const coreR = s.size * 1.35 * (1 - progress * 0.6);
            ctx.globalAlpha = alpha * (1 - progress * 0.45);
            const whiteSprite = getGlowSprite(COLOR_WHITE_HOT);
            ctx.drawImage(whiteSprite, s.x - coreR, s.y - coreR, coreR * 2, coreR * 2);
          }
        }

        // Micro Sparks (crisp hot needles)
        for (const sp of microSparks) {
          const p = sp.age / sp.life;
          const a = Math.pow(1 - p, 1.4);
          if (a <= 0.02) continue;
          ctx.globalAlpha = a * 0.9;
          ctx.strokeStyle = `rgb(${sp.color.r}, ${sp.color.g}, ${sp.color.b})`;
          ctx.lineWidth = sp.size;
          ctx.beginPath();
          ctx.moveTo(sp.px, sp.py);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      if (isInViewport && isTabVisible) {
        rafId = window.requestAnimationFrame(updateAndRender);
      }
    };

    const startLoop = () => {
      if (isDisposed || rafId || !isInViewport || !isTabVisible) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(updateAndRender);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resizeCanvas();

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewport = entry.isIntersecting;
        if (isInViewport && isTabVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvas);

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState === "visible";
      if (isInViewport && isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    launchImmediateRef.current = () => launchSingleRocket();

    startLoop();

    return () => {
      isDisposed = true;
      launchImmediateRef.current = null;
      stopLoop();
      pendingVolleyTimeouts.forEach((id) => window.clearTimeout(id));
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      glowSpriteCache.clear();
    };
  }, []);

  const handleToggleSound = () => {
    if (isMuted) {
      fireworksAudio.setMuted(false);
      setIsMuted(false);
      void fireworksAudio.unlock().then((ok) => {
        if (ok) {
          setIsAudioActive(true);
          launchImmediateRef.current?.();
        }
      });
    } else if (!isAudioActive) {
      fireworksAudio.setMuted(false);
      void fireworksAudio.unlock().then((ok) => {
        if (ok) {
          setIsAudioActive(true);
          launchImmediateRef.current?.();
        }
      });
    } else {
      fireworksAudio.setMuted(true);
      setIsMuted(true);
    }
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full pointer-events-none select-none ${className}`}
      />
      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={
          isMuted
            ? "Unmute fireworks sound"
            : isAudioActive
              ? "Mute fireworks sound"
              : "Tap for fireworks sound"
        }
        title={
          isMuted
            ? "Unmute fireworks sound"
            : isAudioActive
              ? "Mute fireworks sound"
              : "Tap for live fireworks sound"
        }
        className={`absolute top-[74px] sm:top-[88px] right-3 sm:right-6 z-40 h-8 sm:h-9 rounded-full bg-black/55 hover:bg-black/80 text-white/95 hover:text-[#FFE600] border border-white/25 hover:border-[#FFE600]/60 backdrop-blur-md flex items-center justify-center gap-1.5 shadow-lg transition-all cursor-pointer pointer-events-auto ${
          !isAudioActive && !isMuted ? "px-3" : "w-8 sm:w-9"
        }`}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4 text-neutral-300 shrink-0" />
        ) : (
          <>
            <Volume2 className={`w-4 h-4 shrink-0 ${isAudioActive ? "text-[#FFE600]" : "text-[#FFE600] animate-pulse"}`} />
            {!isAudioActive && (
              <span className="text-[11px] font-medium tracking-wide whitespace-nowrap">
                Sound
              </span>
            )}
          </>
        )}
      </button>
    </>
  );
}

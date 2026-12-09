import { useCallback, useEffect, useRef } from 'react';
import type { FC, PointerEvent as ReactPointerEvent } from 'react';
import { spatialAudio } from '../audio/spatialAudio';

export interface BalconyFireworksCanvasProps {
  friendWish: string;
  fireworksLaunched: number;
  launchTrigger: number;
  onLaunchFirework: () => void;
}

interface FireworkPalette {
  core: string;
  ring1: string;
  ring2: string;
  accent: string;
  trail: string;
}

interface Rocket {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  palette: FireworkPalette;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  isCross: boolean;
  life: number;
  maxLife: number;
  drag: number;
  gravity: number;
  twinkle: boolean;
  twinklePhase: number;
  trail: Array<{ x: number; y: number }>;
}

interface PixelBurstRing {
  x: number;
  y: number;
  maxRadius: number;
  color: string;
  coreColor: string;
  life: number;
  maxLife: number;
}

// Strict v3 Noir Christmas 16-bit firework palettes:
// Christmas Crimson (#d62839), Snow White (#f4f7fb), Pine/Emerald (#1ee683 / #146641), Winter Ice (#9ed9ff)
const PALETTES: FireworkPalette[] = [
  // Christmas Crimson
  {
    core: '#f4f7fb',
    ring1: '#f23f50',
    ring2: '#d62839',
    accent: '#ff8a96',
    trail: '#d62839',
  },
  // Pine & Emerald Green
  {
    core: '#f4f7fb',
    ring1: '#1ee683',
    ring2: '#146641',
    accent: '#98ffc9',
    trail: '#1ee683',
  },
  // Snow White
  {
    core: '#ffffff',
    ring1: '#f4f7fb',
    ring2: '#bfd4ec',
    accent: '#9ed9ff',
    trail: '#f4f7fb',
  },
  // Winter Ice
  {
    core: '#f4f7fb',
    ring1: '#9ed9ff',
    ring2: '#5cb8ff',
    accent: '#dceeff',
    trail: '#9ed9ff',
  },
];

const MAX_SPARKS = 540;

export const BalconyFireworksCanvas: FC<BalconyFireworksCanvasProps> = ({
  friendWish,
  fireworksLaunched,
  launchTrigger,
  onLaunchFirework,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rocketsRef = useRef<Rocket[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const burstRingsRef = useRef<PixelBurstRing[]>([]);
  const sizeRef = useRef({ width: 960, height: 640, dpr: 1 });
  const paletteCursorRef = useRef(0);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const prevTriggerRef = useRef<number>(launchTrigger);
  const timeoutsRef = useRef<Set<number>>(new Set());
  const onLaunchFireworkRef = useRef(onLaunchFirework);

  useEffect(() => {
    onLaunchFireworkRef.current = onLaunchFirework;
  }, [onLaunchFirework]);

  const scheduleSalvoTimeout = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      timeoutsRef.current.delete(id);
      fn();
    }, delayMs);
    timeoutsRef.current.add(id);
  }, []);

  const spawnRocket = useCallback(
    (targetX: number, targetY: number, forcedPaletteIdx?: number) => {
      const { width, height } = sizeRef.current;
      const clampedX = Math.max(24, Math.min(width - 24, targetX));
      const clampedY = Math.max(height * 0.08, Math.min(height * 0.72, targetY));

      const paletteIdx =
        forcedPaletteIdx !== undefined
          ? forcedPaletteIdx % PALETTES.length
          : paletteCursorRef.current++ % PALETTES.length;
      const palette = PALETTES[paletteIdx];

      const startX = Math.max(
        24,
        Math.min(width - 24, clampedX + (Math.random() - 0.5) * 64)
      );
      const startY = height * (0.88 + Math.random() * 0.07);
      const distance = Math.hypot(clampedX - startX, clampedY - startY);
      const duration = Math.max(0.32, Math.min(0.58, distance / 820));

      rocketsRef.current.push({
        x: startX,
        y: startY,
        startX,
        startY,
        targetX: clampedX,
        targetY: clampedY,
        elapsed: 0,
        duration,
        palette,
        trail: [],
      });

      spatialAudio.playSfx('firework_launch');
    },
    []
  );

  // Festive 3-rocket Crimson / Snow-White / Emerald fanfare salvo centered on a double-click spot
  const launchFanfareSalvo = useCallback(
    (centerX: number, centerY: number) => {
      const { width, height } = sizeRef.current;
      const spreadX = Math.max(46, Math.min(110, width * 0.14));
      const fanfareShots = [
        { x: centerX - spreadX, y: centerY + 12, delay: 0, palette: 0 }, // Christmas Crimson
        { x: centerX, y: Math.max(height * 0.1, centerY - 24), delay: 110, palette: 2 }, // Snow White
        { x: centerX + spreadX, y: centerY + 12, delay: 220, palette: 1 }, // Emerald Green
      ];

      for (const shot of fanfareShots) {
        if (shot.delay === 0) {
          spawnRocket(shot.x, shot.y, shot.palette);
        } else {
          scheduleSalvoTimeout(() => {
            spawnRocket(shot.x, shot.y, shot.palette);
          }, shot.delay);
        }
      }
    },
    [scheduleSalvoTimeout, spawnRocket]
  );

  // Celebratory 3-rocket salvo whenever launchTrigger increments (> 0)
  useEffect(() => {
    if (launchTrigger <= 0 || launchTrigger <= prevTriggerRef.current) {
      prevTriggerRef.current = launchTrigger;
      return;
    }
    prevTriggerRef.current = launchTrigger;
    onLaunchFireworkRef.current();

    const salvoTargets = [
      { rx: 0.27, ry: 0.26, delay: 0, palette: 0 }, // Crimson
      { rx: 0.51, ry: 0.19, delay: 220, palette: 2 }, // Snow White
      { rx: 0.74, ry: 0.27, delay: 440, palette: 1 }, // Emerald
    ];

    for (const shot of salvoTargets) {
      scheduleSalvoTimeout(() => {
        const { width, height } = sizeRef.current;
        spawnRocket(
          width * (shot.rx + (Math.random() - 0.5) * 0.05),
          height * (shot.ry + (Math.random() - 0.5) * 0.04),
          shot.palette
        );
      }, shot.delay);
    }
  }, [launchTrigger, scheduleSalvoTimeout, spawnRocket]);

  // Clear pending salvo timers on unmount
  useEffect(() => {
    const timers = timeoutsRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  // Main sharp 16-bit square pixel firework animation loop
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const width = Math.max(240, container.clientWidth);
      const height = Math.max(200, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);
      sizeRef.current = { width, height, dpr };
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    window.addEventListener('resize', resize);

    const pushSpark = (spark: Spark) => {
      if (sparksRef.current.length >= MAX_SPARKS) {
        sparksRef.current.shift();
      }
      sparksRef.current.push(spark);
    };

    const burstRocket = (rocket: Rocket) => {
      const { targetX: x, targetY: y, palette } = rocket;

      spatialAudio.playSfx('firework_burst');

      // Sharp 16-bit pixelated shockwave ring & flash cross
      burstRingsRef.current.push({
        x,
        y,
        maxRadius: 68 + Math.random() * 24,
        color: palette.ring1,
        coreColor: palette.core,
        life: 0,
        maxLife: 0.38,
      });

      // Outer primary 16-bit square pixel ring
      const outerCount = 30 + Math.floor(Math.random() * 8);
      const outerSpeedBase = 128 + Math.random() * 38;
      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const speed = outerSpeedBase * (0.86 + Math.random() * 0.28);
        pushSpark({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? palette.ring1 : palette.ring2,
          size: i % 4 === 0 ? 4 : 3,
          isCross: i % 6 === 0,
          life: 0,
          maxLife: 1.25 + Math.random() * 0.45,
          drag: 0.962,
          gravity: 88,
          twinkle: true,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }

      // Inner bright snow-white & accent pixel crown ring
      const innerCount = 16;
      const innerSpeedBase = outerSpeedBase * 0.54;
      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2 + Math.PI / innerCount;
        const speed = innerSpeedBase * (0.85 + Math.random() * 0.24);
        pushSpark({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 2 === 0 ? palette.core : palette.accent,
          size: 3,
          isCross: false,
          life: 0,
          maxLife: 0.95 + Math.random() * 0.35,
          drag: 0.958,
          gravity: 72,
          twinkle: true,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }

      // Lingering twinkling snow-white & winter-ice pixel embers
      const emberCount = 14;
      for (let i = 0; i < emberCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 28 + Math.random() * (outerSpeedBase * 0.72);
        pushSpark({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 2 === 0 ? '#f4f7fb' : palette.accent,
          size: 2,
          isCross: false,
          life: 0,
          maxLife: 1.65 + Math.random() * 0.55,
          drag: 0.945,
          gravity: 54,
          twinkle: true,
          twinklePhase: Math.random() * Math.PI * 2,
          trail: [],
        });
      }
    };

    let rafId = 0;
    let lastTime = performance.now();
    let clock = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      clock += dt;

      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      // 1. Render crisp 16-bit pixel shockwave burst rings (zero blurry circles)
      const burstRings = burstRingsRef.current;
      for (let i = burstRings.length - 1; i >= 0; i--) {
        const b = burstRings[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          burstRings.splice(i, 1);
          continue;
        }
        const t = b.life / b.maxLife;
        const r = Math.round(b.maxRadius * (1 - Math.pow(1 - t, 2.5)));
        const alpha = (1 - t) * (1 - t);
        const cx = Math.round(b.x / 2) * 2;
        const cy = Math.round(b.y / 2) * 2;

        // Sharp center pixel cross flash during initial ignition
        if (t < 0.45) {
          const crossLen = Math.round(14 * (1 - t / 0.45));
          ctx.globalAlpha = alpha * 0.9;
          ctx.fillStyle = b.coreColor;
          ctx.fillRect(cx - crossLen, cy - 1, crossLen * 2 + 2, 2);
          ctx.fillRect(cx - 1, cy - crossLen, 2, crossLen * 2 + 2);
        }

        // Pixelated 16-point burst perimeter squares
        ctx.globalAlpha = alpha * 0.65;
        ctx.fillStyle = b.color;
        const dots = 16;
        for (let k = 0; k < dots; k++) {
          const a = (k / dots) * Math.PI * 2;
          const px = Math.round((cx + Math.cos(a) * r) / 2) * 2;
          const py = Math.round((cy + Math.sin(a) * r) / 2) * 2;
          ctx.fillRect(px, py, 3, 3);
        }
      }

      // 2. Update and render rising 16-bit pixel rockets
      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.elapsed += dt;
        const progress = Math.min(1, r.elapsed / r.duration);
        const ease = 1 - Math.pow(1 - progress, 2.15);

        const prevX = r.x;
        const prevY = r.y;
        r.x = r.startX + (r.targetX - r.startX) * progress;
        r.y = r.startY + (r.targetY - r.startY) * ease;

        r.trail.push({ x: prevX, y: prevY });
        if (r.trail.length > 9) {
          r.trail.shift();
        }

        // Crisp square pixel trail in Snow White & rocket palette accent
        for (let k = 0; k < r.trail.length; k++) {
          const pt = r.trail[k];
          const trailRatio = (k + 1) / r.trail.length;
          ctx.globalAlpha = trailRatio * 0.85;
          ctx.fillStyle = k > r.trail.length - 3 ? '#f4f7fb' : r.palette.trail;
          const sz = trailRatio > 0.6 ? 3 : 2;
          ctx.fillRect(Math.round(pt.x - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
        }

        // Crisp square rocket head + sharp pixel cross glint
        const rx = Math.round(r.x);
        const ry = Math.round(r.y);
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = r.palette.ring1;
        ctx.fillRect(rx - 4, ry - 4, 8, 8);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#f4f7fb';
        ctx.fillRect(rx - 2, ry - 2, 4, 4);

        // Occasional tiny falling tail spark while ascending
        if (Math.random() < 0.42) {
          pushSpark({
            x: r.x + (Math.random() - 0.5) * 3,
            y: r.y + 3,
            vx: (Math.random() - 0.5) * 18,
            vy: 14 + Math.random() * 24,
            color: Math.random() < 0.5 ? '#f4f7fb' : r.palette.accent,
            size: 2,
            isCross: false,
            life: 0,
            maxLife: 0.3 + Math.random() * 0.2,
            drag: 0.96,
            gravity: 60,
            twinkle: false,
            twinklePhase: 0,
            trail: [],
          });
        }

        if (progress >= 1) {
          burstRocket(r);
          rockets.splice(i, 1);
        }
      }

      // 3. Update and render multi-ring square pixel sparks with gravity trails & stepped twinkle
      const sparks = sparksRef.current;
      const dragPow = dt * 60;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }

        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) {
          s.trail.shift();
        }

        const dragFactor = Math.pow(s.drag, dragPow);
        s.vx *= dragFactor;
        s.vy = s.vy * dragFactor + s.gravity * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const norm = s.life / s.maxLife;
        let alpha = Math.ceil((1 - Math.pow(norm, 1.75)) * 5) / 5;
        if (s.twinkle && norm > 0.36) {
          const blink = Math.sin(clock * 22 + s.twinklePhase) > 0.1 ? 1 : 0.34;
          alpha *= blink;
        }

        // Crisp 2px-grid-snapped square gravity pixel trail
        for (let k = 0; k < s.trail.length; k++) {
          const pt = s.trail[k];
          const tr = (k + 1) / (s.trail.length + 1);
          ctx.globalAlpha = alpha * tr * 0.48;
          ctx.fillStyle = s.color;
          const tSize = Math.max(2, s.size - 1);
          ctx.fillRect(Math.round(pt.x / 2) * 2, Math.round(pt.y / 2) * 2, tSize, tSize);
        }

        // Sharp 16-bit pixel head + optional pixel cross glint
        const px = Math.round(s.x / 2) * 2;
        const py = Math.round(s.y / 2) * 2;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = norm < 0.14 ? '#f4f7fb' : s.color;

        if (s.isCross && norm < 0.65) {
          ctx.fillRect(px, py - 2, 2, s.size + 4);
          ctx.fillRect(px - 2, py, s.size + 4, 2);
          ctx.fillStyle = '#f4f7fb';
          ctx.fillRect(px, py, 2, 2);
        } else {
          ctx.fillRect(px, py, s.size, s.size);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    pointerDownRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerCancel = () => {
    pointerDownRef.current = null;
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const down = pointerDownRef.current;
    pointerDownRef.current = null;
    if (!down) return;

    // Ignore horizontal pan drags so scrolling across Act 5 stays seamless
    const dist = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (dist > 12) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    const now = performance.now();
    const prevTap = lastTapRef.current;
    if (
      prevTap &&
      now - prevTap.time <= 340 &&
      Math.hypot(localX - prevTap.x, localY - prevTap.y) <= 44
    ) {
      // Double-click / double-tap -> festive 3-rocket crimson/emerald/white fanfare salvo
      lastTapRef.current = null;
      launchFanfareSalvo(localX, localY);
      onLaunchFirework();
      return;
    }

    lastTapRef.current = { x: localX, y: localY, time: now };
    spawnRocket(localX, localY);
    onLaunchFirework();
  };

  const showBanner = fireworksLaunched > 0 && friendWish.trim().length > 0;

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        zIndex: 10,
      }}
    >
      <style>{`
        @keyframes wishEditorialRise {
          0% {
            opacity: 0;
            transform: translateX(-50%) translateY(14px);
          }
          100% {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }
        @keyframes wishEditorialFloat {
          0%, 100% {
            transform: translateX(-50%) translateY(0);
          }
          50% {
            transform: translateX(-50%) translateY(-5px);
          }
        }
        @keyframes wishPixelCrossBlink {
          0%, 100% {
            opacity: 0.45;
            transform: scale(0.85);
          }
          50% {
            opacity: 1;
            transform: scale(1.15);
          }
        }
      `}</style>

      {/* Full sky overlay canvas — click anywhere for instant rocket, double-click for 3-rocket fanfare salvo */}
      <canvas
        ref={canvasRef}
        className="pixel-art"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={(e) => e.preventDefault()}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          cursor: 'crosshair',
        }}
      />

      {/* 100% Frameless Editorial Wish Typography floating directly in the starry night sky */}
      {showBanner && (
        <div
          aria-live="polite"
          style={{
            position: 'absolute',
            top: 'clamp(42px, 12%, 96px)',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 14,
            width: 'max-content',
            maxWidth: '94%',
            padding: 0,
            background: 'transparent',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            textAlign: 'center',
            animation:
              'wishEditorialRise 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards, wishEditorialFloat 4.8s ease-in-out 0.85s infinite',
          }}
        >
          {/* Left Christmas Crimson (#d62839) crisp pixel cross star (+) */}
          <span
            aria-hidden="true"
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: 'clamp(14px, 1.5vw, 18px)',
              fontWeight: 700,
              lineHeight: 1,
              color: '#d62839',
              textShadow: '0 2px 0 #07090d, 0 0 10px rgba(214, 40, 57, 0.7)',
              animation: 'wishPixelCrossBlink 2.2s steps(3, end) infinite',
              flexShrink: 0,
            }}
          >
            +
          </span>

          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(15px, 1.65vw, 22px)',
              fontWeight: 700,
              letterSpacing: '0.1em',
              lineHeight: 1.4,
              whiteSpace: 'nowrap',
              wordBreak: 'keep-all',
              color: '#f4f7fb',
              textShadow:
                '0 2px 0 #07090d, 0 4px 14px rgba(7, 9, 13, 0.95), 0 0 22px rgba(7, 9, 13, 0.9)',
            }}
          >
            {friendWish}
          </div>

          {/* Right Emerald Green (#1ee683) crisp pixel cross star (+) */}
          <span
            aria-hidden="true"
            style={{
              fontFamily: 'var(--font-pixel)',
              fontSize: 'clamp(14px, 1.5vw, 18px)',
              fontWeight: 700,
              lineHeight: 1,
              color: '#1ee683',
              textShadow: '0 2px 0 #07090d, 0 0 10px rgba(30, 230, 131, 0.7)',
              animation: 'wishPixelCrossBlink 2.6s steps(3, end) 0.55s infinite',
              flexShrink: 0,
            }}
          >
            +
          </span>
        </div>
      )}
    </div>
  );
};

export default BalconyFireworksCanvas;

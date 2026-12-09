import { useEffect, useRef } from 'react';
import type { FC } from 'react';

export interface AmbientParticlesProps {
  progress: number;
  emeraldOverdrive: boolean;
  fireStoked: boolean;
}

interface SnowParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  phase: number;
  alpha: number;
  colorIdx: number;
}

interface EmberParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  life: number;
  maxLife: number;
  phase: number;
  colorIdx: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  colorIdx: number;
}

interface SteamSquare {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  phase: number;
}

interface GamingPixel {
  x: number;
  y: number;
  floatVy: number;
  rainVy: number;
  vx: number;
  size: number;
  phase: number;
  twinkleSpeed: number;
  isRain: boolean;
  normalColorIdx: number;
  emeraldColorIdx: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function zoneWeight(
  p: number,
  inStart: number,
  peakStart: number,
  peakEnd: number,
  outEnd: number
): number {
  const up = inStart === peakStart ? 1 : smoothstep(inStart, peakStart, p);
  const down = peakEnd === outEnd ? 1 : 1 - smoothstep(peakEnd, outEnd, p);
  return clamp(up * down, 0, 1);
}

// Strict v3 Sharp Retro 16-Bit Noir Christmas palette (zero muddy yellow/brown)
const SNOW_COLORS = ['#f4f7fb', '#f4f7fb', '#bfd4ec'] as const;
const EMBER_COLORS = ['#f23f50', '#f23f50', '#d62839', '#f4f7fb'] as const;
const DUST_COLORS = ['#f4f7fb', '#bfd4ec'] as const;
const GAMING_COLORS = ['#f23f50', '#1ee683'] as const;
const EMERALD_COLORS = ['#1ee683', '#1ee683', '#146641', '#f4f7fb'] as const;

export const AmbientParticles: FC<AmbientParticlesProps> = ({
  progress,
  emeraldOverdrive,
  fireStoked,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const propsRef = useRef({ progress, emeraldOverdrive, fireStoked });
  useEffect(() => {
    propsRef.current = { progress, emeraldOverdrive, fireStoked };
  }, [progress, emeraldOverdrive, fireStoked]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // 1. Snowflakes pool (Act 1 Outdoors 0.08..0.32 & Act 5 Balcony 0.84..1.0)
    const snowPool: SnowParticle[] = Array.from({ length: 76 }, () => {
      const size = Math.random() < 0.52 ? 2 : Math.random() < 0.86 ? 3 : 4;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vy: 24 + size * 12 + Math.random() * 18,
        vx: -8 - Math.random() * 12,
        size,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.44 + Math.random() * 0.44,
        colorIdx: Math.floor(Math.random() * SNOW_COLORS.length),
      };
    });

    // 2. Crimson & snow-white fireplace embers pool (Act 2 Living Room 0.26..0.52)
    const spawnEmber = (randomY: boolean): EmberParticle => ({
      x: width * (0.04 + Math.random() * 0.36),
      y: randomY ? height * (0.28 + Math.random() * 0.72) : height * (0.74 + Math.random() * 0.26),
      vy: -(18 + Math.random() * 34),
      vx: 4 + Math.random() * 16,
      size: Math.random() < 0.58 ? 2 : Math.random() < 0.9 ? 3 : 4,
      life: randomY ? Math.random() * 2.6 : 0,
      maxLife: 2.4 + Math.random() * 2.6,
      phase: Math.random() * Math.PI * 2,
      colorIdx: Math.floor(Math.random() * EMBER_COLORS.length),
    });
    const emberPool: EmberParticle[] = Array.from({ length: 48 }, () => spawnEmber(true));

    // 3. Subtle sparse dust motes (Act 2 Living Room & Act 5 Attic Study)
    const dustPool: DustMote[] = Array.from({ length: 20 }, () => ({
      x: Math.random() * width,
      y: height * (0.12 + Math.random() * 0.78),
      vx: (Math.random() - 0.5) * 8,
      vy: -(2 + Math.random() * 5),
      size: Math.random() < 0.75 ? 2 : 3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.3,
      colorIdx: Math.floor(Math.random() * DUST_COLORS.length),
    }));

    // 4. Delicate rising white pixel steam squares (Act 3 Kitchen 0.50..0.68)
    const spawnSteam = (randomLife: boolean): SteamSquare => ({
      x: width * (0.18 + Math.random() * 0.64),
      y: height * (0.48 + Math.random() * 0.38),
      vy: -(14 + Math.random() * 18),
      life: randomLife ? Math.random() * 3.0 : 0,
      maxLife: 2.5 + Math.random() * 2.2,
      size: Math.random() < 0.55 ? 2 : 3,
      phase: Math.random() * Math.PI * 2,
    });
    const steamPool: SteamSquare[] = Array.from({ length: 24 }, () => spawnSteam(true));

    // 5. Act 4 Gaming Room ambient pixels & subtle Emerald Overdrive pixel fireflies (0.66..0.88)
    const gamingPool: GamingPixel[] = Array.from({ length: 52 }, (_, idx) => ({
      x: Math.random() * width,
      y: height * (0.1 + Math.random() * 0.84),
      floatVy: -(5 + Math.random() * 14),
      rainVy: -(10 + Math.random() * 16),
      vx: (Math.random() - 0.5) * 14,
      size: Math.random() < 0.56 ? 2 : Math.random() < 0.9 ? 3 : 4,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 1.8 + Math.random() * 2.6,
      isRain: idx % 3 === 0,
      normalColorIdx: idx % GAMING_COLORS.length,
      emeraldColorIdx: Math.floor(Math.random() * EMERALD_COLORS.length),
    }));

    let rafId = 0;
    let paused = false;
    let lastTime = performance.now();
    let clock = 0;
    let overdriveBlend = propsRef.current.emeraldOverdrive ? 1 : 0;
    let stokedBlend = propsRef.current.fireStoked ? 1 : 0;

    const viewportRoot = canvas.closest('main.world-viewport') ?? document.body;

    const isFullscreenModalOpen = () =>
      Boolean(viewportRoot.querySelector('.fs-stage, [aria-modal="true"]'));

    const render = (now: number) => {
      rafId = 0;
      if (paused) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      clock += dt;

      const { progress: p, emeraldOverdrive: overdrive, fireStoked: stoked } = propsRef.current;

      overdriveBlend += ((overdrive ? 1 : 0) - overdriveBlend) * Math.min(1, dt * 4.2);
      stokedBlend += ((stoked ? 1 : 0) - stokedBlend) * Math.min(1, dt * 3.5);

      ctx.clearRect(0, 0, width, height);

      // Compute smooth zone intensities aligned to all 5 v3 acts
      const outdoorsW = zoneWeight(p, 0.08, 0.12, 0.27, 0.32);
      const balconyW = zoneWeight(p, 0.84, 0.89, 1.0, 1.0);
      const snowW = Math.min(1, outdoorsW + balconyW);

      const livingW = zoneWeight(p, 0.26, 0.32, 0.47, 0.52);
      const kitchenW = zoneWeight(p, 0.50, 0.54, 0.64, 0.68);
      const gamingW = zoneWeight(p, 0.66, 0.71, 0.83, 0.88);
      const atticW = zoneWeight(p, 0.84, 0.88, 0.94, 0.98);
      const dustW = Math.max(livingW, atticW * 0.7);

      // -----------------------------------------------------------------------
      // Layer 1: Act 1 Outdoors & Act 5 Balcony Crisp Pixel Snowflakes
      // -----------------------------------------------------------------------
      if (snowW > 0.01) {
        for (let i = 0; i < snowPool.length; i++) {
          const s = snowPool[i];
          const sway = Math.sin(clock * 1.1 + s.phase) * 12;
          s.x += (s.vx + sway) * dt;
          s.y += s.vy * dt;

          if (s.y > height + 8) {
            s.y = -6;
            s.x = Math.random() * width;
          }
          if (s.x < -8) s.x += width + 16;
          if (s.x > width + 8) s.x -= width + 16;

          const twinkle =
            balconyW > 0.2 ? (Math.sin(clock * 3.2 + s.phase) > -0.15 ? 1 : 0.58) : 1;

          ctx.globalAlpha = snowW * s.alpha * twinkle * 0.84;
          ctx.fillStyle = SNOW_COLORS[s.colorIdx];
          ctx.fillRect(Math.round(s.x / 2) * 2, Math.round(s.y / 2) * 2, s.size, s.size);
        }
      }

      // -----------------------------------------------------------------------
      // Layer 2: Act 2 Living Room Lazy Warm Embers (boosted when fireStoked)
      // -----------------------------------------------------------------------
      if (livingW > 0.01) {
        const activeEmbers = Math.round(8 + stokedBlend * 38);
        const speedBoost = 0.85 + stokedBlend * 0.55;

        for (let i = 0; i < activeEmbers; i++) {
          const e = emberPool[i];
          e.life += dt * speedBoost;
          if (e.life >= e.maxLife || e.y < -12) {
            emberPool[i] = spawnEmber(false);
            continue;
          }

          const sway = Math.sin(clock * 2.0 + e.phase) * 16;
          e.x += (e.vx + sway) * dt;
          e.y += e.vy * speedBoost * dt;

          const normLife = e.life / e.maxLife;
          const fadeIn = Math.min(1, normLife * 5);
          const fadeOut = 1 - smoothstep(0.55, 1, normLife);
          const flicker = Math.sin(clock * 9 + e.phase) > -0.2 ? 1 : 0.48;

          ctx.globalAlpha =
            livingW * fadeIn * fadeOut * flicker * (0.28 + stokedBlend * 0.62);
          ctx.fillStyle = EMBER_COLORS[e.colorIdx];
          ctx.fillRect(Math.round(e.x / 2) * 2, Math.round(e.y / 2) * 2, e.size, e.size);
        }
      }

      // Subtle sparse snow-white dust motes in Act 2 Living Room & Act 5 Attic Study
      if (dustW > 0.01) {
        for (let i = 0; i < dustPool.length; i++) {
          const d = dustPool[i];
          d.x += (d.vx + Math.sin(clock * 0.65 + d.phase) * 7) * dt;
          d.y += d.vy * dt;

          if (d.y < -8) {
            d.y = height + 6;
            d.x = Math.random() * width;
          }
          if (d.x < -8) d.x += width + 16;
          if (d.x > width + 8) d.x -= width + 16;

          const pulse = Math.sin(clock * d.speed + d.phase) > 0 ? 0.92 : 0.42;
          ctx.globalAlpha = dustW * pulse * 0.28;
          ctx.fillStyle = DUST_COLORS[d.colorIdx];
          ctx.fillRect(Math.round(d.x / 2) * 2, Math.round(d.y / 2) * 2, d.size, d.size);
        }
      }

      // -----------------------------------------------------------------------
      // Layer 3: Act 3 Kitchen Delicate Rising White Pixel Steam Squares
      // -----------------------------------------------------------------------
      if (kitchenW > 0.01) {
        for (let i = 0; i < steamPool.length; i++) {
          const w = steamPool[i];
          w.life += dt;
          if (w.life >= w.maxLife) {
            steamPool[i] = spawnSteam(false);
            continue;
          }

          const progressLife = w.life / w.maxLife;
          w.y += w.vy * dt;
          w.x += Math.sin(clock * 1.4 + w.phase + progressLife * 3) * 12 * dt;

          const fadeIn = smoothstep(0, 0.25, progressLife);
          const fadeOut = 1 - smoothstep(0.55, 1, progressLife);

          ctx.globalAlpha = kitchenW * fadeIn * fadeOut * 0.24;
          ctx.fillStyle = '#f4f7fb';
          ctx.fillRect(Math.round(w.x / 2) * 2, Math.round(w.y / 2) * 2, w.size, w.size);
        }
      }

      // -----------------------------------------------------------------------
      // Layer 4: Act 4 Gaming Room Ambient Motes -> Emerald Overdrive Fireflies
      // -----------------------------------------------------------------------
      if (gamingW > 0.01) {
        const activeCount = Math.round(16 + overdriveBlend * 36);

        for (let i = 0; i < activeCount; i++) {
          const b = gamingPool[i];
          const isFirefly =
            overdriveBlend > 0.12 &&
            (overdriveBlend > 0.85 || i / activeCount < overdriveBlend);

          const targetVy = isFirefly
            ? Math.sin(clock * 1.3 + b.phase) * 14 + b.rainVy * 0.35
            : b.floatVy;

          const driftX = isFirefly
            ? b.vx * 0.7 + Math.cos(clock * 1.45 + b.phase) * 18
            : b.vx * 0.5 + Math.sin(clock * 1.1 + b.phase) * 8;

          b.x += driftX * dt;
          b.y += targetVy * dt;

          if (b.y < -14) {
            b.y = height + 8;
            b.x = Math.random() * width;
          } else if (b.y > height + 14) {
            b.y = -8;
            b.x = Math.random() * width;
          }
          if (b.x < -12) b.x += width + 24;
          if (b.x > width + 12) b.x -= width + 24;

          const wave = 0.5 + 0.5 * Math.sin(clock * b.twinkleSpeed + b.phase);
          const steppedBlink = wave > 0.65 ? 1 : wave > 0.25 ? 0.55 : 0.18;
          const px = Math.round(b.x / 2) * 2;
          const py = Math.round(b.y / 2) * 2;

          if (isFirefly) {
            const alpha = gamingW * steppedBlink * (0.28 + overdriveBlend * 0.54);
            // Subtle stepped emerald halo pixel behind bright fireflies
            if (b.isRain && wave > 0.65) {
              ctx.globalAlpha = alpha * 0.38;
              ctx.fillStyle = '#146641';
              ctx.fillRect(px - 2, py - 2, b.size + 4, b.size + 4);
            }
            ctx.globalAlpha = alpha;
            ctx.fillStyle = wave > 0.86 ? '#f4f7fb' : EMERALD_COLORS[b.emeraldColorIdx];
            ctx.fillRect(px, py, b.size, b.size);
          } else {
            ctx.globalAlpha = gamingW * steppedBlink * 0.32;
            ctx.fillStyle = GAMING_COLORS[b.normalColorIdx];
            ctx.fillRect(px, py, b.size, b.size);
          }
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    const syncPauseState = () => {
      const shouldPause = document.hidden || isFullscreenModalOpen();
      if (shouldPause === paused) return;
      paused = shouldPause;
      if (paused) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        ctx.clearRect(0, 0, width, height);
      } else {
        lastTime = performance.now();
        if (!rafId) {
          rafId = window.requestAnimationFrame(render);
        }
      }
    };

    const modalObserver = new MutationObserver(syncPauseState);
    modalObserver.observe(viewportRoot, { childList: true });
    document.addEventListener('visibilitychange', syncPauseState);

    paused = document.hidden || isFullscreenModalOpen();
    if (!paused) {
      rafId = window.requestAnimationFrame(render);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      modalObserver.disconnect();
      document.removeEventListener('visibilitychange', syncPauseState);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pixel-art"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 22,
        display: 'block',
      }}
    />
  );
};

export default AmbientParticles;

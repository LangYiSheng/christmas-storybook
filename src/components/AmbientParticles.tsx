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
const EMBER_COLORS = ['#f23f50', '#f23f50', '#d62839', '#fff5f5'] as const;
const DUST_COLORS = ['#f4f7fb', '#bfd4ec'] as const;
const GAMING_COLORS = ['#ff4655', '#1ee683'] as const;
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

    // 1. Snowflakes pool (Outdoors 0.08..0.30 & Balcony 0.82..1.0)
    const snowPool: SnowParticle[] = Array.from({ length: 82 }, () => {
      const size = Math.random() < 0.5 ? 2 : Math.random() < 0.84 ? 3 : 4;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vy: 28 + size * 13 + Math.random() * 20,
        vx: -10 - Math.random() * 14,
        size,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.48 + Math.random() * 0.46,
        colorIdx: Math.floor(Math.random() * SNOW_COLORS.length),
      };
    });

    // 2. Crimson & white-hot fireplace embers pool (Living Room 0.26..0.52, left hearth)
    const spawnEmber = (randomY: boolean): EmberParticle => ({
      x: width * (0.02 + Math.random() * 0.34),
      y: randomY ? height * (0.28 + Math.random() * 0.72) : height * (0.72 + Math.random() * 0.28),
      vy: -(28 + Math.random() * 48),
      vx: 6 + Math.random() * 22,
      size: Math.random() < 0.55 ? 2 : Math.random() < 0.88 ? 3 : 4,
      life: randomY ? Math.random() * 2.4 : 0,
      maxLife: 2.0 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      colorIdx: Math.floor(Math.random() * EMBER_COLORS.length),
    });
    const emberPool: EmberParticle[] = Array.from({ length: 56 }, () => spawnEmber(true));

    // 3. Subtle sparse snow dust motes (Living Room 0.26..0.52)
    const dustPool: DustMote[] = Array.from({ length: 22 }, () => ({
      x: Math.random() * width,
      y: height * (0.1 + Math.random() * 0.82),
      vx: (Math.random() - 0.5) * 9,
      vy: -(2.5 + Math.random() * 6),
      size: Math.random() < 0.72 ? 2 : 3,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.4,
      colorIdx: Math.floor(Math.random() * DUST_COLORS.length),
    }));

    // 4. Delicate rising white pixel steam squares (Kitchen 0.50..0.68)
    const spawnSteam = (randomLife: boolean): SteamSquare => ({
      x: width * (0.18 + Math.random() * 0.64),
      y: height * (0.48 + Math.random() * 0.38),
      vy: -(16 + Math.random() * 22),
      life: randomLife ? Math.random() * 3.0 : 0,
      maxLife: 2.4 + Math.random() * 2.2,
      size: Math.random() < 0.45 ? 2 : Math.random() < 0.82 ? 3 : 4,
      phase: Math.random() * Math.PI * 2,
    });
    const steamPool: SteamSquare[] = Array.from({ length: 34 }, () => spawnSteam(true));

    // 5. Gaming Room crimson/emerald square pixels & Emerald Overdrive rain/sparkles (0.66..0.85)
    const gamingPool: GamingPixel[] = Array.from({ length: 68 }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      floatVy: -(8 + Math.random() * 20),
      rainVy: 76 + Math.random() * 88,
      vx: (Math.random() - 0.5) * 12,
      size: Math.random() < 0.48 ? 2 : Math.random() < 0.84 ? 3 : 4,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: 2.0 + Math.random() * 3.2,
      isRain: idx % 2 === 0,
      normalColorIdx: idx % GAMING_COLORS.length,
      emeraldColorIdx: Math.floor(Math.random() * EMERALD_COLORS.length),
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let clock = 0;
    let overdriveBlend = propsRef.current.emeraldOverdrive ? 1 : 0;
    let stokedBlend = propsRef.current.fireStoked ? 1 : 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      clock += dt;

      const { progress: p, emeraldOverdrive: overdrive, fireStoked: stoked } = propsRef.current;

      overdriveBlend += ((overdrive ? 1 : 0) - overdriveBlend) * Math.min(1, dt * 4.5);
      stokedBlend += ((stoked ? 1 : 0) - stokedBlend) * Math.min(1, dt * 3.5);

      ctx.clearRect(0, 0, width, height);

      // Compute smooth zone intensities aligned to v3 act spans
      const outdoorsW = zoneWeight(p, 0.08, 0.12, 0.26, 0.30);
      const balconyW = zoneWeight(p, 0.82, 0.87, 1.0, 1.0);
      const snowW = Math.min(1, outdoorsW + balconyW);

      const livingW = zoneWeight(p, 0.26, 0.31, 0.47, 0.52);
      const kitchenW = zoneWeight(p, 0.50, 0.54, 0.64, 0.68);
      const gamingW = zoneWeight(p, 0.66, 0.70, 0.81, 0.85);

      // -----------------------------------------------------------------------
      // Layer 1: Outdoors (0.08..0.30) & Balcony (0.82..1.0) Pixel Snowflakes
      // -----------------------------------------------------------------------
      if (snowW > 0.01) {
        for (let i = 0; i < snowPool.length; i++) {
          const s = snowPool[i];
          const sway = Math.sin(clock * 1.15 + s.phase) * 14;
          s.x += (s.vx + sway) * dt;
          s.y += s.vy * dt;

          if (s.y > height + 8) {
            s.y = -6;
            s.x = Math.random() * width;
          }
          if (s.x < -8) s.x += width + 16;
          if (s.x > width + 8) s.x -= width + 16;

          const twinkle =
            balconyW > 0.2 ? 0.74 + Math.sin(clock * 3.4 + s.phase) * 0.26 : 1;

          ctx.globalAlpha = snowW * s.alpha * twinkle * 0.88;
          ctx.fillStyle = SNOW_COLORS[s.colorIdx];
          ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
        }
      }

      // -----------------------------------------------------------------------
      // Layer 2: Living Room (0.26..0.52) Crimson & White-Hot Fireplace Embers
      // -----------------------------------------------------------------------
      if (livingW > 0.01) {
        const activeEmbers = Math.round(20 + stokedBlend * 36);
        const speedBoost = 1 + stokedBlend * 0.6;

        for (let i = 0; i < activeEmbers; i++) {
          const e = emberPool[i];
          e.life += dt * speedBoost;
          if (e.life >= e.maxLife || e.y < -12) {
            emberPool[i] = spawnEmber(false);
            continue;
          }

          const sway = Math.sin(clock * 2.5 + e.phase) * 18;
          e.x += (e.vx + sway) * dt;
          e.y += e.vy * speedBoost * dt;

          const normLife = e.life / e.maxLife;
          const fadeIn = Math.min(1, normLife * 5);
          const fadeOut = 1 - smoothstep(0.55, 1, normLife);
          const flicker = 0.7 + Math.sin(clock * 10 + e.phase) * 0.3;

          ctx.globalAlpha = livingW * fadeIn * fadeOut * flicker * (0.78 + stokedBlend * 0.22);
          ctx.fillStyle = EMBER_COLORS[e.colorIdx];
          ctx.fillRect(Math.round(e.x), Math.round(e.y), e.size, e.size);
        }

        // Subtle sparse snow dust motes in the living room
        for (let i = 0; i < dustPool.length; i++) {
          const d = dustPool[i];
          d.x += (d.vx + Math.sin(clock * 0.7 + d.phase) * 7) * dt;
          d.y += d.vy * dt;

          if (d.y < -8) {
            d.y = height + 6;
            d.x = Math.random() * width;
          }
          if (d.x < -8) d.x += width + 16;
          if (d.x > width + 8) d.x -= width + 16;

          const pulse = 0.3 + (0.5 + 0.5 * Math.sin(clock * d.speed + d.phase)) * 0.7;
          ctx.globalAlpha = livingW * pulse * 0.34;
          ctx.fillStyle = DUST_COLORS[d.colorIdx];
          ctx.fillRect(Math.round(d.x), Math.round(d.y), d.size, d.size);
        }
      }

      // -----------------------------------------------------------------------
      // Layer 3: Kitchen (0.50..0.68) Delicate Rising White Pixel Steam Squares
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
          w.x += Math.sin(clock * 1.5 + w.phase + progressLife * 3) * 14 * dt;

          const fadeIn = smoothstep(0, 0.25, progressLife);
          const fadeOut = 1 - smoothstep(0.55, 1, progressLife);

          ctx.globalAlpha = kitchenW * fadeIn * fadeOut * 0.34;
          ctx.fillStyle = '#f4f7fb';
          ctx.fillRect(Math.round(w.x), Math.round(w.y), w.size, w.size);
        }
      }

      // -----------------------------------------------------------------------
      // Layer 4: Gaming Room (0.66..0.85) Crimson & Emerald Pixels -> Overdrive
      // -----------------------------------------------------------------------
      if (gamingW > 0.01) {
        const activeCount = Math.round(26 + overdriveBlend * 42);

        for (let i = 0; i < activeCount; i++) {
          const b = gamingPool[i];
          const isEmerald =
            overdriveBlend > 0.2 && (overdriveBlend > 0.85 || i / activeCount < overdriveBlend);

          const targetVy = b.isRain
            ? b.floatVy * (1 - overdriveBlend) + b.rainVy * overdriveBlend
            : b.floatVy * (1 + overdriveBlend * 1.1);

          const driftX = b.isRain
            ? b.vx * (1 - overdriveBlend)
            : b.vx + Math.sin(clock * 1.6 + b.phase) * (10 + overdriveBlend * 14);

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
          const twinkle = 0.35 + 0.65 * wave;
          const px = Math.round(b.x);
          const py = Math.round(b.y);

          const alpha = gamingW * twinkle * (0.44 + overdriveBlend * 0.48);

          if (isEmerald && b.isRain && overdriveBlend > 0.35) {
            // Crisp stepped emerald pixel rain droplet + discrete 2px tail pixels
            ctx.globalAlpha = alpha * 0.28 * overdriveBlend;
            ctx.fillStyle = '#146641';
            ctx.fillRect(px, py - 10, 2, 2);

            ctx.globalAlpha = alpha * 0.52 * overdriveBlend;
            ctx.fillStyle = '#1ee683';
            ctx.fillRect(px, py - 5, 2, 2);

            ctx.globalAlpha = alpha;
            ctx.fillStyle = wave > 0.82 ? '#f4f7fb' : '#1ee683';
            ctx.fillRect(px, py, b.size, b.size);
          } else if (isEmerald) {
            // Vibrant emerald overdrive square pixel sparkles
            ctx.globalAlpha = alpha;
            ctx.fillStyle = wave > 0.86 ? '#f4f7fb' : EMERALD_COLORS[b.emeraldColorIdx];
            ctx.fillRect(px, py, b.size, b.size);
          } else {
            // Subtle floating crimson (#ff4655) & emerald (#1ee683) square pixels
            ctx.globalAlpha = alpha;
            ctx.fillStyle = GAMING_COLORS[b.normalColorIdx];
            ctx.fillRect(px, py, b.size, b.size);
          }
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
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

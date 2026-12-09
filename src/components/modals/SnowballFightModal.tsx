import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC, PointerEvent as ReactPointerEvent } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface SnowballFightModalProps {
  highScore: number;
  onFinish: (score: number, unlocked: boolean) => void;
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

type GamePhase = 'ready' | 'playing' | 'finished';
type TargetKind = 'gingerbread' | 'gift' | 'bell' | 'coal';

interface TargetEntity {
  id: number;
  kind: TargetKind;
  lane: 0 | 1 | 2 | 3;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  age: number;
  lifetime: number;
  phase: number;
  scale: number;
  points: number;
  radius: number;
  variant: number;
}

interface SnowballEntity {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  arcHeight: number;
  touchForgiveness: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

interface SplatFrame {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
}

interface ShockRing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  primaryColor: string;
  secondaryColor: string;
}

interface ScorePopup {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

interface AmbientFlake {
  x: number;
  y: number;
  speedY: number;
  drift: number;
  size: number;
  alpha: number;
  phase: number;
}

interface StarSpec {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  ice: boolean;
}

interface PineSpec {
  x: number;
  h: number;
  bright: boolean;
}

interface LaneMetrics {
  baseY: number;
  ridgeY: number;
  scale: number;
}

interface StageLayout {
  horizonY: number;
  unitScale: number;
  lanes: Record<1 | 2 | 3, LaneMetrics>;
}

interface RoundSummary {
  score: number;
  hits: number;
  shots: number;
  maxCombo: number;
  isNewRecord: boolean;
  unlocked: boolean;
}

const DEFAULT_W = 680;
const DEFAULT_H = 360;
const GAME_DURATION = 30;
const FRENZY_THRESHOLD = 8;
const HIT_STOP_DURATION = 0.024;
const UNLOCK_SCORE = 80;
const FLIGHT_DURATION = 0.22;
const THROW_COOLDOWN = 0.095;

function computeStageLayout(w: number, h: number): StageLayout {
  const unitScale = Math.max(0.76, Math.min(1.22, Math.min(h / 370, w / 560)));
  const horizonY = Math.round(h * 0.5);
  return {
    horizonY,
    unitScale,
    lanes: {
      1: {
        baseY: Math.round(h * 0.495),
        ridgeY: Math.round(h * 0.525),
        scale: 0.84 * unitScale,
      },
      2: {
        baseY: Math.round(h * 0.645),
        ridgeY: Math.round(h * 0.675),
        scale: 0.98 * unitScale,
      },
      3: {
        baseY: Math.round(h * 0.795),
        ridgeY: Math.round(h * 0.828),
        scale: 1.12 * unitScale,
      },
    },
  };
}

function createStars(w: number, h: number): StarSpec[] {
  const count = Math.max(42, Math.round((w * h) / 4800));
  const skyMaxY = Math.max(60, Math.round(h * 0.44));
  const stars: StarSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    const seed = (i + 1) * 9301 + 49297;
    const x = ((seed * 37) % Math.max(20, w - 16)) + 8;
    const y = ((seed * 19) % Math.max(20, skyMaxY - 12)) + 6;
    stars.push({
      x,
      y,
      size: i % 6 === 0 ? 3 : 2,
      phase: (i * 1.37) % (Math.PI * 2),
      speed: 1.4 + (i % 4) * 0.55,
      ice: i % 3 === 0,
    });
  }
  return stars;
}

function createPines(w: number, h: number): PineSpec[] {
  const count = Math.max(10, Math.round(w / 54));
  const pines: PineSpec[] = [];
  const baseH = Math.max(44, Math.round(h * 0.19));
  for (let i = 0; i < count; i += 1) {
    const frac = (i + 0.5) / count;
    const jitter = (((i * 73 + 19) % 17) - 8) * 2;
    const x = Math.round(frac * w + jitter);
    const sizeVar = 0.72 + ((i * 29 + 7) % 11) * 0.055;
    pines.push({
      x,
      h: Math.round(baseH * sizeVar),
      bright: i % 2 === 0,
    });
  }
  return pines;
}

function createAmbientFlakes(w: number, h: number): AmbientFlake[] {
  const count = Math.max(44, Math.round((w * h) / 4600));
  const flakes: AmbientFlake[] = [];
  for (let i = 0; i < count; i += 1) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      speedY: 18 + Math.random() * 32,
      drift: 8 + Math.random() * 14,
      size: i % 4 === 0 ? 3 : 2,
      alpha: 0.42 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return flakes;
}

function getComboMultiplier(combo: number): number {
  if (combo >= 5) return 3;
  if (combo >= 3) return 2;
  return 1;
}

function getTargetPopFactor(target: TargetEntity): number {
  if (target.lane === 0) return 1;
  const popIn = 0.24;
  const popOut = 0.22;
  if (target.age < popIn) {
    const t = target.age / popIn;
    return 1 - (1 - t) * (1 - t);
  }
  const remaining = target.lifetime - target.age;
  if (remaining < popOut) {
    const t = Math.max(0, remaining / popOut);
    return t * t;
  }
  return 1;
}

function drawPixelRect(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  px: number,
  py: number,
  pw: number,
  ph: number,
  u: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(
    Math.round(ox + px * u),
    Math.round(oy + py * u),
    Math.max(1, Math.round(pw * u)),
    Math.max(1, Math.round(ph * u))
  );
}

function drawNoirSnowPine(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  h: number,
  bright: boolean
) {
  const tiers = 4;
  const snowMain = bright ? '#f4f7fb' : '#eef5fc';
  const snowShade = '#b8cde4';
  const pineDark = bright ? '#146641' : '#0f3d28';
  const pineDeep = '#0a2318';

  for (let t = 0; t < tiers; t += 1) {
    const tierTop = baseY - h + t * (h * 0.22);
    const tierH = h * 0.34;
    const halfW = (t + 1) * (h * 0.145);
    const steps = 4;
    for (let s = 0; s < steps; s += 1) {
      const frac = (s + 1) / steps;
      const rowW = Math.max(4, Math.round((halfW * 2 * frac) / 2) * 2);
      const rowY = Math.round(tierTop + (s / steps) * tierH);
      const rowH = Math.max(2, Math.ceil(tierH / steps) + 1);
      const leftX = Math.round(cx - rowW / 2);

      // Crisp midnight silhouette rim
      ctx.fillStyle = '#07090d';
      ctx.fillRect(leftX - 1, rowY - 1, rowW + 2, rowH + 1);

      if (s === 0) {
        ctx.fillStyle = snowMain;
        ctx.fillRect(leftX, rowY, rowW, rowH);
      } else if (s === 1) {
        ctx.fillStyle = snowShade;
        ctx.fillRect(leftX, rowY, rowW, Math.max(1, Math.floor(rowH * 0.55)));
        ctx.fillStyle = pineDark;
        ctx.fillRect(leftX, rowY + Math.floor(rowH * 0.55), rowW, Math.ceil(rowH * 0.45));
      } else {
        ctx.fillStyle = s === 2 ? pineDark : pineDeep;
        ctx.fillRect(leftX, rowY, rowW, rowH);
        // Crisp snow edge pixels on both tips
        ctx.fillStyle = snowMain;
        ctx.fillRect(leftX, rowY, 2, Math.min(2, rowH));
        ctx.fillRect(leftX + rowW - 2, rowY, 2, Math.min(2, rowH));
      }
    }
  }
}

function drawSnowbank(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ridgeY: number,
  rimColor: string,
  bodyColor: string,
  iceShadowColor: string,
  phaseOffset: number
) {
  const step = 8;
  for (let x = 0; x < w; x += step) {
    const wave = Math.round(
      Math.sin(x * 0.013 + phaseOffset) * 6 + Math.cos(x * 0.027 + phaseOffset * 1.4) * 3
    );
    const y = ridgeY + wave;
    // Crisp 1px midnight separation line
    ctx.fillStyle = '#07090d';
    ctx.fillRect(x, y - 1, step, 1);
    // Snow crest
    ctx.fillStyle = rimColor;
    ctx.fillRect(x, y, step, 5);
    // Main snowbank body
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x, y + 5, step, Math.max(0, h - (y + 5)));
    // Ice-blue shadow band
    ctx.fillStyle = iceShadowColor;
    ctx.fillRect(x, y + 16, step, 5);
  }
}

function drawTargetSprite(ctx: CanvasRenderingContext2D, target: TargetEntity, timeSec: number) {
  const pop = getTargetPopFactor(target);
  const drawY = target.lane === 0 ? target.y : target.baseY + (1 - pop) * (44 * target.scale);
  const wobble = Math.sin(timeSec * 8 + target.phase) * (target.kind === 'bell' ? 0.13 : 0.055);

  ctx.save();
  ctx.translate(Math.round(target.x), Math.round(drawY));
  ctx.rotate(wobble);

  if (target.kind === 'gingerbread') {
    // Crimson Gingerbread (+15) — Strict Noir Christmas palette (Crimson + Snow White + Emerald + Midnight)
    const u = 2.4 * target.scale;
    // Frost-slate target post (zero brown wood!)
    drawPixelRect(ctx, 0, 0, -1.5, 7, 3, 8, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -0.5, 7, 1, 7, u, '#b8cde4');
    // Outer midnight outline
    drawPixelRect(ctx, 0, 0, -4, -9, 8, 7, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -5, -2, 10, 8, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -7, -2, 14, 3, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -4, 5, 3, 4, u, '#07090d');
    drawPixelRect(ctx, 0, 0, 1, 5, 3, 4, u, '#07090d');
    // Crimson body
    drawPixelRect(ctx, 0, 0, -3, -8, 6, 6, u, '#d62839');
    drawPixelRect(ctx, 0, 0, -4, -1, 8, 6, u, '#d62839');
    drawPixelRect(ctx, 0, 0, -6, -1, 12, 2, u, '#d62839');
    drawPixelRect(ctx, 0, 0, -3, 5, 2, 3, u, '#d62839');
    drawPixelRect(ctx, 0, 0, 1, 5, 2, 3, u, '#d62839');
    // Crimson highlight & deep shade
    drawPixelRect(ctx, 0, 0, -2, -8, 4, 1, u, '#f23f50');
    drawPixelRect(ctx, 0, 0, -4, 4, 8, 1, u, '#7a121e');
    // Snow-white icing cuffs on wrists & ankles
    drawPixelRect(ctx, 0, 0, -6, -1, 1, 2, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, 5, -1, 1, 2, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, -3, 7, 2, 1, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, 1, 7, 2, 1, u, '#f4f7fb');
    // Eyes & icing smile
    drawPixelRect(ctx, 0, 0, -2, -6, 1, 1, u, '#07090d');
    drawPixelRect(ctx, 0, 0, 1, -6, 1, 1, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -1, -4, 2, 1, u, '#f4f7fb');
    // Emerald bowtie & snow-white buttons
    drawPixelRect(ctx, 0, 0, -2, -1, 4, 1, u, '#1ee683');
    drawPixelRect(ctx, 0, 0, -0.5, 1, 1, 1, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, -0.5, 3, 1, 1, u, '#1ee683');
  } else if (target.kind === 'gift') {
    // Crimson / Snow White Flying Gift (+25)
    const u = 2.55 * target.scale;
    const flap = Math.round(Math.sin(timeSec * 14 + target.phase) * 2);
    const isCrimsonBox = target.variant === 0;
    const boxMain = isCrimsonBox ? '#d62839' : '#f4f7fb';
    const boxLight = isCrimsonBox ? '#f23f50' : '#ffffff';
    const boxDark = isCrimsonBox ? '#7a121e' : '#b8cde4';
    const ribbon = isCrimsonBox ? '#f4f7fb' : '#d62839';
    const bowCenter = isCrimsonBox ? '#1ee683' : '#f23f50';

    // Crisp pixel snow wings with dark outline
    drawPixelRect(ctx, 0, 0, -11, -5 + flap * 0.5, 6, 5, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -10, -4 + flap * 0.5, 4, 3, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, -10, -2 + flap * 0.5, 4, 1, u, '#b8cde4');

    drawPixelRect(ctx, 0, 0, 5, -5 + flap * 0.5, 6, 5, u, '#07090d');
    drawPixelRect(ctx, 0, 0, 6, -4 + flap * 0.5, 4, 3, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, 6, -2 + flap * 0.5, 4, 1, u, '#b8cde4');

    // Box outline & body
    drawPixelRect(ctx, 0, 0, -6, -5, 12, 11, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -5, -4, 10, 9, u, boxMain);
    drawPixelRect(ctx, 0, 0, -5, -4, 10, 2, u, boxLight);
    drawPixelRect(ctx, 0, 0, -5, 3, 10, 2, u, boxDark);

    // Cross ribbon & crisp pixel bow
    drawPixelRect(ctx, 0, 0, -1, -4, 2, 9, u, ribbon);
    drawPixelRect(ctx, 0, 0, -5, -1, 10, 2, u, ribbon);
    drawPixelRect(ctx, 0, 0, -5, -8, 10, 3, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -4, -7, 3, 2, u, ribbon);
    drawPixelRect(ctx, 0, 0, 1, -7, 3, 2, u, ribbon);
    drawPixelRect(ctx, 0, 0, -1, -7, 2, 2, u, bowCenter);
  } else if (target.kind === 'bell') {
    // Emerald / Snow White Bonus Bell (+40)
    const u = 2.45 * target.scale;
    const pulse = 0.14 + 0.1 * Math.sin(timeSec * 12 + target.phase);
    ctx.fillStyle = `rgba(30, 230, 131, ${pulse.toFixed(2)})`;
    const glowR = Math.round(10 * u);
    ctx.fillRect(-glowR, -glowR, glowR * 2, glowR * 2);

    // Orbiting crisp square emerald & snow sparkles
    const sp = Math.round(Math.sin(timeSec * 11 + target.phase) * 3);
    drawPixelRect(ctx, 0, 0, -9, -5 + sp * 0.4, 2, 2, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, 8, -3 - sp * 0.4, 2, 2, u, '#1ee683');

    // Crisp midnight outline
    drawPixelRect(ctx, 0, 0, -4, -6, 8, 4, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -5, -2, 10, 5, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -7, 2, 14, 4, u, '#07090d');
    // Emerald & pine body
    drawPixelRect(ctx, 0, 0, -3, -5, 6, 4, u, '#146641');
    drawPixelRect(ctx, 0, 0, -4, -1, 8, 4, u, '#1ee683');
    drawPixelRect(ctx, 0, 0, -6, 3, 12, 2, u, '#146641');
    drawPixelRect(ctx, 0, 0, -5, 3, 10, 1, u, '#1ee683');
    // Snow-white specular glint
    drawPixelRect(ctx, 0, 0, -2, -4, 2, 6, u, '#f4f7fb');
    // Swinging snow-white clapper
    const clapperX = Math.round(Math.sin(timeSec * 16 + target.phase));
    drawPixelRect(ctx, 0, 0, -1.5 + clapperX, 5, 3, 3, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -1 + clapperX, 5.5, 2, 2, u, '#f4f7fb');
    // Crimson festive bow on crown
    drawPixelRect(ctx, 0, 0, -5, -9, 10, 3, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -4, -8, 3, 2, u, '#d62839');
    drawPixelRect(ctx, 0, 0, 1, -8, 3, 2, u, '#d62839');
    drawPixelRect(ctx, 0, 0, -1, -8, 2, 2, u, '#f4f7fb');
  } else {
    // Dark Charcoal Grumpy Coal (-10) — Charcoal + Crimson + White only (zero yellow/orange!)
    const u = 2.45 * target.scale;
    const pulse = 0.16 + 0.12 * Math.sin(timeSec * 10 + target.phase);
    ctx.fillStyle = `rgba(214, 40, 57, ${pulse.toFixed(2)})`;
    const glowR = Math.round(8.5 * u);
    ctx.fillRect(-glowR, -glowR, glowR * 2, glowR * 2);

    // Jagged charcoal lump
    drawPixelRect(ctx, 0, 0, -5, -6, 10, 11, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -7, -3, 14, 7, u, '#07090d');
    drawPixelRect(ctx, 0, 0, -4, -5, 8, 9, u, '#1c222e');
    drawPixelRect(ctx, 0, 0, -6, -2, 12, 5, u, '#1c222e');
    drawPixelRect(ctx, 0, 0, -3, -4, 4, 2, u, '#343e52');
    // Crimson ember cracks
    drawPixelRect(ctx, 0, 0, -5, 2, 2, 2, u, '#d62839');
    drawPixelRect(ctx, 0, 0, 3, 1, 2, 2, u, '#f23f50');
    drawPixelRect(ctx, 0, 0, -1, 3, 3, 1, u, '#d62839');
    // Angry white brows & crimson glaring eyes
    drawPixelRect(ctx, 0, 0, -4, -3, 3, 1, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, 1, -3, 3, 1, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, -3, -2, 2, 2, u, '#d62839');
    drawPixelRect(ctx, 0, 0, 1, -2, 2, 2, u, '#d62839');
    drawPixelRect(ctx, 0, 0, -2, -2, 1, 1, u, '#f4f7fb');
    drawPixelRect(ctx, 0, 0, 2, -2, 1, 1, u, '#f4f7fb');
    // Grumpy frown
    drawPixelRect(ctx, 0, 0, -2, 1, 4, 1, u, '#07090d');

    // Crisp pixel "-10" danger label above coal
    ctx.font = '700 10px Silkscreen, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#07090d';
    ctx.fillText('-10', 1, Math.round(-8.5 * u) + 1);
    ctx.fillStyle = '#f23f50';
    ctx.fillText('-10', 0, Math.round(-8.5 * u));
  }

  ctx.restore();
}

/* Crisp inline 16-bit Noir Christmas legend icons for the start overlay */
const LegendIconGingerbread: FC = () => (
  <svg width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixel-art" aria-hidden="true">
    <rect x="5" y="1" width="6" height="5" fill="#d62839" />
    <rect x="6" y="1" width="4" height="1" fill="#f23f50" />
    <rect x="2" y="6" width="12" height="3" fill="#d62839" />
    <rect x="4" y="6" width="8" height="6" fill="#d62839" />
    <rect x="4" y="12" width="3" height="3" fill="#d62839" />
    <rect x="9" y="12" width="3" height="3" fill="#d62839" />
    <rect x="2" y="6" width="1" height="3" fill="#f4f7fb" />
    <rect x="13" y="6" width="1" height="3" fill="#f4f7fb" />
    <rect x="6" y="3" width="1" height="1" fill="#07090d" />
    <rect x="9" y="3" width="1" height="1" fill="#07090d" />
    <rect x="7" y="4" width="2" height="1" fill="#f4f7fb" />
    <rect x="6" y="7" width="4" height="1" fill="#1ee683" />
    <rect x="7" y="9" width="2" height="1" fill="#f4f7fb" />
  </svg>
);

const LegendIconGift: FC = () => (
  <svg width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixel-art" aria-hidden="true">
    <rect x="1" y="6" width="2" height="3" fill="#eef5fc" />
    <rect x="13" y="6" width="2" height="3" fill="#eef5fc" />
    <rect x="3" y="5" width="10" height="9" fill="#d62839" />
    <rect x="3" y="5" width="10" height="2" fill="#f23f50" />
    <rect x="7" y="5" width="2" height="9" fill="#f4f7fb" />
    <rect x="3" y="8" width="10" height="2" fill="#f4f7fb" />
    <rect x="4" y="3" width="3" height="2" fill="#f4f7fb" />
    <rect x="9" y="3" width="3" height="2" fill="#f4f7fb" />
    <rect x="7" y="3" width="2" height="2" fill="#1ee683" />
  </svg>
);

const LegendIconBell: FC = () => (
  <svg width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixel-art" aria-hidden="true">
    <rect x="4" y="2" width="3" height="2" fill="#d62839" />
    <rect x="9" y="2" width="3" height="2" fill="#d62839" />
    <rect x="7" y="2" width="2" height="2" fill="#f4f7fb" />
    <rect x="5" y="4" width="6" height="3" fill="#146641" />
    <rect x="4" y="7" width="8" height="3" fill="#1ee683" />
    <rect x="2" y="10" width="12" height="2" fill="#146641" />
    <rect x="6" y="5" width="2" height="5" fill="#f4f7fb" />
    <rect x="7" y="12" width="2" height="2" fill="#f4f7fb" />
  </svg>
);

const LegendIconCoal: FC = () => (
  <svg width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixel-art" aria-hidden="true">
    <rect x="3" y="3" width="10" height="10" fill="#1c222e" />
    <rect x="2" y="5" width="12" height="6" fill="#1c222e" />
    <rect x="4" y="4" width="4" height="2" fill="#343e52" />
    <rect x="4" y="6" width="3" height="1" fill="#f4f7fb" />
    <rect x="9" y="6" width="3" height="1" fill="#f4f7fb" />
    <rect x="5" y="7" width="2" height="2" fill="#d62839" />
    <rect x="9" y="7" width="2" height="2" fill="#d62839" />
    <rect x="6" y="7" width="1" height="1" fill="#f4f7fb" />
    <rect x="10" y="7" width="1" height="1" fill="#f4f7fb" />
    <rect x="4" y="11" width="2" height="1" fill="#f23f50" />
    <rect x="10" y="10" width="2" height="2" fill="#d62839" />
  </svg>
);

export const SnowballFightModal: FC<SnowballFightModalProps> = ({
  highScore,
  onFinish,
  onClose,
  playSfx,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [phase, setPhase] = useState<GamePhase>('ready');
  const [hudScore, setHudScore] = useState(0);
  const [hudTime, setHudTime] = useState(GAME_DURATION);
  const [hudCombo, setHudCombo] = useState(0);
  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [localBestScore, setLocalBestScore] = useState(highScore);
  const bestScore = Math.max(highScore, localBestScore);

  const onFinishRef = useRef(onFinish);
  const playSfxRef = useRef(playSfx);
  const bestScoreRef = useRef(bestScore);

  useEffect(() => {
    onFinishRef.current = onFinish;
    playSfxRef.current = playSfx;
    bestScoreRef.current = bestScore;
  }, [onFinish, playSfx, bestScore]);

  const simRef = useRef({
    width: DEFAULT_W,
    height: DEFAULT_H,
    layout: computeStageLayout(DEFAULT_W, DEFAULT_H),
    phase: 'ready' as GamePhase,
    score: 0,
    combo: 0,
    maxCombo: 0,
    hits: 0,
    shots: 0,
    timeLeft: GAME_DURATION,
    spawnTimer: 0.4,
    throwCooldown: 0,
    hitStopTimer: 0,
    nextId: 1,
    shake: 0,
    finishCalled: false,
    targets: [] as TargetEntity[],
    snowballs: [] as SnowballEntity[],
    particles: [] as Particle[],
    splats: [] as SplatFrame[],
    shockRings: [] as ShockRing[],
    popups: [] as ScorePopup[],
    stars: createStars(DEFAULT_W, DEFAULT_H),
    pines: createPines(DEFAULT_W, DEFAULT_H),
    flakes: createAmbientFlakes(DEFAULT_W, DEFAULT_H),
    pointer: { x: DEFAULT_W / 2, y: DEFAULT_H / 2, inside: false, isTouch: false },
    lastHudTimeTenths: GAME_DURATION * 10,
  });

  // Dynamically match canvas pixel buffer to 100% of .fs-content via ResizeObserver
  useEffect(() => {
    const container = stageRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const applySize = (cssW: number, cssH: number) => {
      if (cssW <= 0 || cssH <= 0) return;
      const pixelScale = Math.max(2, Math.round(cssH / 380));
      const nextW = Math.max(320, Math.round(cssW / pixelScale));
      const nextH = Math.max(200, Math.round(cssH / pixelScale));

      const sim = simRef.current;
      if (canvas.width === nextW && canvas.height === nextH) return;

      const prevW = sim.width || DEFAULT_W;
      const prevH = sim.height || DEFAULT_H;
      const nextLayout = computeStageLayout(nextW, nextH);

      canvas.width = nextW;
      canvas.height = nextH;
      sim.width = nextW;
      sim.height = nextH;
      sim.layout = nextLayout;

      // Proportionally reposition live entities across resize
      const rx = nextW / prevW;
      const ry = nextH / prevH;
      for (const t of sim.targets) {
        t.x *= rx;
        if (t.lane === 0) {
          t.baseY *= ry;
          t.y *= ry;
          t.scale = nextLayout.unitScale;
        } else {
          const laneCfg = nextLayout.lanes[t.lane];
          t.baseY = laneCfg.baseY;
          t.y = laneCfg.baseY;
          t.scale = laneCfg.scale;
          t.radius = Math.round((t.kind === 'gingerbread' ? 23 : 21) * laneCfg.scale);
        }
      }

      sim.stars = createStars(nextW, nextH);
      sim.pines = createPines(nextW, nextH);
      sim.flakes = createAmbientFlakes(nextW, nextH);
      sim.pointer.x = Math.min(nextW, sim.pointer.x * rx);
      sim.pointer.y = Math.min(nextH, sim.pointer.y * ry);
    };

    const rect = container.getBoundingClientRect();
    applySize(rect.width, rect.height);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        applySize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  const spawnTarget = useCallback((forcedKind?: TargetKind) => {
    const sim = simRef.current;
    const { width: w, height: h, layout } = sim;
    const hasCoal = sim.targets.some((t) => t.kind === 'coal');
    const widthSpeedScale = Math.max(0.9, Math.min(1.5, w / 640));
    const isFrenzy =
      sim.phase === 'playing' && sim.timeLeft <= FRENZY_THRESHOLD && sim.timeLeft > 0;

    let kind: TargetKind;
    if (forcedKind) {
      kind = forcedKind;
    } else if (isFrenzy) {
      const r = Math.random();
      if (r < 0.28) kind = 'gingerbread';
      else if (r < 0.62) kind = 'gift';
      else if (r < 0.9) kind = 'bell';
      else kind = !hasCoal ? 'coal' : 'gift';
    } else {
      const r = Math.random();
      if (r < 0.45) kind = 'gingerbread';
      else if (r < 0.72) kind = 'gift';
      else if (r < 0.87) kind = 'bell';
      else kind = !hasCoal && sim.timeLeft < GAME_DURATION - 2.5 ? 'coal' : 'gingerbread';
    }

    const id = sim.nextId;
    sim.nextId += 1;

    if (kind === 'gift') {
      const fromLeft = Math.random() < 0.5;
      const baseY = Math.round(h * (0.15 + Math.random() * 0.16));
      const speed = (105 + Math.random() * 44) * widthSpeedScale;
      sim.targets.push({
        id,
        kind: 'gift',
        lane: 0,
        x: fromLeft ? -26 : w + 26,
        y: baseY,
        baseY,
        vx: fromLeft ? speed : -speed,
        age: 0,
        lifetime: 9,
        phase: Math.random() * Math.PI * 2,
        scale: layout.unitScale,
        points: 25,
        radius: Math.round(25 * layout.unitScale),
        variant: Math.random() < 0.5 ? 0 : 1,
      });
      return;
    }

    if (kind === 'bell') {
      const fromLeft = Math.random() < 0.5;
      const baseY = Math.round(h * (0.17 + Math.random() * 0.2));
      const speed = (168 + Math.random() * 52) * widthSpeedScale;
      sim.targets.push({
        id,
        kind: 'bell',
        lane: 0,
        x: fromLeft ? -24 : w + 24,
        y: baseY,
        baseY,
        vx: fromLeft ? speed : -speed,
        age: 0,
        lifetime: 7,
        phase: Math.random() * Math.PI * 2,
        scale: layout.unitScale,
        points: 40,
        radius: Math.round(24 * layout.unitScale),
        variant: 0,
      });
      return;
    }

    const laneChoices: readonly (1 | 2 | 3)[] = [1, 2, 3];
    const lane = laneChoices[Math.floor(Math.random() * laneChoices.length)];
    const cfg = layout.lanes[lane];
    const margin = Math.min(84, Math.round(w * 0.11));

    let x = margin + Math.random() * Math.max(40, w - margin * 2);
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidate = margin + Math.random() * Math.max(40, w - margin * 2);
      const crowded = sim.targets.some(
        (t) => t.lane === lane && Math.abs(t.x - candidate) < 86 * layout.unitScale
      );
      if (!crowded) {
        x = candidate;
        break;
      }
    }

    const dir = Math.random() < 0.5 ? 1 : -1;
    const vx =
      kind === 'gingerbread'
        ? dir * (56 + Math.random() * 44) * cfg.scale * widthSpeedScale
        : dir * (16 + Math.random() * 14) * widthSpeedScale;

    sim.targets.push({
      id,
      kind,
      lane,
      x,
      y: cfg.baseY,
      baseY: cfg.baseY,
      vx,
      age: 0,
      lifetime: kind === 'gingerbread' ? 2.4 + Math.random() * 0.9 : 2.1 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      scale: cfg.scale,
      points: kind === 'gingerbread' ? 15 : -10,
      radius: Math.round((kind === 'gingerbread' ? 23 : 21) * cfg.scale),
      variant: 0,
    });
  }, []);

  const startGame = useCallback(() => {
    const sim = simRef.current;
    sim.phase = 'playing';
    sim.score = 0;
    sim.combo = 0;
    sim.maxCombo = 0;
    sim.hits = 0;
    sim.shots = 0;
    sim.timeLeft = GAME_DURATION;
    sim.spawnTimer = 0.32;
    sim.throwCooldown = 0;
    sim.hitStopTimer = 0;
    sim.shake = 0;
    sim.finishCalled = false;
    sim.targets = [];
    sim.snowballs = [];
    sim.particles = [];
    sim.splats = [];
    sim.shockRings = [];
    sim.popups = [];
    sim.lastHudTimeTenths = GAME_DURATION * 10;

    spawnTarget('gingerbread');
    spawnTarget('gift');
    spawnTarget('gingerbread');

    setHudScore(0);
    setHudTime(GAME_DURATION);
    setHudCombo(0);
    setSummary(null);
    setPhase('playing');
    playSfxRef.current('ui_click');
  }, [spawnTarget]);

  // Keyboard Space / Enter quick start & replay (does not interfere with Escape)
  useEffect(() => {
    if (phase !== 'ready' && phase !== 'finished') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') return;
      if (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter') return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('[data-sb-close="true"]'))
      ) {
        return;
      }

      e.preventDefault();
      startGame();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, startGame]);

  const handleCanvasPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const sim = simRef.current;
    const isTouch = e.pointerType === 'touch';
    sim.pointer = {
      x: ((e.clientX - rect.left) / rect.width) * sim.width,
      y: ((e.clientY - rect.top) / rect.height) * sim.height,
      inside: !isTouch,
      isTouch,
    };
  };

  const handleCanvasPointerLeave = () => {
    simRef.current.pointer.inside = false;
  };

  const handleCanvasPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (sim.phase !== 'playing') return;
    if (sim.throwCooldown > 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const tx = Math.max(
      10,
      Math.min(sim.width - 10, ((e.clientX - rect.left) / rect.width) * sim.width)
    );
    const ty = Math.max(
      10,
      Math.min(sim.height - 14, ((e.clientY - rect.top) / rect.height) * sim.height)
    );

    const isTouch = e.pointerType === 'touch';
    sim.pointer = { x: tx, y: ty, inside: !isTouch, isTouch };

    const startX = sim.width / 2;
    const startY = sim.height - 8;
    const dist = Math.hypot(tx - startX, ty - startY);
    const arcHeight = Math.min(sim.height * 0.28, 34 + dist * 0.14);
    const touchForgiveness = isTouch ? 6 * sim.layout.unitScale : 0;

    sim.snowballs.push({
      id: sim.nextId,
      startX,
      startY,
      targetX: tx,
      targetY: ty,
      elapsed: 0,
      duration: FLIGHT_DURATION,
      arcHeight,
      touchForgiveness,
    });
    sim.nextId += 1;
    sim.shots += 1;
    sim.throwCooldown = THROW_COOLDOWN;

    playSfxRef.current('snowball_throw');
  };

  // Main 60fps fullscreen canvas simulation + render loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const spawnBurst = (
      x: number,
      y: number,
      count: number,
      colors: readonly string[],
      speedScale = 1
    ) => {
      const sim = simRef.current;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.48;
        const speed = (46 + Math.random() * 108) * speedScale;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 34,
          size: Math.random() < 0.42 ? 4 : 2,
          color: colors[i % colors.length],
          life: 0,
          maxLife: 0.34 + Math.random() * 0.28,
          gravity: 255,
        });
      }
    };

    const resolveSnowballImpact = (sb: SnowballEntity) => {
      const sim = simRef.current;
      const ix = sb.targetX;
      const iy = sb.targetY;

      // Crisp square snowburst on every landing
      spawnBurst(ix, iy, 10, ['#ffffff', '#eef5fc', '#b8cde4'], 0.92);
      sim.splats.push({ x: ix, y: iy, life: 0, maxLife: 0.26, color: '#f4f7fb' });

      let bestTargetIndex = -1;
      let bestScoreRank = -Infinity;

      for (let i = 0; i < sim.targets.length; i += 1) {
        const t = sim.targets[i];
        const pop = getTargetPopFactor(t);
        if (pop < 0.35) continue;
        const drawY = t.lane === 0 ? t.y : t.baseY + (1 - pop) * (44 * t.scale);
        const dist = Math.hypot(ix - t.x, iy - drawY);
        const touchBonus = t.kind === 'coal' ? 0 : sb.touchForgiveness;
        const hitRadius = t.radius + 14 * sim.layout.unitScale + touchBonus;
        if (dist <= hitRadius) {
          const priorityBonus = t.kind === 'coal' ? -200 : t.lane * 20;
          const rank = priorityBonus - dist;
          if (rank > bestScoreRank) {
            bestScoreRank = rank;
            bestTargetIndex = i;
          }
        }
      }

      if (bestTargetIndex === -1) {
        if (sim.combo > 0) {
          sim.combo = 0;
          setHudCombo(0);
        }
        return;
      }

      const target = sim.targets[bestTargetIndex];
      sim.targets.splice(bestTargetIndex, 1);

      if (target.kind === 'coal') {
        sim.combo = 0;
        sim.score = Math.max(0, sim.score - 10);
        sim.shake = 6;
        setHudScore(sim.score);
        setHudCombo(0);
        playSfxRef.current('snowball_hit');
        spawnBurst(ix, iy, 14, ['#10141c', '#343e52', '#d62839', '#f23f50'], 1.15);
        sim.popups.push({
          x: ix,
          y: iy - 8,
          text: '-10',
          subtext: '暴躁炭块',
          color: '#f23f50',
          life: 0,
          maxLife: 0.95,
        });
        return;
      }

      sim.combo += 1;
      sim.hits += 1;
      if (sim.combo > sim.maxCombo) sim.maxCombo = sim.combo;

      const mult = getComboMultiplier(sim.combo);
      const gained = target.points * mult;
      sim.score += gained;

      setHudScore(sim.score);
      setHudCombo(sim.combo);
      playSfxRef.current('snowball_hit');

      // Tactile 24ms hit-stop & emerald/crimson pixel shock-ring on high-value / high-combo hits
      const isHighImpact = target.kind === 'bell' || sim.combo >= 3;
      if (isHighImpact) {
        sim.hitStopTimer = HIT_STOP_DURATION;
        const isEmeraldRing = target.kind === 'bell' || mult >= 3;
        sim.shockRings.push({
          x: ix,
          y: iy,
          life: 0,
          maxLife: 0.3,
          maxRadius: Math.round((isEmeraldRing ? 38 : 30) * sim.layout.unitScale),
          primaryColor: isEmeraldRing ? '#1ee683' : '#f23f50',
          secondaryColor: isEmeraldRing ? '#f4f7fb' : '#1ee683',
        });
      }

      if (target.kind === 'bell') {
        sim.shake = 4.2;
        spawnBurst(ix, iy, 16, ['#1ee683', '#146641', '#f4f7fb', '#d62839'], 1.24);
      } else if (target.kind === 'gift') {
        sim.shake = mult >= 3 ? 3.4 : 2.1;
        spawnBurst(ix, iy, 14, ['#d62839', '#f23f50', '#f4f7fb', '#1ee683'], 1.1);
      } else {
        sim.shake = mult >= 3 ? 3 : 1.6;
        spawnBurst(ix, iy, 12, ['#d62839', '#f4f7fb', '#eef5fc', '#1ee683'], 1.0);
      }

      const popupColor =
        mult === 3 || target.kind === 'bell'
          ? '#1ee683'
          : mult === 2
            ? '#f23f50'
            : '#f4f7fb';

      sim.popups.push({
        x: ix,
        y: iy - 10,
        text: mult > 1 ? `+${gained}!` : `+${gained}`,
        subtext: mult > 1 ? `COMBO x${mult}` : target.kind === 'bell' ? 'BONUS' : undefined,
        color: popupColor,
        life: 0,
        maxLife: 0.92,
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const timeSec = now / 1000;
      const sim = simRef.current;
      const { width: w, height: h, layout } = sim;

      // Consume crisp 24ms hit-stop before advancing simulation step
      let simDt = dt;
      if (sim.hitStopTimer > 0) {
        if (dt <= sim.hitStopTimer) {
          sim.hitStopTimer -= dt;
          simDt = 0;
        } else {
          simDt = dt - sim.hitStopTimer;
          sim.hitStopTimer = 0;
        }
      }

      const isFrenzy =
        sim.phase === 'playing' && sim.timeLeft <= FRENZY_THRESHOLD && sim.timeLeft > 0;

      if (simDt > 0) {
        // Ambient square snowfall accelerates subtly during Final 8s Frenzy
        const snowSpeedMult = isFrenzy ? 1.55 : 1;
        const snowDriftMult = isFrenzy ? 1.35 : 1;
        for (const f of sim.flakes) {
          f.y += f.speedY * snowSpeedMult * simDt;
          f.x += Math.sin(timeSec * 1.4 + f.phase) * f.drift * snowDriftMult * simDt;
          if (f.y > h + 6) {
            f.y = -6;
            f.x = Math.random() * w;
          }
          if (f.x < -6) f.x = w + 4;
          if (f.x > w + 6) f.x = -4;
        }

        if (sim.shake > 0) {
          sim.shake = Math.max(0, sim.shake - simDt * 26);
        }

        if (sim.phase === 'playing') {
          sim.timeLeft = Math.max(0, sim.timeLeft - simDt);
          sim.throwCooldown = Math.max(0, sim.throwCooldown - simDt);

          const tenths = Math.ceil(sim.timeLeft * 10);
          if (tenths !== sim.lastHudTimeTenths) {
            sim.lastHudTimeTenths = tenths;
            setHudTime(tenths / 10);
          }

          const frenzyNow = sim.timeLeft <= FRENZY_THRESHOLD && sim.timeLeft > 0;
          const baseMaxTargets = w > 720 ? 7 : 6;
          const maxTargets = frenzyNow ? baseMaxTargets + 2 : baseMaxTargets;
          sim.spawnTimer -= simDt;
          const positiveCount = sim.targets.filter((t) => t.kind !== 'coal').length;
          if (positiveCount < (frenzyNow ? 3 : 2) && sim.targets.length < maxTargets) {
            spawnTarget();
            sim.spawnTimer = frenzyNow ? 0.3 : 0.5;
          } else if (sim.spawnTimer <= 0 && sim.targets.length < maxTargets) {
            spawnTarget();
            if (frenzyNow) {
              const frenzyUrgency = 1 - sim.timeLeft / FRENZY_THRESHOLD;
              sim.spawnTimer = Math.max(0.28, 0.38 - frenzyUrgency * 0.1);
            } else {
              const urgency = 1 - sim.timeLeft / GAME_DURATION;
              sim.spawnTimer = Math.max(0.46, 0.84 - urgency * 0.32);
            }
          }

          // Update targets
          for (let i = sim.targets.length - 1; i >= 0; i -= 1) {
            const t = sim.targets[i];
            t.age += simDt;
            t.x += t.vx * simDt;

            if (t.lane === 0) {
              const amp = (t.kind === 'gift' ? 20 : 14) * layout.unitScale;
              const freq = t.kind === 'gift' ? 3.2 : 5.2;
              t.y = t.baseY + Math.sin(t.age * freq + t.phase) * amp;
              if (t.kind === 'bell' && Math.random() < 0.45) {
                sim.particles.push({
                  x: t.x + (Math.random() - 0.5) * 10,
                  y: t.y + (Math.random() - 0.5) * 10,
                  vx: -t.vx * 0.14,
                  vy: -10 + Math.random() * 20,
                  size: 2,
                  color: Math.random() < 0.5 ? '#1ee683' : '#f4f7fb',
                  life: 0,
                  maxLife: 0.28,
                  gravity: 16,
                });
              }
              if (t.x < -56 || t.x > w + 56) {
                sim.targets.splice(i, 1);
              }
            } else {
              const bound = Math.min(54, Math.round(w * 0.08));
              if (t.x < bound && t.vx < 0) t.vx = -t.vx;
              if (t.x > w - bound && t.vx > 0) t.vx = -t.vx;
              if (t.age >= t.lifetime) {
                sim.targets.splice(i, 1);
              }
            }
          }

          // Update flying snowballs
          for (let i = sim.snowballs.length - 1; i >= 0; i -= 1) {
            const sb = sim.snowballs[i];
            sb.elapsed += simDt;
            const progress = Math.min(1, sb.elapsed / sb.duration);

            if (Math.random() < 0.68) {
              const cx = sb.startX + (sb.targetX - sb.startX) * progress;
              const cy =
                sb.startY +
                (sb.targetY - sb.startY) * progress -
                Math.sin(Math.PI * progress) * sb.arcHeight;
              sim.particles.push({
                x: cx + (Math.random() - 0.5) * 4,
                y: cy + (Math.random() - 0.5) * 4,
                vx: (Math.random() - 0.5) * 14,
                vy: 12 + Math.random() * 14,
                size: 2,
                color: '#eef5fc',
                life: 0,
                maxLife: 0.18,
                gravity: 36,
              });
            }

            if (sb.elapsed >= sb.duration) {
              sim.snowballs.splice(i, 1);
              resolveSnowballImpact(sb);
            }
          }

          // Round complete — trigger onFinish exactly once
          if (sim.timeLeft <= 0 && !sim.finishCalled) {
            sim.finishCalled = true;
            sim.phase = 'finished';
            sim.hitStopTimer = 0;
            const finalScore = sim.score;
            const unlocked = finalScore >= UNLOCK_SCORE;
            const isNewRecord = finalScore > bestScoreRef.current && finalScore > 0;
            if (finalScore > bestScoreRef.current) {
              bestScoreRef.current = finalScore;
              setLocalBestScore(finalScore);
            }
            setHudTime(0);
            setPhase('finished');
            setSummary({
              score: finalScore,
              hits: sim.hits,
              shots: sim.shots,
              maxCombo: sim.maxCombo,
              isNewRecord,
              unlocked,
            });
            onFinishRef.current(finalScore, unlocked);
          }
        }

        // Particles, impact frames, shock-rings & popups animate continuously
        for (let i = sim.particles.length - 1; i >= 0; i -= 1) {
          const p = sim.particles[i];
          p.life += simDt;
          p.vy += p.gravity * simDt;
          p.x += p.vx * simDt;
          p.y += p.vy * simDt;
          if (p.life >= p.maxLife) sim.particles.splice(i, 1);
        }

        for (let i = sim.splats.length - 1; i >= 0; i -= 1) {
          const s = sim.splats[i];
          s.life += simDt;
          if (s.life >= s.maxLife) sim.splats.splice(i, 1);
        }

        for (let i = sim.shockRings.length - 1; i >= 0; i -= 1) {
          const ring = sim.shockRings[i];
          ring.life += simDt;
          if (ring.life >= ring.maxLife) sim.shockRings.splice(i, 1);
        }

        for (let i = sim.popups.length - 1; i >= 0; i -= 1) {
          const pop = sim.popups[i];
          pop.life += simDt;
          pop.y -= 38 * simDt;
          if (pop.life >= pop.maxLife) sim.popups.splice(i, 1);
        }
      }

      const renderFrenzy =
        sim.phase === 'playing' && sim.timeLeft <= FRENZY_THRESHOLD && sim.timeLeft > 0;

      // ===== RENDER FULLSCREEN 16-BIT NOIR CHRISTMAS CANVAS =====
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
        ctx.save();

        if (sim.shake > 0.2) {
          const sx = Math.round((Math.random() - 0.5) * sim.shake * 2);
          const sy = Math.round((Math.random() - 0.5) * sim.shake * 2);
          ctx.translate(sx, sy);
        }

        // 1. Deep Midnight #07090d stepped pixel night sky
        const skyColors = ['#07090d', '#090c12', '#0c1119', '#101723', '#151f2e'];
        const bandH = Math.ceil(layout.horizonY / skyColors.length) + 2;
        for (let b = 0; b < skyColors.length; b += 1) {
          ctx.fillStyle = skyColors[b];
          ctx.fillRect(0, b * bandH, w, bandH + 2);
        }
        ctx.fillStyle = '#151f2e';
        ctx.fillRect(0, layout.horizonY, w, h - layout.horizonY);

        // Subtle emerald/pine winter aurora ribbon
        const auroraBaseY = Math.round(h * 0.14);
        for (let x = 0; x < w; x += 14) {
          const ay = Math.round(auroraBaseY + Math.sin(x * 0.011 + timeSec * 0.55) * 12);
          ctx.fillStyle = 'rgba(30, 230, 131, 0.045)';
          ctx.fillRect(x, ay, 14, 18);
          ctx.fillStyle = 'rgba(20, 102, 65, 0.065)';
          ctx.fillRect(x, ay + 10, 14, 14);
        }

        // 2. Twinkling Snow White / Ice stars
        for (const st of sim.stars) {
          const alpha = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase));
          ctx.fillStyle = st.ice
            ? `rgba(184, 205, 228, ${alpha.toFixed(2)})`
            : `rgba(244, 247, 251, ${alpha.toFixed(2)})`;
          ctx.fillRect(st.x, st.y, st.size, st.size);
        }

        // Crisp 16-bit Snow White pixel crescent moon (upper right, zero box halo!)
        const moonX = Math.round(w - 58);
        const moonY = Math.round(Math.max(18, h * 0.065));
        const mu = 2;
        const moonRows = [
          '....ss....',
          '..s###s...',
          '.s###s....',
          '.###s.....',
          's##s......',
          's##s......',
          '.###s.....',
          '.s####ss..',
          '..s####s..',
          '....sss...',
        ];
        for (let r = 0; r < moonRows.length; r += 1) {
          const row = moonRows[r];
          for (let c = 0; c < row.length; c += 1) {
            const ch = row[c];
            if (ch === '#') {
              ctx.fillStyle = '#f4f7fb';
              ctx.fillRect(moonX + c * mu, moonY + r * mu, mu, mu);
            } else if (ch === 's') {
              ctx.fillStyle = '#bfd4ec';
              ctx.fillRect(moonX + c * mu, moonY + r * mu, mu, mu);
            }
          }
        }
        ctx.fillStyle = 'rgba(244, 247, 251, 0.72)';
        ctx.fillRect(moonX + 16, moonY + 2, 2, 2);
        ctx.fillRect(moonX - 4, moonY + 10, 2, 2);
        ctx.fillStyle = 'rgba(191, 212, 236, 0.65)';
        ctx.fillRect(moonX + 18, moonY + 12, 2, 2);

        // 3. Distant dark ridge + crisp snowy white pixel pine silhouettes
        for (let x = 0; x < w; x += 12) {
          const mh = Math.round(
            26 + Math.sin(x * 0.014) * 14 + Math.cos(x * 0.031) * 7
          );
          ctx.fillStyle = '#0d141f';
          ctx.fillRect(x, layout.horizonY + 8 - mh, 12, mh + 18);
        }

        for (const p of sim.pines) {
          drawNoirSnowPine(ctx, p.x, layout.horizonY + 14, p.h, p.bright);
        }

        // Minimal distant cabin silhouette with crimson lantern window
        const cabX = Math.round(w * 0.5 - 18);
        const cabY = layout.horizonY - 12;
        ctx.fillStyle = '#07090d';
        ctx.fillRect(cabX, cabY, 36, 22);
        ctx.fillStyle = '#141a24';
        ctx.fillRect(cabX + 2, cabY + 2, 32, 18);
        ctx.fillStyle = '#f4f7fb';
        ctx.fillRect(cabX - 4, cabY - 4, 44, 5);
        ctx.fillStyle = '#d62839';
        ctx.fillRect(cabX + 8, cabY + 7, 6, 6);
        ctx.fillRect(cabX + 22, cabY + 7, 6, 6);

        // 4. Sky lane (lane 0) targets
        for (const t of sim.targets) {
          if (t.lane === 0) drawTargetSprite(ctx, t, timeSec);
        }

        // 5. Back snowbank trench (lane 1)
        for (const t of sim.targets) {
          if (t.lane === 1) drawTargetSprite(ctx, t, timeSec);
        }
        drawSnowbank(
          ctx,
          w,
          h,
          layout.lanes[1].ridgeY,
          '#eef5fc',
          '#c5d9ee',
          '#a6c0dc',
          0.4
        );

        // 6. Mid snowbank trench (lane 2)
        for (const t of sim.targets) {
          if (t.lane === 2) drawTargetSprite(ctx, t, timeSec);
        }
        drawSnowbank(
          ctx,
          w,
          h,
          layout.lanes[2].ridgeY,
          '#f4f7fb',
          '#d8e7f6',
          '#b8cde4',
          2.1
        );

        // 7. Front snowbank trench (lane 3)
        for (const t of sim.targets) {
          if (t.lane === 3) drawTargetSprite(ctx, t, timeSec);
        }
        drawSnowbank(
          ctx,
          w,
          h,
          layout.lanes[3].ridgeY,
          '#ffffff',
          '#eef5fc',
          '#b8cde4',
          4.0
        );

        // Bottom-center crisp pixel snowball ammo mound
        const pileX = Math.round(w / 2);
        const pileY = h;
        ctx.fillStyle = '#07090d';
        ctx.fillRect(pileX - 30, pileY - 18, 60, 18);
        ctx.fillRect(pileX - 18, pileY - 26, 36, 10);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pileX - 28, pileY - 16, 16, 14);
        ctx.fillRect(pileX - 8, pileY - 17, 16, 15);
        ctx.fillRect(pileX + 12, pileY - 16, 16, 14);
        ctx.fillRect(pileX - 16, pileY - 24, 16, 12);
        ctx.fillRect(pileX + 1, pileY - 24, 15, 12);
        ctx.fillStyle = '#b8cde4';
        ctx.fillRect(pileX - 28, pileY - 6, 56, 4);

        // 8. Ambient square white snowfall
        for (const f of sim.flakes) {
          ctx.fillStyle = `rgba(244, 247, 251, ${f.alpha.toFixed(2)})`;
          ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
        }

        // 9. Crisp square pixel impact shockwaves
        for (const s of sim.splats) {
          const frac = s.life / s.maxLife;
          const r = Math.round(5 + frac * 16);
          const alpha = Math.max(0, (1 - frac) * 0.9);
          const sx = Math.round(s.x);
          const sy = Math.round(s.y);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.fillRect(sx - r, sy - r, r * 2, 2);
          ctx.fillRect(sx - r, sy + r - 2, r * 2, 2);
          ctx.fillRect(sx - r, sy - r, 2, r * 2);
          ctx.fillRect(sx + r - 2, sy - r, 2, r * 2);
        }
        ctx.globalAlpha = 1;

        // 9b. Crisp emerald/crimson stepped pixel shock-ring bursts for high-combo & bell hits
        for (const ring of sim.shockRings) {
          const frac = ring.life / ring.maxLife;
          const ease = 1 - (1 - frac) * (1 - frac);
          const r = Math.max(4, Math.round(6 + ease * ring.maxRadius));
          const alpha = Math.max(0, 1 - frac);
          const rx = Math.round(ring.x);
          const ry = Math.round(ring.y);
          const thickness = frac < 0.35 ? 3 : 2;
          const cornerCut = Math.max(2, Math.round(r * 0.28));

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = ring.primaryColor;
          // Stepped pixel octagon outer ring (100% axis-aligned fillRects)
          ctx.fillRect(rx - r + cornerCut, ry - r, (r - cornerCut) * 2, thickness);
          ctx.fillRect(rx - r + cornerCut, ry + r - thickness, (r - cornerCut) * 2, thickness);
          ctx.fillRect(rx - r, ry - r + cornerCut, thickness, (r - cornerCut) * 2);
          ctx.fillRect(rx + r - thickness, ry - r + cornerCut, thickness, (r - cornerCut) * 2);
          // 4 stepped corner connectors
          const cOff = r - cornerCut;
          ctx.fillRect(rx - cOff - thickness, ry - cOff - thickness, thickness + 1, thickness + 1);
          ctx.fillRect(rx + cOff - 1, ry - cOff - thickness, thickness + 1, thickness + 1);
          ctx.fillRect(rx - cOff - thickness, ry + cOff - 1, thickness + 1, thickness + 1);
          ctx.fillRect(rx + cOff - 1, ry + cOff - 1, thickness + 1, thickness + 1);

          // Inner secondary pixel ring + 4 cardinal burst sparks
          if (frac < 0.72) {
            const innerR = Math.max(3, Math.round(r * 0.64));
            ctx.globalAlpha = Math.max(0, (1 - frac / 0.72) * 0.9);
            ctx.fillStyle = ring.secondaryColor;
            ctx.fillRect(rx - innerR, ry - innerR, innerR * 2, 2);
            ctx.fillRect(rx - innerR, ry + innerR - 2, innerR * 2, 2);
            ctx.fillRect(rx - innerR, ry - innerR, 2, innerR * 2);
            ctx.fillRect(rx + innerR - 2, ry - innerR, 2, innerR * 2);

            const tickD = r + 3;
            ctx.fillRect(rx - 1, ry - tickD - 3, 2, 4);
            ctx.fillRect(rx - 1, ry + tickD, 2, 4);
            ctx.fillRect(rx - tickD - 3, ry - 1, 4, 2);
            ctx.fillRect(rx + tickD, ry - 1, 4, 2);
          }
          ctx.restore();
        }

        // 10. Crisp square snowburst & hit particles
        for (const p of sim.particles) {
          const alpha = Math.max(0, 1 - p.life / p.maxLife);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(
            Math.round(p.x - p.size / 2),
            Math.round(p.y - p.size / 2),
            p.size,
            p.size
          );
        }
        ctx.globalAlpha = 1;

        // 11. Flying parabolic shrinking pixel snowballs
        for (const sb of sim.snowballs) {
          const t = Math.min(1, sb.elapsed / sb.duration);
          const bx = sb.startX + (sb.targetX - sb.startX) * t;
          const linearY = sb.startY + (sb.targetY - sb.startY) * t;
          const by = linearY - Math.sin(Math.PI * t) * sb.arcHeight;
          const radius = Math.max(5, Math.round((13 - 7 * t) * layout.unitScale));

          // Ground shadow along straight path
          ctx.fillStyle = 'rgba(7, 9, 13, 0.28)';
          ctx.fillRect(
            Math.round(bx - radius * 0.7),
            Math.round(linearY + 2),
            Math.round(radius * 1.4),
            3
          );

          const rx = Math.round(bx);
          const ry = Math.round(by);
          ctx.fillStyle = '#07090d';
          ctx.fillRect(rx - radius, ry - radius + 2, radius * 2, radius * 2 - 4);
          ctx.fillRect(rx - radius + 2, ry - radius, radius * 2 - 4, radius * 2);

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rx - radius + 2, ry - radius + 2, radius * 2 - 4, radius * 2 - 4);
          ctx.fillStyle = '#b8cde4';
          ctx.fillRect(rx - radius + 2, ry + 1, radius * 2 - 4, Math.max(2, radius - 3));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(rx - Math.round(radius * 0.4), ry - Math.round(radius * 0.5), 3, 3);
        }

        // 12. Floating pixel score pops
        for (const pop of sim.popups) {
          const alpha = Math.max(0, 1 - Math.pow(pop.life / pop.maxLife, 1.8));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.textAlign = 'center';
          ctx.font = '700 15px Silkscreen, monospace';
          ctx.fillStyle = '#07090d';
          ctx.fillText(pop.text, Math.round(pop.x) + 2, Math.round(pop.y) + 2);
          ctx.fillStyle = pop.color;
          ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
          if (pop.subtext) {
            ctx.font = '700 10px Silkscreen, "Noto Serif SC", monospace';
            ctx.fillStyle = '#07090d';
            ctx.fillText(pop.subtext, Math.round(pop.x) + 1, Math.round(pop.y) + 14);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.subtext, Math.round(pop.x), Math.round(pop.y) + 13);
          }
          ctx.restore();
        }

        // 13. Crisp Noir pixel crosshair reticle during active play (hover pointer only; hidden on touch)
        if (sim.phase === 'playing' && sim.pointer.inside && !sim.pointer.isTouch) {
          const cx = Math.round(sim.pointer.x);
          const cy = Math.round(sim.pointer.y);
          ctx.fillStyle = '#07090d';
          ctx.fillRect(cx - 11, cy - 2, 8, 4);
          ctx.fillRect(cx + 3, cy - 2, 8, 4);
          ctx.fillRect(cx - 2, cy - 11, 4, 8);
          ctx.fillRect(cx - 2, cy + 3, 4, 8);
          ctx.fillStyle = '#f4f7fb';
          ctx.fillRect(cx - 10, cy - 1, 6, 2);
          ctx.fillRect(cx + 4, cy - 1, 6, 2);
          ctx.fillRect(cx - 1, cy - 10, 2, 6);
          ctx.fillRect(cx - 1, cy + 4, 2, 6);
          ctx.fillStyle = '#d62839';
          ctx.fillRect(cx - 1, cy - 1, 2, 2);
        }

        ctx.restore();

        // 14. Last-8s Festive Frenzy crisp pixel top banner (steady above camera shake)
        if (renderFrenzy) {
          const stepIdx = Math.floor(timeSec * 6) % 3;
          const cycleColors = ['#f23f50', '#1ee683', '#f4f7fb'] as const;
          const glowRgba = [
            'rgba(242, 63, 80, 0.2)',
            'rgba(30, 230, 131, 0.2)',
            'rgba(244, 247, 251, 0.16)',
          ] as const;
          const accentCol = cycleColors[stepIdx];
          const pipCol = cycleColors[(stepIdx + 1) % 3];
          const label = 'FINAL FRENZY // 冲刺加倍刷新';

          ctx.save();
          const fontSize = w < 400 ? 9 : 10;
          ctx.font = `700 ${fontSize}px Silkscreen, "Noto Serif SC", monospace`;
          const textW = Math.ceil(ctx.measureText(label).width);
          const padX = w < 400 ? 12 : 16;
          const boxW = Math.min(w - 16, textW + padX * 2);
          const boxH = 18;
          const bx = Math.round((w - boxW) / 2);
          const by = 6;

          // Stepped outer pixel glow
          ctx.fillStyle = glowRgba[stepIdx];
          ctx.fillRect(bx - 3, by - 2, boxW + 6, boxH + 4);

          // Midnight sharp backing
          ctx.fillStyle = 'rgba(7, 9, 13, 0.84)';
          ctx.fillRect(bx, by, boxW, boxH);

          // Crisp stepped pixel border in cycling crimson / emerald / snow-white
          ctx.fillStyle = accentCol;
          ctx.fillRect(bx, by, boxW, 1);
          ctx.fillRect(bx, by + boxH - 1, boxW, 1);
          ctx.fillRect(bx, by, 2, boxH);
          ctx.fillRect(bx + boxW - 2, by, 2, boxH);

          // Left & right pulsing pixel pips
          ctx.fillStyle = pipCol;
          ctx.fillRect(bx + 5, by + 7, 3, 3);
          ctx.fillRect(bx + boxW - 8, by + 7, 3, 3);

          // Crisp pixel text
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const tx = Math.round(w / 2);
          const ty = by + Math.round(boxH / 2) + 1;
          ctx.fillStyle = '#07090d';
          ctx.fillText(label, tx + 1, ty + 1);
          ctx.fillStyle = accentCol;
          ctx.fillText(label, tx, ty);
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnTarget]);

  const multiplier = getComboMultiplier(hudCombo);
  const accuracy =
    summary && summary.shots > 0 ? Math.round((summary.hits / summary.shots) * 100) : 0;

  const liveHudStats = (
    <div className="sb-hud" aria-live="polite">
      <div className="sb-hud-item">
        <span className="sb-hud-key">TIME</span>
        <span
          className={`sb-hud-val${
            phase === 'playing' && hudTime <= 5
              ? ' is-urgent'
              : phase === 'playing' && hudTime <= FRENZY_THRESHOLD
                ? ' is-crimson'
                : ''
          }`}
        >
          {hudTime.toFixed(1)}s
        </span>
      </div>

      <span className="sb-hud-sep" aria-hidden="true" />

      <div className="sb-hud-item">
        <span className="sb-hud-key">SCORE</span>
        <span
          className={`sb-hud-val${hudScore >= UNLOCK_SCORE ? ' is-emerald' : ''}`}
        >
          {hudScore}
        </span>
      </div>

      <span className="sb-hud-sep sb-hud-secondary" aria-hidden="true" />

      <div className="sb-hud-item sb-hud-secondary">
        <span className="sb-hud-key">COMBO</span>
        <span
          key={hudCombo > 0 ? hudCombo : 0}
          className={`sb-hud-val${
            multiplier === 3 ? ' is-emerald' : multiplier === 2 ? ' is-crimson' : ''
          }${hudCombo >= 3 ? ' is-combo-hot' : hudCombo > 0 ? ' is-combo-punch' : ''}`}
        >
          x{multiplier}
        </span>
      </div>

      <span className="sb-hud-sep sb-hud-secondary" aria-hidden="true" />

      <div className="sb-hud-item sb-hud-secondary">
        <span className="sb-hud-key">BEST</span>
        <span className="sb-hud-val">{bestScore}</span>
      </div>

      {phase === 'playing' && (
        <>
          <span className="sb-hud-sep" aria-hidden="true" />
          <button
            type="button"
            className="sb-hud-restart"
            onClick={startGame}
            aria-label="重新开始"
          >
            ↻<span className="sb-hud-restart-text"> 重开</span>
          </button>
        </>
      )}
    </div>
  );

  return (
    <FullscreenShell
      title="雪夜打雪仗"
      subtitle="30 秒全屏雪球靶场 · 80 分解锁水晶雪花挂饰"
      accent="white"
      onClose={onClose}
      rightSlot={liveHudStats}
    >
      <style>{`
        /* Frameless Monospace Pixel Topbar Telemetry */
        .sb-hud {
          display: flex;
          align-items: center;
          gap: 14px;
          font-family: var(--font-pixel);
          white-space: nowrap;
        }
        .sb-hud-item {
          display: inline-flex;
          align-items: baseline;
          gap: 7px;
        }
        .sb-hud-key {
          font-size: 10.5px;
          letter-spacing: 0.12em;
          color: #909cb0;
        }
        .sb-hud-val {
          display: inline-block;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.06em;
          color: #f4f7fb;
          min-width: 24px;
          transform-origin: center bottom;
        }
        .sb-hud-val.is-urgent {
          color: #f23f50;
          animation: sbUrgentBlink 0.55s steps(2, end) infinite;
        }
        .sb-hud-val.is-crimson {
          color: #f23f50;
        }
        .sb-hud-val.is-emerald {
          color: #1ee683;
        }
        .sb-hud-val.is-combo-punch {
          animation: sbComboPunch 0.22s steps(3, end);
        }
        .sb-hud-val.is-combo-hot {
          animation: sbComboHot 0.28s steps(3, end);
        }
        .sb-hud-sep {
          width: 1px;
          height: 14px;
          background: rgba(244, 247, 251, 0.2);
          display: inline-block;
          flex-shrink: 0;
        }
        .sb-hud-restart {
          background: transparent;
          border: none;
          border-bottom: 1.5px solid rgba(244, 247, 251, 0.35);
          padding: 2px 2px;
          color: rgba(244, 247, 251, 0.8);
          font-family: var(--font-serif);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          cursor: pointer;
          white-space: nowrap;
          transition: color 0.14s ease, border-color 0.14s ease;
        }
        .sb-hud-restart:hover {
          color: #f4f7fb;
          border-bottom-color: #d62839;
        }

        /* Full-Bleed Canvas Arena */
        .sb-arena {
          position: relative;
          flex: 1;
          min-height: 0;
          width: 100%;
          height: 100%;
          background: #07090d;
          overflow: hidden;
        }
        .sb-canvas {
          display: block;
          width: 100%;
          height: 100%;
          cursor: crosshair;
          touch-action: none;
        }

        /* Full-Bleed Transparent Dark Atmospheric Overlay (ZERO popup card box!) */
        .sb-veil {
          position: absolute;
          inset: 0;
          z-index: 10;
          background: linear-gradient(
            180deg,
            rgba(7, 9, 13, 0.62) 0%,
            rgba(7, 9, 13, 0.78) 54%,
            rgba(7, 9, 13, 0.88) 100%
          );
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 28px 32px;
          text-align: center;
          overflow-y: auto;
        }
        .sb-kicker {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-pixel);
          font-size: 12px;
          letter-spacing: 0.2em;
          color: #909cb0;
          margin-bottom: 12px;
        }
        .sb-kicker.emerald {
          color: #1ee683;
        }
        .sb-record-banner {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 7px 16px;
          margin-bottom: 14px;
          background: rgba(20, 102, 65, 0.28);
          border: 2px solid #1ee683;
          border-radius: 0;
          box-shadow: 3px 3px 0 #146641;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12.5px;
          font-weight: 700;
          letter-spacing: 0.14em;
          color: #1ee683;
          text-shadow: 0 2px 0 rgba(7, 9, 13, 0.92);
          animation: sbRecordEnter 0.28s steps(3, end), sbRecordPulse 0.9s steps(2, end) 0.28s infinite;
        }
        .sb-dot {
          width: 7px;
          height: 7px;
          display: inline-block;
          flex-shrink: 0;
        }
        .sb-headline {
          margin: 0 0 12px;
          font-family: var(--font-serif);
          font-size: clamp(32px, 4.6vw, 56px);
          font-weight: 700;
          letter-spacing: 0.2em;
          color: #f4f7fb;
          line-height: 1.15;
          text-shadow: 0 4px 0 rgba(7, 9, 13, 0.9);
        }
        .sb-lead {
          margin: 0 0 30px;
          max-width: 600px;
          font-family: var(--font-serif);
          font-size: 14px;
          line-height: 1.7;
          letter-spacing: 0.06em;
          color: rgba(244, 247, 251, 0.8);
        }
        .sb-lead strong {
          color: #1ee683;
          font-weight: 700;
        }

        /* Frameless Hairline-Separated Target Legend */
        .sb-legend {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          border-top: 1px solid rgba(244, 247, 251, 0.16);
          border-bottom: 1px solid rgba(244, 247, 251, 0.16);
          margin-bottom: 26px;
        }
        .sb-legend-cell {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 24px;
          border-right: 1px solid rgba(244, 247, 251, 0.14);
        }
        .sb-legend-cell:last-child {
          border-right: none;
        }
        .sb-legend-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }
        .sb-legend-pts {
          font-family: var(--font-pixel);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.06em;
        }
        .sb-legend-name {
          font-family: var(--font-serif);
          font-size: 12px;
          letter-spacing: 0.08em;
          color: rgba(244, 247, 251, 0.78);
        }

        .sb-best-line {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 24px;
          font-family: var(--font-pixel);
          font-size: 12px;
          letter-spacing: 0.14em;
          color: rgba(244, 247, 251, 0.78);
        }

        /* Finish Screen Giant Editorial Telemetry */
        .sb-final-score {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 12px;
          margin: 4px 0 18px;
        }
        .sb-final-num {
          font-family: var(--font-pixel);
          font-size: clamp(54px, 8vw, 88px);
          font-weight: 700;
          line-height: 1;
          letter-spacing: 0.04em;
          text-shadow: 0 5px 0 rgba(7, 9, 13, 0.9);
        }
        .sb-final-unit {
          font-family: var(--font-pixel);
          font-size: 16px;
          letter-spacing: 0.16em;
          color: #909cb0;
        }
        .sb-metrics-strip {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          border-top: 1px solid rgba(244, 247, 251, 0.16);
          border-bottom: 1px solid rgba(244, 247, 251, 0.16);
          margin-bottom: 22px;
        }
        .sb-metric-cell {
          display: inline-flex;
          align-items: baseline;
          gap: 8px;
          padding: 10px 20px;
          border-right: 1px solid rgba(244, 247, 251, 0.14);
          font-family: var(--font-pixel);
          font-size: 12px;
          letter-spacing: 0.1em;
        }
        .sb-metric-cell:last-child {
          border-right: none;
        }
        .sb-metric-label {
          color: #909cb0;
        }
        .sb-metric-val {
          color: #f4f7fb;
          font-weight: 700;
        }
        .sb-unlock-line {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 28px;
          font-family: var(--font-serif);
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #f4f7fb;
        }
        .sb-cta-row {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 14px;
        }
        .sb-cta-btn {
          padding: 12px 34px;
          font-size: 15px;
          letter-spacing: 0.14em;
          border-radius: 0;
        }
        .sb-kbd-hint {
          margin-top: 12px;
          font-family: var(--font-pixel);
          font-size: 10.5px;
          letter-spacing: 0.14em;
          color: #909cb0;
        }

        @keyframes sbUrgentBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
        @keyframes sbComboPunch {
          0% {
            transform: scale(1.24);
            color: #ffffff;
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes sbComboHot {
          0% {
            transform: scale(1.38) translateY(-1px);
            text-shadow: 2px 2px 0 rgba(7, 9, 13, 0.9);
          }
          50% {
            transform: scale(1.16);
          }
          100% {
            transform: scale(1);
            text-shadow: none;
          }
        }
        @keyframes sbRecordEnter {
          0% {
            transform: scale(1.14);
            background: rgba(30, 230, 131, 0.36);
            color: #f4f7fb;
          }
          100% {
            transform: scale(1);
          }
        }
        @keyframes sbRecordPulse {
          0%, 100% {
            border-color: #1ee683;
            color: #1ee683;
            box-shadow: 3px 3px 0 #146641;
          }
          50% {
            border-color: #f4f7fb;
            color: #f4f7fb;
            box-shadow: 3px 3px 0 #1ee683;
          }
        }

        @media (max-width: 780px) {
          .sb-hud {
            gap: 8px;
          }
          .sb-hud-key {
            font-size: 9.5px;
          }
          .sb-hud-val {
            font-size: 12px;
          }
          .sb-legend-cell {
            padding: 10px 14px;
          }
          .sb-metric-cell {
            padding: 8px 12px;
          }
        }

        @media (max-width: 640px) {
          .sb-hud-secondary {
            display: none;
          }
          .sb-hud {
            gap: 7px;
            max-width: 100%;
          }
          .sb-hud-item {
            gap: 4px;
          }
          .sb-hud-key {
            font-size: 9px;
            letter-spacing: 0.06em;
          }
          .sb-hud-val {
            font-size: 12px;
            min-width: 0;
            letter-spacing: 0.03em;
          }
          .sb-hud-restart {
            font-size: 11px;
            letter-spacing: 0.04em;
          }
          .fs-topbar:has(.sb-hud) {
            padding: 0 10px;
            gap: 8px;
          }
          .fs-topbar:has(.sb-hud) > div:first-child {
            gap: 8px !important;
          }
          .fs-topbar:has(.sb-hud) .fs-back-btn {
            font-size: 12px;
            gap: 5px;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .fs-topbar:has(.sb-hud) .fs-title-block {
            gap: 6px;
            min-width: 0;
          }
          .fs-topbar:has(.sb-hud) .fs-title {
            font-size: 13px;
            letter-spacing: 0.06em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .sb-veil {
            padding: 18px 16px;
          }
          .sb-lead {
            font-size: 13px;
            margin-bottom: 20px;
          }
          .sb-legend {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            width: 100%;
            max-width: 340px;
            margin-bottom: 20px;
          }
          .sb-legend-cell {
            padding: 10px 10px;
            border-right: 1px solid rgba(244, 247, 251, 0.14);
            border-bottom: 1px solid rgba(244, 247, 251, 0.14);
          }
          .sb-legend-cell:nth-child(2n) {
            border-right: none;
          }
          .sb-legend-cell:nth-last-child(-n + 2) {
            border-bottom: none;
          }
          .sb-record-banner {
            font-size: 11px;
            letter-spacing: 0.08em;
            padding: 6px 12px;
          }
          .sb-kbd-hint {
            display: none;
          }
        }

        @media (max-width: 460px) {
          .sb-hud-restart-text {
            display: none;
          }
          .fs-topbar:has(.sb-hud) .fs-back-btn span:last-child {
            display: none;
          }
        }
      `}</style>

      <div ref={stageRef} className="sb-arena">
        <canvas
          ref={canvasRef}
          width={DEFAULT_W}
          height={DEFAULT_H}
          className="sb-canvas pixel-art"
          onPointerMove={handleCanvasPointerMove}
          onPointerLeave={handleCanvasPointerLeave}
          onPointerDown={handleCanvasPointerDown}
        />

        {/* Full-bleed transparent dark start overlay — ZERO popup box */}
        {phase === 'ready' && (
          <div className="sb-veil">
            <div className="sb-kicker">
              <span className="sb-dot" style={{ background: '#d62839' }} />
              <span>SNOWBALL RANGE // 30S CHALLENGE</span>
            </div>

            <h3 className="sb-headline">雪夜打雪仗</h3>

            <p className="sb-lead">
              点击或轻触靶场投掷抛物线雪球（提前预判更易命中）。
              <br />
              连续命中触发 <strong>COMBO x2 / x3</strong>，达到 <strong>80 分</strong> 解锁「水晶雪花挂饰」，小心避开暴躁炭块。
            </p>

            <div className="sb-legend" aria-label="目标分值说明">
              <div className="sb-legend-cell">
                <LegendIconGingerbread />
                <div className="sb-legend-meta">
                  <span className="sb-legend-pts" style={{ color: '#f23f50' }}>
                    +15
                  </span>
                  <span className="sb-legend-name">圣诞姜饼人</span>
                </div>
              </div>

              <div className="sb-legend-cell">
                <LegendIconGift />
                <div className="sb-legend-meta">
                  <span className="sb-legend-pts" style={{ color: '#f4f7fb' }}>
                    +25
                  </span>
                  <span className="sb-legend-name">飞行礼盒</span>
                </div>
              </div>

              <div className="sb-legend-cell">
                <LegendIconBell />
                <div className="sb-legend-meta">
                  <span className="sb-legend-pts" style={{ color: '#1ee683' }}>
                    +40
                  </span>
                  <span className="sb-legend-name">翡翠铃铛</span>
                </div>
              </div>

              <div className="sb-legend-cell">
                <LegendIconCoal />
                <div className="sb-legend-meta">
                  <span className="sb-legend-pts" style={{ color: '#d62839' }}>
                    -10
                  </span>
                  <span className="sb-legend-name">暴躁炭块</span>
                </div>
              </div>
            </div>

            {bestScore > 0 && (
              <div className="sb-best-line">
                <span>BEST SCORE {bestScore}</span>
                {bestScore >= UNLOCK_SCORE && (
                  <span style={{ color: '#1ee683' }}>// 水晶雪花挂饰已解锁</span>
                )}
              </div>
            )}

            <div className="sb-cta-row">
              <button type="button" className="px-btn crimson sb-cta-btn" onClick={startGame}>
                开始打雪仗
              </button>
            </div>
            <div className="sb-kbd-hint">SPACE / ENTER · 开始挑战</div>
          </div>
        )}

        {/* Full-bleed transparent dark finish overlay — ZERO popup box */}
        {phase === 'finished' && summary && (
          <div className="sb-veil">
            {summary.isNewRecord ? (
              <div className="sb-record-banner" role="status">
                ★ NEW RECORD · 刷新最高纪录 ★
              </div>
            ) : (
              <div className="sb-kicker">
                <span className="sb-dot" style={{ background: '#d62839' }} />
                <span>TIME UP // 30 秒靶场结算</span>
              </div>
            )}

            <div className="sb-final-score">
              <span
                className="sb-final-num"
                style={{ color: summary.unlocked ? '#1ee683' : '#f4f7fb' }}
              >
                {summary.score}
              </span>
              <span className="sb-final-unit">PTS</span>
            </div>

            <div className="sb-metrics-strip">
              <div className="sb-metric-cell">
                <span className="sb-metric-label">HITS</span>
                <span className="sb-metric-val">{summary.hits}</span>
              </div>
              <div className="sb-metric-cell">
                <span className="sb-metric-label">ACCURACY</span>
                <span className="sb-metric-val">{accuracy}%</span>
              </div>
              <div className="sb-metric-cell">
                <span className="sb-metric-label">MAX COMBO</span>
                <span className="sb-metric-val">{summary.maxCombo}</span>
              </div>
              <div className="sb-metric-cell">
                <span className="sb-metric-label">BEST</span>
                <span className="sb-metric-val">{bestScore}</span>
              </div>
            </div>

            <div className="sb-unlock-line">
              <span
                className="sb-dot"
                style={{ background: summary.unlocked ? '#1ee683' : '#d62839' }}
              />
              <span style={{ color: summary.unlocked ? '#1ee683' : '#f4f7fb' }}>
                {summary.unlocked
                  ? '恭喜达到 80 分！已解锁「水晶雪花挂饰」，自动挂上客厅圣诞树'
                  : `距离解锁「水晶雪花挂饰」还差 ${Math.max(0, UNLOCK_SCORE - summary.score)} 分 · 连击狙击翡翠铃铛可拿高分`}
              </span>
            </div>

            <div className="sb-cta-row">
              <button type="button" className="px-btn crimson sb-cta-btn" onClick={startGame}>
                再来一局
              </button>
              <button
                type="button"
                className="px-btn ghost sb-cta-btn"
                data-sb-close="true"
                onClick={onClose}
              >
                返回小屋
              </button>
            </div>
            <div className="sb-kbd-hint">SPACE / ENTER · 快速重开</div>
          </div>
        )}
      </div>
    </FullscreenShell>
  );
};

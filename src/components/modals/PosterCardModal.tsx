import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { ORNAMENTS } from '../../data/friends';
import type { FriendLetter, SnowmanOutfit, StoryState } from '../../types';
import { assetUrl } from '../../utils/assetUrl';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface PosterCardModalProps {
  letter: FriendLetter;
  state: StoryState;
  onClose: () => void;
  onOpenGenerator: () => void;
  playSfx: (s: SfxName) => void;
}

const CANVAS_W = 800;
const CANVAS_H = 1040;

const SCARF_PALETTE: Record<
  SnowmanOutfit['scarf'],
  { main: string; stripe: string; dark: string }
> = {
  none: { main: 'transparent', stripe: 'transparent', dark: 'transparent' },
  red_stripe: { main: '#d62839', stripe: '#f4f7fb', dark: '#7a121e' },
  emerald_dragon: { main: '#1ee683', stripe: '#0b1812', dark: '#107847' },
  gold_knit: { main: '#146641', stripe: '#d62839', dark: '#0b3823' },
  ice_blue: { main: '#7cc6f5', stripe: '#f4f7fb', dark: '#2d6894' },
  valorant_pink: { main: '#ff4655', stripe: '#10141c', dark: '#941a26' },
};

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const chars = Array.from(text.trim());
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    if (ch === '\n') {
      if (current) {
        lines.push(current);
        current = '';
        if (lines.length === maxLines) {
          const remaining = chars.slice(i + 1).join('').trim();
          if (remaining.length > 0) {
            const last = lines[maxLines - 1];
            lines[maxLines - 1] =
              last.length > 1 ? `${last.slice(0, last.length - 1)}…` : `${last}…`;
          }
          return lines;
        }
      }
      continue;
    }
    const next = current + ch;
    if (ctx.measureText(next).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] =
          last.length > 1 ? `${last.slice(0, last.length - 1)}…` : `${last}…`;
        return lines;
      }
    } else {
      current = next;
    }
  }

  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] =
        last.length > 1 ? `${last.slice(0, last.length - 1)}…` : `${last}…`;
    }
  }

  return lines.length > 0 ? lines : [''];
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const chars = Array.from(text);
  let out = '';
  for (const ch of chars) {
    if (ctx.measureText(`${out}${ch}…`).width > maxWidth) break;
    out += ch;
  }
  return `${out}…`;
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  family: string,
  maxPx: number,
  minPx: number,
  maxWidth: number
): number {
  let size = maxPx;
  while (size > minPx) {
    ctx.font = `700 ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  ctx.font = `700 ${size}px ${family}`;
  return size;
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('PNG blob encoding failed'));
      }
    }, 'image/png');
  });
}

/**
 * Draws a crisp 16-bit pixel pine silhouette (strictly pine green + snow white, zero brown).
 */
function drawNoirPixelPine(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  leafColor: string,
  snowColor: string
) {
  const r = (dx: number, dy: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(cx + dx * scale, baseY + dy * scale, w * scale, h * scale);
  };
  r(-1, -3, 2, 3, '#151a24');
  r(-6, -6, 12, 3, leafColor);
  r(-5, -9, 10, 3, leafColor);
  r(-4, -12, 8, 3, leafColor);
  r(-2, -15, 4, 3, leafColor);
  r(-1, -17, 2, 2, snowColor);
  r(-3, -12, 6, 1, snowColor);
  r(-4, -9, 8, 1, snowColor);
  r(-5, -6, 10, 1, snowColor);
}

/**
 * Crisp 46x62 logical pixel snowman renderer matching `PixelSnowman.tsx`.
 * Uses `/assets/v3/snowman_base.png` when loaded, with a sharp 16-bit pixel fallback
 * while loading, then renders exact outfit overlays in the Noir Christmas palette.
 */
function drawNoirSnowman(
  ctx: CanvasRenderingContext2D,
  outfit: SnowmanOutfit,
  baseImg: HTMLImageElement | null,
  originX: number,
  originY: number,
  scale: number
) {
  const px = (x: number, y: number, w: number, h: number, fill: string, alpha = 1) => {
    if (alpha < 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.fillRect(originX + x * scale, originY + y * scale, w * scale, h * scale);
      ctx.restore();
    } else {
      ctx.fillStyle = fill;
      ctx.fillRect(originX + x * scale, originY + y * scale, w * scale, h * scale);
    }
  };

  // Subtle grounded pixel shadow on snow hill
  px(10, 59, 26, 2, '#07090d', 0.24);
  px(13, 61, 20, 1, '#07090d', 0.16);

  // Base snowman sprite (`/assets/v3/snowman_base.png` or crisp pixel fallback)
  if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
    // Matches PixelSnowman.tsx: left: 11%, bottom: 0%, width: 78%, height: 87%, objectFit: contain
    const boxX = originX + 46 * 0.11 * scale;
    const boxY = originY + 62 * 0.13 * scale;
    const boxW = 46 * 0.78 * scale;
    const boxH = 62 * 0.87 * scale;

    const imgAspect = baseImg.naturalWidth / baseImg.naturalHeight;
    const boxAspect = boxW / boxH;
    let drawW = boxW;
    let drawH = boxH;
    let drawX = boxX;
    let drawY = boxY;

    if (imgAspect < boxAspect) {
      drawH = boxH;
      drawW = boxH * imgAspect;
      drawX = boxX + (boxW - drawW) / 2;
    } else {
      drawW = boxW;
      drawH = boxW / imgAspect;
      drawY = boxY + (boxH - drawH) / 2;
    }

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      baseImg,
      Math.round(drawX),
      Math.round(drawY),
      Math.round(drawW),
      Math.round(drawH)
    );
  } else {
    // Clean 16-bit pixel fallback in exact 46x62 coordinates while image loads
    // Bottom snowball
    px(13, 39, 20, 20, '#0e121c');
    px(10, 42, 26, 14, '#0e121c');
    px(14, 41, 18, 16, '#f4f7fb');
    px(12, 43, 22, 12, '#f4f7fb');
    px(12, 52, 22, 3, '#cbd8eb');
    px(14, 55, 18, 2, '#b6c7df');
    // Middle snowball
    px(15, 26, 16, 15, '#0e121c');
    px(13, 28, 20, 11, '#0e121c');
    px(16, 28, 14, 11, '#f4f7fb');
    px(15, 30, 16, 7, '#f4f7fb');
    px(15, 36, 16, 3, '#cbd8eb');
    // Head snowball
    px(16, 11, 14, 15, '#0e121c');
    px(14, 13, 18, 11, '#0e121c');
    px(17, 13, 12, 11, '#ffffff');
    px(16, 14, 14, 9, '#ffffff');
    px(16, 22, 14, 2, '#d5e1f0');
  }

  const sc = SCARF_PALETTE[outfit.scarf];

  // ===== ARMS =====
  if (outfit.arms === 'twigs') {
    px(6, 30, 7, 2, '#0e121c');
    px(7, 30, 6, 1, '#394356');
    px(3, 28, 4, 2, '#0e121c');
    px(4, 28, 3, 1, '#394356');
    px(4, 26, 2, 3, '#0e121c');

    px(33, 30, 7, 2, '#0e121c');
    px(33, 30, 6, 1, '#394356');
    px(39, 28, 4, 2, '#0e121c');
    px(39, 28, 3, 1, '#394356');
    px(40, 26, 2, 3, '#0e121c');
  } else if (outfit.arms === 'mittens') {
    px(6, 31, 7, 2, '#0e121c');
    px(2, 28, 6, 6, '#0e121c');
    px(3, 29, 4, 4, '#d62839');
    px(6, 30, 2, 2, '#f4f7fb');

    px(33, 31, 7, 2, '#0e121c');
    px(38, 28, 6, 6, '#0e121c');
    px(39, 29, 4, 4, '#d62839');
    px(38, 30, 2, 2, '#f4f7fb');
  } else if (outfit.arms === 'broom') {
    px(6, 31, 7, 2, '#0e121c');
    px(33, 31, 9, 2, '#0e121c');
    px(40, 18, 3, 40, '#0e121c');
    px(41, 19, 1, 38, '#536078');
    px(37, 13, 9, 6, '#0e121c');
    px(38, 14, 7, 4, '#146641');
    px(39, 14, 5, 2, '#1ee683');
    px(38, 18, 7, 1, '#d62839');
  } else if (outfit.arms === 'wand') {
    px(6, 31, 7, 2, '#0e121c');
    px(33, 31, 8, 2, '#0e121c');
    px(40, 20, 3, 18, '#0e121c');
    px(41, 21, 1, 16, '#f4f7fb');
    px(41, 23, 1, 2, '#d62839');
    px(41, 27, 1, 2, '#d62839');
    px(41, 31, 1, 2, '#d62839');
    px(39, 17, 5, 5, '#0e121c');
    px(40, 18, 3, 3, '#f4f7fb');
    px(41, 19, 1, 1, '#1ee683');
  }

  // ===== EYES =====
  if (outfit.eyes === 'coal') {
    px(19, 16, 2, 2, '#0e121c');
    px(25, 16, 2, 2, '#0e121c');
    px(19, 16, 1, 1, '#f4f7fb');
    px(25, 16, 1, 1, '#f4f7fb');
  } else if (outfit.eyes === 'happy') {
    px(18, 17, 3, 1, '#0e121c');
    px(19, 16, 1, 1, '#0e121c');
    px(25, 17, 3, 1, '#0e121c');
    px(26, 16, 1, 1, '#0e121c');
  } else if (outfit.eyes === 'side_eye') {
    px(18, 15, 4, 4, '#0e121c');
    px(19, 16, 1, 2, '#f4f7fb');
    px(24, 15, 4, 4, '#0e121c');
    px(25, 16, 1, 2, '#f4f7fb');
  } else if (outfit.eyes === 'sunglasses') {
    px(16, 15, 14, 2, '#0e121c');
    px(17, 15, 5, 4, '#0e121c');
    px(24, 15, 5, 4, '#0e121c');
    px(18, 16, 2, 1, '#1ee683');
    px(25, 16, 2, 1, '#1ee683');
  } else if (outfit.eyes === 'starry') {
    px(19, 15, 2, 3, '#0e121c');
    px(19, 16, 1, 1, '#d62839');
    px(25, 15, 2, 3, '#0e121c');
    px(25, 16, 1, 1, '#1ee683');
  }

  // Minimal pixel smile
  px(20, 21, 1, 1, '#0e121c');
  px(21, 22, 4, 1, '#0e121c');
  px(25, 21, 1, 1, '#0e121c');

  // ===== NOSE =====
  if (outfit.nose === 'carrot') {
    px(22, 18, 6, 3, '#0e121c');
    px(23, 19, 4, 1, '#f23f50');
    px(27, 19, 2, 1, '#d62839');
  } else if (outfit.nose === 'button') {
    px(21, 18, 4, 3, '#0e121c');
    px(22, 19, 2, 1, '#d62839');
  } else if (outfit.nose === 'pinecone') {
    px(21, 18, 4, 3, '#0e121c');
    px(22, 19, 2, 1, '#146641');
  } else if (outfit.nose === 'chili') {
    px(22, 18, 7, 2, '#0e121c');
    px(23, 19, 5, 1, '#f23f50');
    px(22, 19, 1, 1, '#1ee683');
  }

  // ===== SCARF =====
  if (outfit.scarf !== 'none') {
    px(15, 23, 16, 5, '#0e121c');
    px(16, 24, 14, 3, sc.main);
    px(18, 24, 2, 3, sc.stripe);
    px(23, 24, 2, 3, sc.stripe);
    px(27, 24, 2, 3, sc.stripe);
    px(16, 26, 14, 1, sc.dark);
    px(25, 27, 6, 8, '#0e121c');
    px(26, 27, 4, 7, sc.main);
    px(26, 29, 4, 1, sc.stripe);
    px(26, 32, 4, 1, sc.stripe);
    px(26, 34, 1, 2, sc.stripe);
    px(29, 34, 1, 2, sc.stripe);
  }

  // ===== ACCESSORIES =====
  if (outfit.accessory === 'buttons') {
    px(22, 31, 2, 2, '#0e121c');
    px(22, 37, 2, 2, '#0e121c');
    px(22, 45, 2, 2, '#0e121c');
  } else if (outfit.accessory === 'bowtie') {
    px(19, 28, 8, 4, '#0e121c');
    px(20, 29, 2, 2, '#d62839');
    px(24, 29, 2, 2, '#d62839');
    px(22, 29, 2, 2, '#f4f7fb');
  } else if (outfit.accessory === 'medal') {
    px(20, 29, 6, 7, '#0e121c');
    px(21, 30, 4, 2, '#d62839');
    px(21, 32, 4, 3, '#1ee683');
    px(22, 33, 2, 1, '#f4f7fb');
  } else if (outfit.accessory === 'headset') {
    px(14, 10, 18, 2, '#0e121c');
    px(13, 14, 4, 6, '#0e121c');
    px(14, 15, 2, 4, '#1ee683');
    px(29, 14, 4, 6, '#0e121c');
    px(30, 15, 2, 4, '#ff4655');
  }

  // ===== HATS =====
  if (outfit.hat === 'santa') {
    px(15, 9, 16, 4, '#0e121c');
    px(16, 10, 14, 2, '#f4f7fb');
    px(17, 4, 12, 6, '#0e121c');
    px(18, 5, 10, 5, '#d62839');
    px(26, 6, 5, 4, '#0e121c');
    px(27, 7, 3, 2, '#d62839');
    px(29, 8, 4, 4, '#0e121c');
    px(30, 9, 2, 2, '#f4f7fb');
  } else if (outfit.hat === 'tophat') {
    px(13, 9, 20, 3, '#0e121c');
    px(17, 2, 12, 8, '#0e121c');
    px(18, 3, 10, 5, '#1d2433');
    px(18, 8, 10, 2, '#d62839');
    px(19, 4, 2, 4, '#3a455e');
  } else if (outfit.hat === 'beanie') {
    px(15, 9, 16, 4, '#0e121c');
    px(16, 10, 14, 2, '#f4f7fb');
    px(17, 5, 12, 5, '#0e121c');
    px(18, 6, 10, 4, '#146641');
    px(20, 6, 2, 4, '#d62839');
    px(24, 6, 2, 4, '#d62839');
    px(20, 2, 6, 4, '#0e121c');
    px(21, 3, 4, 2, '#f4f7fb');
  } else if (outfit.hat === 'dragon_cap') {
    px(15, 9, 16, 4, '#0e121c');
    px(17, 5, 12, 5, '#0e121c');
    px(18, 6, 10, 4, '#141e1a');
    px(20, 7, 6, 3, '#1ee683');
    px(22, 8, 2, 1, '#07090d');
    px(20, 2, 6, 4, '#0e121c');
    px(21, 3, 4, 2, '#1ee683');
  } else if (outfit.hat === 'crown') {
    px(16, 4, 14, 7, '#0e121c');
    px(17, 5, 2, 5, '#f4f7fb');
    px(22, 4, 2, 6, '#f4f7fb');
    px(27, 5, 2, 5, '#f4f7fb');
    px(17, 8, 12, 2, '#d62839');
    px(22, 8, 2, 2, '#1ee683');
  }
}

/**
 * Draws a razor-sharp pixel checkmark inside a square checkbox.
 */
function drawPixelCheckmark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 4, y + 11, 3, 3);
  ctx.fillRect(x + 7, y + 14, 3, 3);
  ctx.fillRect(x + 10, y + 11, 3, 3);
  ctx.fillRect(x + 13, y + 8, 3, 3);
  ctx.fillRect(x + 16, y + 5, 3, 3);
}

function drawNoirPosterCanvas(
  ctx: CanvasRenderingContext2D,
  letter: FriendLetter,
  state: StoryState,
  snowmanBaseImg: HTMLImageElement | null
) {
  const rand = createSeededRandom(20261225);
  ctx.imageSmoothingEnabled = false;

  // ===== 1. PURE #07090d MIDNIGHT BACKDROP + PIXEL STARS & SNOW =====
  ctx.fillStyle = '#07090d';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Crisp pixel stars in upper night sky
  for (let i = 0; i < 64; i += 1) {
    const sx = Math.floor(34 + rand() * (CANVAS_W - 68));
    const sy = Math.floor(34 + rand() * 340);
    const bright = rand();
    if (bright > 0.88) {
      ctx.fillStyle = '#f4f7fb';
      ctx.fillRect(sx, sy - 4, 2, 10);
      ctx.fillRect(sx - 4, sy, 10, 2);
      ctx.fillStyle = i % 2 === 0 ? '#1ee683' : '#d62839';
      ctx.fillRect(sx, sy, 2, 2);
    } else {
      const sz = bright > 0.55 ? 2 : 1;
      ctx.fillStyle =
        bright > 0.72
          ? 'rgba(244, 247, 251, 0.78)'
          : 'rgba(144, 156, 176, 0.45)';
      ctx.fillRect(sx, sy, sz, sz);
    }
  }

  // Falling white pixel snow across the poster
  for (let i = 0; i < 88; i += 1) {
    const x = Math.floor(32 + rand() * (CANVAS_W - 64));
    const y = Math.floor(32 + rand() * (CANVAS_H - 64));
    const size = rand() > 0.76 ? 4 : 2;
    const alpha = 0.16 + rand() * 0.48;
    ctx.fillStyle = `rgba(244, 247, 251, ${alpha.toFixed(2)})`;
    ctx.fillRect(x, y, size, size);
  }

  // ===== 2. SHARP CRIMSON (#d62839) & PINE-GREEN (#146641) DOUBLE GEOMETRIC BORDER =====
  ctx.strokeStyle = '#d62839';
  ctx.lineWidth = 3;
  ctx.strokeRect(16.5, 16.5, CANVAS_W - 33, CANVAS_H - 33);

  ctx.strokeStyle = '#146641';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(26.5, 26.5, CANVAS_W - 53, CANVAS_H - 53);

  // Geometric pixel corner registration ticks
  const corners: [number, number][] = [
    [26, 26],
    [CANVAS_W - 26, 26],
    [26, CANVAS_H - 26],
    [CANVAS_W - 26, CANVAS_H - 26],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = '#f4f7fb';
    ctx.fillRect(cx - 5, cy - 1, 10, 2);
    ctx.fillRect(cx - 1, cy - 5, 2, 10);
    ctx.fillStyle = '#d62839';
    ctx.fillRect(cx - 2, cy - 2, 4, 4);
  }

  // ===== 3. HEADER HEADLINE & CRIMSON RECIPIENT RIBBON =====
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#909cb0';
  ctx.font = '700 11px "Silkscreen", "Courier New", monospace';
  ctx.fillText('SNOW CABIN ARCHIVE · NOIR CHRISTMAS EDITION', CANVAS_W / 2, 58, 696);

  // Bold Snow-White Headline: MERRY CHRISTMAS // 2026 (auto-fitted so Silkscreen never clips border)
  ctx.fillStyle = '#f4f7fb';
  const headlineText = 'MERRY CHRISTMAS // 2026';
  fitFontSize(ctx, headlineText, '"Silkscreen", "Courier New", monospace', 30, 20, 692);
  ctx.fillText(headlineText, CANVAS_W / 2, 100, 696);

  // Sharp hairline rule with emerald center pip
  ctx.fillStyle = 'rgba(244, 247, 251, 0.22)';
  ctx.fillRect(46, 128, 708, 1);
  ctx.fillStyle = '#d62839';
  ctx.fillRect(46, 127, 84, 3);
  ctx.fillStyle = '#1ee683';
  ctx.fillRect(CANVAS_W - 130, 127, 84, 3);

  // Crimson recipient ribbon
  const recipientRaw = `TO · ${letter.nickname || letter.name}`;
  ctx.font = '700 16px "Noto Serif SC", Georgia, serif';
  const recipientLabel = truncateText(ctx, recipientRaw, 460);
  const ribBadgeW = Math.min(520, Math.max(240, ctx.measureText(recipientLabel).width + 56));
  const ribBadgeX = Math.round((CANVAS_W - ribBadgeW) / 2);
  const ribBadgeY = 146;
  const ribBadgeH = 38;

  // Geometric ribbon notched tails
  ctx.fillStyle = '#7a121e';
  ctx.fillRect(ribBadgeX - 14, ribBadgeY + 6, 14, ribBadgeH - 12);
  ctx.fillRect(ribBadgeX + ribBadgeW, ribBadgeY + 6, 14, ribBadgeH - 12);
  ctx.fillStyle = '#07090d';
  ctx.fillRect(ribBadgeX - 14, ribBadgeY + 15, 6, 8);
  ctx.fillRect(ribBadgeX + ribBadgeW + 8, ribBadgeY + 15, 6, 8);

  // Solid Christmas Crimson ribbon face
  ctx.fillStyle = '#d62839';
  ctx.fillRect(ribBadgeX, ribBadgeY, ribBadgeW, ribBadgeH);
  ctx.fillStyle = '#f4f7fb';
  ctx.fillRect(ribBadgeX + 10, ribBadgeY + 16, 6, 6);
  ctx.fillRect(ribBadgeX + ribBadgeW - 16, ribBadgeY + 16, 6, 6);

  ctx.fillStyle = '#f4f7fb';
  ctx.fillText(recipientLabel, CANVAS_W / 2, ribBadgeY + ribBadgeH / 2 + 1, ribBadgeW - 44);

  // ===== 4. MAIN TWO-COLUMN EDITORIAL SPLIT (y = 208 .. 646) =====
  const splitTop = 208;
  const splitH = 438;

  // --- LEFT COLUMN: CUSTOM SNOWMAN ON CRISP WHITE SNOW HILL ---
  const leftX = 46;
  const leftW = 332;

  ctx.save();
  ctx.beginPath();
  ctx.rect(leftX, splitTop, leftW, splitH);
  ctx.clip();

  // Deep midnight portrait sky
  ctx.fillStyle = '#0b0f17';
  ctx.fillRect(leftX, splitTop, leftW, splitH);

  // Crisp pixel crescent moon in Snow White
  ctx.fillStyle = '#f4f7fb';
  ctx.fillRect(leftX + 30, splitTop + 28, 22, 22);
  ctx.fillRect(leftX + 26, splitTop + 32, 30, 14);
  ctx.fillRect(leftX + 30, splitTop + 24, 14, 30);
  ctx.fillStyle = '#0b0f17';
  ctx.fillRect(leftX + 38, splitTop + 26, 20, 20);
  ctx.fillRect(leftX + 42, splitTop + 30, 18, 14);

  // Tiny crisp stars inside snowman portrait
  for (let i = 0; i < 20; i += 1) {
    const sx = leftX + 16 + Math.floor(rand() * (leftW - 32));
    const sy = splitTop + 16 + Math.floor(rand() * 210);
    ctx.fillStyle = i % 5 === 0 ? '#1ee683' : '#f4f7fb';
    ctx.fillRect(sx, sy, i % 4 === 0 ? 3 : 2, i % 4 === 0 ? 3 : 2);
  }

  // Distant pine trees in strict Pine Green + Snow White
  drawNoirPixelPine(ctx, leftX + 54, splitTop + 332, 4, '#146641', '#f4f7fb');
  drawNoirPixelPine(ctx, leftX + 282, splitTop + 336, 4, '#0a3824', '#f4f7fb');
  drawNoirPixelPine(ctx, leftX + 312, splitTop + 346, 3, '#146641', '#d3dfee');

  // Crisp Snow-White snow hill (clean geometric ridge, zero tan!)
  ctx.beginPath();
  ctx.moveTo(leftX - 8, splitTop + 338);
  ctx.quadraticCurveTo(
    leftX + leftW * 0.5,
    splitTop + 300,
    leftX + leftW + 8,
    splitTop + 342
  );
  ctx.lineTo(leftX + leftW + 8, splitTop + splitH + 8);
  ctx.lineTo(leftX - 8, splitTop + splitH + 8);
  ctx.closePath();
  ctx.fillStyle = '#f4f7fb';
  ctx.fill();

  // Cool foreground snow shelf
  ctx.beginPath();
  ctx.moveTo(leftX - 8, splitTop + 378);
  ctx.quadraticCurveTo(
    leftX + leftW * 0.38,
    splitTop + 358,
    leftX + leftW + 8,
    splitTop + 386
  );
  ctx.lineTo(leftX + leftW + 8, splitTop + splitH + 8);
  ctx.lineTo(leftX - 8, splitTop + splitH + 8);
  ctx.closePath();
  ctx.fillStyle = '#dde6f2';
  ctx.fill();

  // User's customized snowman (46x62 logical grid @ scale 5 = 230x310)
  const snowmanScale = 5;
  const snowmanX = leftX + Math.round((leftW - 46 * snowmanScale) / 2);
  const snowmanY = splitTop + 76;
  drawNoirSnowman(ctx, state.snowmanOutfit, snowmanBaseImg, snowmanX, snowmanY, snowmanScale);

  // Falling snow flakes inside portrait
  for (let i = 0; i < 20; i += 1) {
    const fx = leftX + 12 + Math.floor(rand() * (leftW - 24));
    const fy = splitTop + 14 + Math.floor(rand() * (splitH - 64));
    ctx.fillStyle = 'rgba(244, 247, 251, 0.72)';
    ctx.fillRect(fx, fy, i % 4 === 0 ? 4 : 2, i % 4 === 0 ? 4 : 2);
  }

  // Bottom sharp monochrome caption bar inside snowman frame
  ctx.fillStyle = '#10141c';
  ctx.fillRect(leftX, splitTop + splitH - 36, leftW, 36);
  ctx.fillStyle = '#d62839';
  ctx.fillRect(leftX, splitTop + splitH - 36, 4, 36);
  ctx.fillStyle = '#f4f7fb';
  ctx.textAlign = 'left';
  ctx.font = '700 13px "Noto Serif SC", Georgia, serif';
  ctx.fillText('专属定制雪人', leftX + 16, splitTop + splitH - 17.5);
  ctx.fillStyle = '#909cb0';
  ctx.textAlign = 'right';
  ctx.font = '700 10.5px "Silkscreen", "Courier New", monospace';
  ctx.fillText('ACT 01 // SYNC', leftX + leftW - 14, splitTop + splitH - 17.5);

  ctx.restore();

  // Sharp hairline border around snowman portrait
  ctx.strokeStyle = 'rgba(244, 247, 251, 0.24)';
  ctx.lineWidth = 1;
  ctx.strokeRect(leftX + 0.5, splitTop + 0.5, leftW - 1, splitH - 1);

  // --- RIGHT COLUMN: 7-ORNAMENT CHECKLIST ---
  const rightX = 402;
  const rightW = 352;
  const unlockedCount = ORNAMENTS.filter((o) =>
    state.unlockedOrnaments.includes(o.id)
  ).length;
  const allCollected = unlockedCount === ORNAMENTS.length;

  // Checklist Header
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4f7fb';
  ctx.font = '700 17px "Noto Serif SC", Georgia, serif';
  ctx.fillText('大圣诞树收集清单', rightX, splitTop + 14);

  ctx.textAlign = 'right';
  ctx.fillStyle = allCollected ? '#1ee683' : '#f4f7fb';
  ctx.font = '700 16px "Silkscreen", "Courier New", monospace';
  ctx.fillText(
    `${String(unlockedCount).padStart(2, '0')} / ${String(ORNAMENTS.length).padStart(2, '0')}`,
    rightX + rightW,
    splitTop + 14
  );

  // Thin crisp crimson-to-emerald progress bar
  const barY = splitTop + 34;
  ctx.fillStyle = 'rgba(244, 247, 251, 0.12)';
  ctx.fillRect(rightX, barY, rightW, 4);
  if (unlockedCount > 0) {
    const fillW = Math.round((rightW * unlockedCount) / ORNAMENTS.length);
    const barGrad = ctx.createLinearGradient(rightX, barY, rightX + rightW, barY);
    barGrad.addColorStop(0, '#d62839');
    barGrad.addColorStop(0.55, '#146641');
    barGrad.addColorStop(1, '#1ee683');
    ctx.fillStyle = barGrad;
    ctx.fillRect(rightX, barY, fillW, 4);
  }

  // 7 Ornament Rows (hairline divided, crisp emerald checkmarks vs #465066 locked)
  const rowStartY = splitTop + 56;
  const rowH = 54;

  ORNAMENTS.forEach((orn, idx) => {
    const unlocked = state.unlockedOrnaments.includes(orn.id);
    const ry = rowStartY + idx * rowH;

    // Hairline bottom divider
    ctx.fillStyle = 'rgba(244, 247, 251, 0.14)';
    ctx.fillRect(rightX, ry + rowH - 1, rightW, 1);

    // Square pixel checkbox (22x22)
    const boxSize = 22;
    const boxY = ry + Math.round((rowH - boxSize) / 2);
    if (unlocked) {
      ctx.fillStyle = '#0a3824';
      ctx.fillRect(rightX, boxY, boxSize, boxSize);
      ctx.strokeStyle = '#1ee683';
      ctx.lineWidth = 2;
      ctx.strokeRect(rightX + 1, boxY + 1, boxSize - 2, boxSize - 2);
      drawPixelCheckmark(ctx, rightX, boxY, '#1ee683');
    } else {
      ctx.strokeStyle = '#465066';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rightX + 0.75, boxY + 0.75, boxSize - 1.5, boxSize - 1.5);
    }

    // Index + Ornament Name
    ctx.textAlign = 'left';
    ctx.font = '700 10.5px "Silkscreen", "Courier New", monospace';
    ctx.fillStyle = unlocked ? '#1ee683' : '#465066';
    ctx.fillText(String(idx + 1).padStart(2, '0'), rightX + 34, ry + rowH / 2 + 1);

    ctx.font = '700 14.5px "Noto Serif SC", Georgia, serif';
    ctx.fillStyle = unlocked ? '#f4f7fb' : '#465066';
    const ornLabel = truncateText(ctx, orn.name, rightW - 62 - 104);
    ctx.fillText(ornLabel, rightX + 62, ry + rowH / 2 + 1, rightW - 62 - 102);

    // Right status indicator
    ctx.textAlign = 'right';
    ctx.font = '700 10.5px "Silkscreen", "Courier New", monospace';
    ctx.fillStyle = unlocked ? '#1ee683' : '#465066';
    ctx.fillText(unlocked ? 'UNLOCKED' : 'LOCKED', rightX + rightW, ry + rowH / 2 + 1, 96);
  });

  // ===== 5. SCOREBOARD STRIP ON #10141c (y = 668 .. 802) =====
  const scoreHeaderY = 678;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#909cb0';
  ctx.font = '700 11px "Silkscreen", "Courier New", monospace';
  ctx.fillText('ARCADE SCOREBOARD // 冬夜街机战绩', 46, scoreHeaderY, 408);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f4f7fb';
  ctx.font = '700 11px "Silkscreen", "Courier New", monospace';
  ctx.fillText(`FIREWORKS LAUNCHED · ${state.fireworksLaunched}`, 754, scoreHeaderY, 280);

  const stripX = 46;
  const stripY = 698;
  const stripW = 708;
  const stripH = 104;
  ctx.fillStyle = '#10141c';
  ctx.fillRect(stripX, stripY, stripW, stripH);
  ctx.strokeStyle = 'rgba(244, 247, 251, 0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(stripX + 0.5, stripY + 0.5, stripW - 1, stripH - 1);

  const scoreItems = [
    { label: '打雪仗', score: state.highScores.snowball, accent: '#f4f7fb' },
    { label: '姜饼烘焙', score: state.highScores.gingerbread, accent: '#d62839' },
    { label: '像素练枪', score: state.highScores.aimLab, accent: '#1ee683' },
    { label: '烟囱空投', score: state.highScores.chimney, accent: '#146641' },
  ];

  const colW = stripW / 4;
  scoreItems.forEach((item, idx) => {
    const cx = stripX + idx * colW;

    // Vertical hairline between columns
    if (idx > 0) {
      ctx.fillStyle = 'rgba(244, 247, 251, 0.14)';
      ctx.fillRect(cx, stripY + 12, 1, stripH - 24);
    }

    // Crisp 3px top accent bar per cell
    ctx.fillStyle = item.score > 0 ? item.accent : '#252d3c';
    ctx.fillRect(cx + 18, stripY + 10, colW - 36, 3);

    // Label
    ctx.textAlign = 'center';
    ctx.fillStyle = '#909cb0';
    ctx.font = '700 13px "Noto Serif SC", Georgia, serif';
    ctx.fillText(item.label, cx + colW / 2, stripY + 34, colW - 20);

    // Crisp white monospace score
    if (item.score > 0) {
      ctx.fillStyle = '#f4f7fb';
      ctx.font = '700 28px "Silkscreen", "Courier New", monospace';
      ctx.fillText(String(item.score), cx + colW / 2, stripY + 70, colW - 24);

      ctx.fillStyle = item.accent === '#146641' ? '#1ee683' : item.accent;
      ctx.font = '700 10px "Silkscreen", "Courier New", monospace';
      ctx.fillText('BEST PTS', cx + colW / 2, stripY + 92, colW - 20);
    } else {
      ctx.fillStyle = '#465066';
      ctx.font = '700 22px "Silkscreen", "Courier New", monospace';
      ctx.fillText('--', cx + colW / 2, stripY + 69, colW - 24);

      ctx.fillStyle = '#465066';
      ctx.font = '700 10px "Silkscreen", "Courier New", monospace';
      ctx.fillText('UNPLAYED', cx + colW / 2, stripY + 92, colW - 20);
    }
  });

  // ===== 6. BOTTOM SNOW-WHITE (#f4f7fb) PAPER FOOTER STRIP (y = 824 .. 994) =====
  const footX = 46;
  const footY = 824;
  const footW = 708;
  const footH = 170;

  ctx.fillStyle = '#f4f7fb';
  ctx.fillRect(footX, footY, footW, footH);

  // Bold Christmas Crimson + Pine Green editorial top edge
  ctx.fillStyle = '#d62839';
  ctx.fillRect(footX, footY, footW, 4);
  ctx.fillStyle = '#146641';
  ctx.fillRect(footX, footY, 54, 4);

  // Finale Wish in bold ink-black serif
  ctx.textAlign = 'center';
  ctx.fillStyle = '#07090d';
  ctx.font = '700 21px "Noto Serif SC", Georgia, serif';
  const wishLines = wrapCanvasText(ctx, `“${letter.finaleWish}”`, footW - 72, 2);
  const wishStartY = wishLines.length === 1 ? footY + 62 : footY + 48;
  wishLines.forEach((line, idx) => {
    ctx.fillText(line, CANVAS_W / 2, wishStartY + idx * 32, footW - 64);
  });

  // Ink hairline inside paper footer
  ctx.fillStyle = 'rgba(7, 9, 13, 0.16)';
  ctx.fillRect(footX + 26, footY + 114, footW - 52, 1);

  // Sharp Crimson Stamp: DEC 25 · 2026 (generous padding so pixel font never clips border)
  const stampW = 184;
  const stampH = 30;
  const stampX = footX + footW - stampW - 26;
  const stampY = footY + 127;

  // Signature on left (computed dynamically against stampX to guarantee zero collision)
  const sigMaxW = Math.max(180, stampX - (footX + 26) - 18);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#07090d';
  ctx.font = '700 14px "Noto Serif SC", Georgia, serif';
  const sigText = truncateText(ctx, `—— ${letter.signature}`, sigMaxW);
  ctx.fillText(sigText, footX + 26, footY + 142, sigMaxW);

  ctx.strokeStyle = '#d62839';
  ctx.lineWidth = 2;
  ctx.strokeRect(stampX + 1, stampY + 1, stampW - 2, stampH - 2);
  ctx.fillStyle = '#d62839';
  ctx.fillRect(stampX + 10, stampY + 12, 6, 6);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d62839';
  ctx.font = '700 12px "Silkscreen", "Courier New", monospace';
  ctx.fillText(
    'DEC 25 · 2026',
    stampX + 22 + (stampW - 30) / 2,
    stampY + stampH / 2 + 1,
    stampW - 32
  );
}

interface PosterStatusNote {
  tone: 'emerald' | 'crimson';
  text: string;
}

export const PosterCardModal: FC<PosterCardModalProps> = ({
  letter,
  state,
  onClose,
  onOpenGenerator,
  playSfx,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snowmanImgRef = useRef<HTMLImageElement | null>(null);
  const [statusNote, setStatusNote] = useState<PosterStatusNote | null>(null);
  const [copying, setCopying] = useState(false);

  const renderPoster = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawNoirPosterCanvas(ctx, letter, state, snowmanImgRef.current);
  }, [letter, state]);

  // Load `/assets/v3/snowman_base.png` for exact Canvas compositing
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      snowmanImgRef.current = img;
      renderPoster();
    };
    img.src = assetUrl('assets/v3/snowman_base.png');
    return () => {
      active = false;
    };
  }, [renderPoster]);

  // Initial render + re-render once web fonts finish loading
  useEffect(() => {
    renderPoster();
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) renderPoster();
      });
    }
    return () => {
      active = false;
    };
  }, [renderPoster]);

  useEffect(() => {
    if (!statusNote) return;
    const timer = window.setTimeout(() => setStatusNote(null), 3800);
    return () => window.clearTimeout(timer);
  }, [statusNote]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playSfx('globe_chime');
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'christmas_memory_card.png';
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setStatusNote({
        tone: 'emerald',
        text: '已导出 800×1040 高清 PNG 明信片 (christmas_memory_card.png)',
      });
    } catch {
      setStatusNote({
        tone: 'crimson',
        text: '浏览器拦截了自动下载，请右键左侧海报选择图片另存为 PNG',
      });
    }
  };

  const handleCopyImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas || copying) return;

    const supportsImageClipboard =
      typeof navigator !== 'undefined' &&
      typeof navigator.clipboard?.write === 'function' &&
      typeof ClipboardItem !== 'undefined';

    if (!supportsImageClipboard) {
      playSfx('ui_click');
      setStatusNote({
        tone: 'crimson',
        text: '当前浏览器不支持一键复制图片（需 HTTPS 或现代桌面浏览器），请点击「下载高清明信片 (PNG)」或右键/长按海报保存。',
      });
      return;
    }

    setCopying(true);
    try {
      const blob = await canvasToPngBlob(canvas);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      playSfx('globe_chime');
      setStatusNote({
        tone: 'emerald',
        text: '已复制 800×1040 高清海报图片到剪贴板，可直接粘贴发给好友！',
      });
    } catch {
      playSfx('ui_click');
      setStatusNote({
        tone: 'crimson',
        text: '浏览器拦截了图片剪贴板写入权限，请点击「下载高清明信片 (PNG)」或右键/长按左侧海报另存为图片。',
      });
    } finally {
      setCopying(false);
    }
  };

  const unlockedCount = ORNAMENTS.filter((o) =>
    state.unlockedOrnaments.includes(o.id)
  ).length;

  return (
    <FullscreenShell
      title="圣诞雪夜纪念明信片"
      subtitle="实时生成 800×1040 高清黑白红绿圣诞海报，支持下载或一键复制图片"
      accent="red"
      onClose={onClose}
    >
      <style>{`
        .poster-fs-stage {
          flex: 1;
          min-height: 100%;
          width: 100%;
          background: #07090d;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
          padding: clamp(20px, 4vh, 44px) clamp(16px, 4vw, 48px);
        }
        .poster-fs-grid {
          width: 100%;
          max-width: 1140px;
          margin: auto 0;
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) 1px minmax(0, 0.95fr);
          gap: 0 clamp(24px, 4vw, 48px);
          align-items: center;
        }
        .poster-canvas-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          min-width: 0;
        }
        .poster-canvas {
          width: min(460px, 100%, calc((100dvh - 140px) * 800 / 1040));
          height: auto;
          aspect-ratio: 800 / 1040;
          display: block;
          border-radius: 0;
          border: 1px solid rgba(244, 247, 251, 0.24);
          box-shadow: 0 28px 72px rgba(0, 0, 0, 0.82);
          background: #07090d;
        }
        .poster-fs-divider {
          width: 1px;
          align-self: stretch;
          background: rgba(244, 247, 251, 0.14);
        }
        .poster-primary-actions {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }
        .poster-action-btn {
          width: 100%;
          padding: 13px 14px;
          font-size: 14px;
          white-space: nowrap;
        }
        .poster-meta-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 13px 0;
          border-bottom: 1px solid rgba(244, 247, 251, 0.14);
        }
        @media (max-width: 900px) {
          .poster-fs-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 28px 0;
          }
          .poster-canvas {
            width: min(420px, 100%);
          }
          .poster-fs-divider {
            width: 100%;
            height: 1px;
          }
        }
        @media (max-width: 520px) {
          .poster-primary-actions {
            grid-template-columns: minmax(0, 1fr);
          }
          .poster-action-btn {
            white-space: normal;
          }
        }
      `}</style>

      <div className="poster-fs-stage">
        <div className="poster-fs-grid">
          {/* LEFT COLUMN: Crisp Live 800x1040 Canvas Preview */}
          <div className="poster-canvas-wrap">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="poster-canvas"
            />
          </div>

          {/* Hairline Divider */}
          <div className="poster-fs-divider" aria-hidden="true" />

          {/* RIGHT COLUMN: Frameless Noir Editorial Summary & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 11,
                  letterSpacing: '0.16em',
                  color: '#d62839',
                }}
              >
                <span style={{ width: 6, height: 6, background: '#d62839', display: 'inline-block' }} />
                <span>LIVE CANVAS RENDER // 800 × 1040 PX</span>
              </div>

              <h3
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(22px, 2.8vw, 30px)',
                  fontWeight: 700,
                  lineHeight: 1.35,
                  color: '#f4f7fb',
                  letterSpacing: '0.06em',
                }}
              >
                黑白红绿冬夜典藏海报
              </h3>

              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-serif)',
                  fontSize: 14.5,
                  lineHeight: 1.9,
                  color: 'rgba(244, 247, 251, 0.78)',
                }}
              >
                实时合成你在室外雪地亲手装扮的专属像素雪人、当前点亮的{' '}
                <strong style={{ color: '#1ee683' }}>
                  {unlockedCount} / {ORNAMENTS.length}
                </strong>{' '}
                枚大圣诞树挂饰、四项街机最高分战绩，以及写给{' '}
                <strong style={{ color: '#f4f7fb' }}>{letter.name}</strong> 的专属烟花结语。
              </p>
            </div>

            {/* Hairline-Divided Key Metadata Rows (Zero Cards) */}
            <div
              style={{
                borderTop: '1px solid rgba(244, 247, 251, 0.16)',
              }}
            >
              {[
                { label: 'RECIPIENT · 收件人', value: letter.nickname || letter.name, color: '#f4f7fb' },
                {
                  label: 'ORNAMENTS · 挂饰进度',
                  value: `${String(unlockedCount).padStart(2, '0')} / ${String(ORNAMENTS.length).padStart(2, '0')}`,
                  color: '#1ee683',
                },
                {
                  label: 'FIREWORKS · 夜空烟花',
                  value: `${state.fireworksLaunched} 次`,
                  color: '#f23f50',
                },
              ].map((row) => (
                <div key={row.label} className="poster-meta-row">
                  <span
                    style={{
                      fontFamily: 'var(--font-pixel)',
                      fontSize: 10.5,
                      letterSpacing: '0.12em',
                      color: '#909cb0',
                      flexShrink: 0,
                    }}
                  >
                    {row.label}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 14,
                      fontWeight: 700,
                      color: row.color,
                      letterSpacing: '0.04em',
                      textAlign: 'right',
                      minWidth: 0,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            {/* Primary Actions: Download PNG + Copy Poster Image side-by-side */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="poster-primary-actions">
                <button
                  type="button"
                  className="px-btn crimson poster-action-btn"
                  onClick={handleDownloadPng}
                >
                  下载高清明信片 (PNG)
                </button>

                <button
                  type="button"
                  className="px-btn emerald poster-action-btn"
                  onClick={() => void handleCopyImage()}
                  disabled={copying}
                  style={{
                    opacity: copying ? 0.65 : 1,
                    cursor: copying ? 'wait' : 'pointer',
                  }}
                >
                  {copying ? '复制中…' : '复制海报图片'}
                </button>
              </div>

              <button
                type="button"
                className="px-btn ghost"
                onClick={() => {
                  playSfx('ui_click');
                  onOpenGenerator();
                }}
                style={{ width: '100%', padding: '12px 22px', fontSize: 14 }}
              >
                给朋友定制专属链接
              </button>
            </div>

            {/* Export / Clipboard Feedback */}
            {statusNote && (
              <div
                role="status"
                style={{
                  borderLeft: `3px solid ${statusNote.tone === 'emerald' ? '#1ee683' : '#d62839'}`,
                  paddingLeft: 12,
                  color: statusNote.tone === 'emerald' ? '#1ee683' : '#f23f50',
                  fontSize: 13,
                  fontWeight: 700,
                  lineHeight: 1.6,
                }}
              >
                {statusNote.text}
              </div>
            )}

            {/* Minimal Editorial Footnote */}
            <div
              style={{
                fontSize: 12,
                lineHeight: 1.75,
                color: '#909cb0',
                letterSpacing: '0.03em',
              }}
            >
              回到雪地重新装扮雪人，或在街机小游戏中刷新更高纪录后，随时返回此处即可生成最新海报。
            </div>
          </div>
        </div>
      </div>
    </FullscreenShell>
  );
};

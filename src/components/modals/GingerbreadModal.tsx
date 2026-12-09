import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, FC, RefObject } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

export interface GingerbreadModalProps {
  highScore: number;
  onFinish: (score: number, perfect: boolean, burnt: boolean) => void;
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

type Phase = 'choose' | 'baking' | 'decorate' | 'result';
type MoldId = 'gingerbread' | 'tree' | 'dog' | 'siamese';
type ToppingId = 'smile' | 'sprinkles' | 'scarf' | 'snowflake';
type BakeOutcome = 'underbaked' | 'perfect' | 'burnt';

interface MoldMeta {
  id: MoldId;
  index: string;
  name: string;
  tagline: string;
  perfectNote: string;
}

interface ToppingMeta {
  id: ToppingId;
  label: string;
  swatch: string;
  bonus: number;
}

const MOLDS: MoldMeta[] = [
  {
    id: 'gingerbread',
    index: '01',
    name: '经典姜饼人',
    tagline: '圣诞夜标准轮廓',
    perfectNote: '肉桂与姜香在零点刚刚凝结，酥脆得像炉火边的圣诞夜。',
  },
  {
    id: 'tree',
    index: '02',
    name: '圣诞小松树',
    tagline: '层叠松针切模',
    perfectNote: '松针边缘刚好烤出利落脆壳，缀上白糖霜即刻点亮餐桌。',
  },
  {
    id: 'dog',
    index: '03',
    name: '狗头饼干',
    tagline: '灵魂斜眼垂耳款',
    perfectNote: '招牌斜眼与垂耳刚好烤出金黄焦香，连客厅的小白狗都忍不住斜眼偷瞄。',
  },
  {
    id: 'siamese',
    index: '04',
    name: '暹罗猫饼干',
    tagline: '挖煤小猫焦边款',
    perfectNote: '耳尖与脸颊刚好烤出挖煤焦色，连客厅的暹罗猫都直盯不放。',
  },
];

const TOPPINGS: ToppingMeta[] = [
  { id: 'smile', label: '白糖霜笑脸', swatch: '#f4f7fb', bonus: 5 },
  { id: 'sprinkles', label: '红绿糖豆', swatch: '#d62839', bonus: 5 },
  { id: 'scarf', label: '圣诞红围巾', swatch: '#f23f50', bonus: 5 },
  { id: 'snowflake', label: '雪花糖霜', swatch: '#1ee683', bonus: 5 },
];

const STEPS: ReadonlyArray<{ id: Phase; code: string; label: string }> = [
  { id: 'choose', code: '01', label: '模具' },
  { id: 'baking', code: '02', label: '控温' },
  { id: 'decorate', code: '03', label: '糖霜' },
  { id: 'result', code: '04', label: '出炉' },
];

// Heat gauge zone thresholds (0..100)
const PERFECT_MIN = 37;
const PERFECT_MAX = 63;

interface OvenHeatSpark {
  left: number;
  bottom: number;
  size: number;
  delay: number;
  duration: number;
  driftX: number;
  variant: 'primary' | 'snow' | 'accent';
}

const OVEN_HEAT_SPARKS: readonly OvenHeatSpark[] = [
  { left: 13, bottom: 16, size: 3, delay: 0.0, duration: 1.55, driftX: -6, variant: 'primary' },
  { left: 22, bottom: 18, size: 4, delay: 0.42, duration: 1.8, driftX: 4, variant: 'snow' },
  { left: 31, bottom: 14, size: 3, delay: 0.88, duration: 1.45, driftX: -4, variant: 'accent' },
  { left: 39, bottom: 20, size: 3, delay: 0.22, duration: 1.7, driftX: 5, variant: 'primary' },
  { left: 48, bottom: 15, size: 4, delay: 1.05, duration: 1.6, driftX: -3, variant: 'snow' },
  { left: 57, bottom: 19, size: 3, delay: 0.56, duration: 1.5, driftX: 6, variant: 'accent' },
  { left: 66, bottom: 16, size: 4, delay: 0.14, duration: 1.85, driftX: -5, variant: 'primary' },
  { left: 75, bottom: 18, size: 3, delay: 0.74, duration: 1.48, driftX: 4, variant: 'snow' },
  { left: 83, bottom: 15, size: 3, delay: 1.18, duration: 1.68, driftX: -6, variant: 'accent' },
  { left: 89, bottom: 17, size: 4, delay: 0.34, duration: 1.58, driftX: 3, variant: 'primary' },
];

async function exportCookieStickerPng(
  svgEl: SVGSVGElement | null,
  mold: MoldId
): Promise<boolean> {
  if (!svgEl) return false;
  const STICKER_SIZE = 512;

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.removeAttribute('style');
  clone.removeAttribute('class');
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(STICKER_SIZE));
  clone.setAttribute('height', String(STICKER_SIZE));
  clone.setAttribute('viewBox', '0 0 32 32');
  clone.setAttribute('shape-rendering', 'crispEdges');

  const svgMarkup = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load serialized cookie SVG'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = STICKER_SIZE;
    canvas.height = STICKER_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, STICKER_SIZE, STICKER_SIZE);
    ctx.drawImage(img, 0, 0, STICKER_SIZE, STICKER_SIZE);

    const filename = `christmas_cookie_${mold}.png`;
    const pngBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });

    const anchor = document.createElement('a');
    anchor.download = filename;

    if (pngBlob) {
      const pngUrl = URL.createObjectURL(pngBlob);
      anchor.href = pngUrl;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);
    } else {
      anchor.href = canvas.toDataURL('image/png');
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }
    return true;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * clamp(t, 0, 1));
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = lerpChannel((a >> 16) & 255, (b >> 16) & 255, t);
  const g = lerpChannel((a >> 8) & 255, (b >> 8) & 255, t);
  const bl = lerpChannel(a & 255, b & 255, t);
  return `rgb(${r}, ${g}, ${bl})`;
}

interface CookiePalette {
  base: string;
  light: string;
  shade: string;
  outline: string;
  earDark: string;
}

function getCookiePalette(heat: number, burnt: boolean): CookiePalette {
  if (burnt) {
    return {
      base: '#1e222b',
      light: '#323846',
      shade: '#12151c',
      outline: '#05070a',
      earDark: '#0f1218',
    };
  }
  // 0 -> cool pale snow-dough, 50 -> crisp toasted gingerbread, 96 -> deep charcoal scorch
  if (heat <= 50) {
    const t = heat / 50;
    return {
      base: lerpHex('#dde3ec', '#be6d38', t),
      light: lerpHex('#f1f5fa', '#da8e59', t),
      shade: lerpHex('#b8c3d4', '#8f4920', t),
      outline: lerpHex('#637087', '#3c1b0c', t),
      earDark: lerpHex('#9aa7bc', '#5c2c14', t),
    };
  }
  const t = clamp((heat - 50) / 42, 0, 1);
  return {
    base: lerpHex('#be6d38', '#232630', t),
    light: lerpHex('#da8e59', '#383d4d', t),
    shade: lerpHex('#8f4920', '#13161d', t),
    outline: lerpHex('#3c1b0c', '#07090d', t),
    earDark: lerpHex('#5c2c14', '#11141a', t),
  };
}

interface CookiePixelSpan {
  x: number;
  y: number;
  w: number;
  ch: string;
}

function compilePixelSpans(rows: readonly string[]): CookiePixelSpan[] {
  const spans: CookiePixelSpan[] = [];
  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.') {
        x += 1;
        continue;
      }
      const start = x;
      while (x < row.length && row[x] === ch) {
        x += 1;
      }
      spans.push({ x: start, y, w: x - start, ch });
    }
  }
  return spans;
}

/** 32x32 iconic asymmetric side-eye puppy head silhouette matching the living room white dog */
const DOG_HEAD_SPANS: readonly CookiePixelSpan[] = compilePixelSpans([
  '................................',
  '................................',
  '................................',
  '............OOOOOOOO............',
  '..OOOOO...OOLLLLLLLLOO..........',
  '.OLLLLLOOOLLBBBBBBBBLLOO........',
  '.OLBBBBBOOBBBBBBBBBBBBBLO.......',
  '.OBBBBBBBOBBBBBBBBBBBBBBSO......',
  '.OBBBBBBBBBBBBBBBBBBBBBBBSO.....',
  '.OBBBBBBBBBBBBBBBBBBBBBBBBSO....',
  '.OBBBBBBBBBBBBBBBBBBBBBBBBBSO...',
  '.OBBSSSBBBBBBBBBBBBBBBBBBBBBSO..',
  '..OOEOOBBBBBBBBBBBBBBBBBBBBBBSO.',
  '....OOBBBBBBBBBBBBBBBBBBBBBBBBO.',
  '.....OBBBBBBBBBBBBBBBBBBBOBBBBO.',
  '.....OBBBBBBBBBBBBBBBBBBBOOBBSO.',
  '.....OBBBBBBBBBBBBBBBBBBBBOSSO..',
  '.....OBBBBBBBBBBBBBBBBBBBBOOO...',
  '.....OBBBBBBBBBBBBBBBBBBSO......',
  '.....OBBBBBBBBBBBBBBBBBBSO......',
  '.....OBBNNNNBBBBBBBBBBBSSO......',
  '.....OBNNNNNNBBBBBBBBBSSO.......',
  '.....OBBNNNNBBBBBBBBSSOO........',
  '......OBBBBBBBBBBBSSOO..........',
  '.......OBBSSSSBBSSOO............',
  '........OOSSSSSSOO..............',
  '..........OOOOOO................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
]);

/** Iconic offset rightward side-eye layer (K = dark outline/pupil, W = bright left sclera) */
const DOG_EYE_SPANS: readonly CookiePixelSpan[] = compilePixelSpans([
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '.......KKKK.....................',
  '......KWWKKK.....KKKK...........',
  '......KWWKKKK...KWWKKK..........',
  '......KWWKKKK...KWWKKKK.........',
  '......KWWKKKK...KWWKKKK.........',
  '.......KKKKK....KWWKKKK.........',
  '.................KKKKK..........',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
  '................................',
]);

interface PixelCookieSvgProps {
  mold: MoldId;
  heat: number;
  burnt: boolean;
  toppings: Record<ToppingId, boolean>;
  size?: number;
  showSmoke?: boolean;
  svgRef?: RefObject<SVGSVGElement | null>;
  className?: string;
}

const PixelCookieSvg: FC<PixelCookieSvgProps> = ({
  mold,
  heat,
  burnt,
  toppings,
  size = 160,
  showSmoke = false,
  svgRef,
  className,
}) => {
  const pal = getCookiePalette(heat, burnt);
  const showSmile = !burnt && toppings.smile;
  const showSprinkles = !burnt && toppings.sprinkles;
  const showScarf = !burnt && toppings.scarf;
  const showSnowflake = !burnt && toppings.snowflake;
  const wrapStyle = {
    '--gb-cookie-size': `${size}px`,
  } as CSSProperties;

  return (
    <div
      className={className ? `gb-cookie-wrap ${className}` : 'gb-cookie-wrap'}
      style={wrapStyle}
    >
      {showSmoke && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'visible',
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <span
              key={idx}
              className="gb-smoke-puff"
              style={{
                left: `${20 + idx * 12}%`,
                top: `${12 + (idx % 3) * 8}%`,
                animationDelay: `${idx * 0.34}s`,
                width: idx % 2 === 0 ? 14 : 10,
                height: idx % 2 === 0 ? 14 : 10,
              }}
            />
          ))}
        </div>
      )}

      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
        viewBox="0 0 32 32"
        shapeRendering="crispEdges"
        className="pixel-art"
        style={{
          filter: burnt
            ? 'drop-shadow(0 0 18px rgba(214, 40, 57, 0.22))'
            : 'drop-shadow(0 10px 24px rgba(0, 0, 0, 0.72))',
        }}
      >
        {/* ==================== MOLD SHAPES ==================== */}
        {mold === 'gingerbread' && (
          <g>
            <rect x="11" y="3" width="10" height="1" fill={pal.outline} />
            <rect x="10" y="4" width="12" height="8" fill={pal.outline} />
            <rect x="4" y="12" width="24" height="5" fill={pal.outline} />
            <rect x="9" y="17" width="14" height="5" fill={pal.outline} />
            <rect x="8" y="22" width="6" height="7" fill={pal.outline} />
            <rect x="18" y="22" width="6" height="7" fill={pal.outline} />

            <rect x="11" y="4" width="10" height="8" fill={pal.base} />
            <rect x="5" y="13" width="22" height="3" fill={pal.base} />
            <rect x="10" y="12" width="12" height="10" fill={pal.base} />
            <rect x="9" y="22" width="4" height="6" fill={pal.base} />
            <rect x="19" y="22" width="4" height="6" fill={pal.base} />

            <rect x="12" y="5" width="7" height="1" fill={pal.light} />
            <rect x="11" y="6" width="2" height="3" fill={pal.light} />
            <rect x="6" y="13" width="4" height="1" fill={pal.light} />
            <rect x="20" y="13" width="5" height="1" fill={pal.shade} />
            <rect x="20" y="16" width="2" height="5" fill={pal.shade} />
            <rect x="12" y="25" width="1" height="3" fill={pal.shade} />
            <rect x="22" y="25" width="1" height="3" fill={pal.shade} />

            {!burnt && (
              <>
                <rect x="6" y="13" width="1" height="3" fill="#f4f7fb" opacity="0.75" />
                <rect x="25" y="13" width="1" height="3" fill="#f4f7fb" opacity="0.75" />
              </>
            )}
          </g>
        )}

        {mold === 'tree' && (
          <g>
            <rect x="15" y="2" width="2" height="2" fill={pal.outline} />
            <rect x="13" y="4" width="6" height="3" fill={pal.outline} />
            <rect x="11" y="7" width="10" height="4" fill={pal.outline} />
            <rect x="9" y="11" width="14" height="5" fill={pal.outline} />
            <rect x="6" y="16" width="20" height="5" fill={pal.outline} />
            <rect x="4" y="21" width="24" height="4" fill={pal.outline} />
            <rect x="13" y="25" width="6" height="5" fill={pal.outline} />

            <rect x="15" y="3" width="2" height="2" fill={pal.base} />
            <rect x="14" y="5" width="4" height="3" fill={pal.base} />
            <rect x="12" y="8" width="8" height="3" fill={pal.base} />
            <rect x="10" y="12" width="12" height="4" fill={pal.base} />
            <rect x="7" y="17" width="18" height="4" fill={pal.base} />
            <rect x="5" y="22" width="22" height="2" fill={pal.base} />
            <rect x="14" y="25" width="4" height="4" fill={pal.shade} />

            <rect x="14" y="6" width="2" height="1" fill={pal.light} />
            <rect x="12" y="9" width="3" height="1" fill={pal.light} />
            <rect x="10" y="13" width="4" height="1" fill={pal.light} />
            <rect x="7" y="18" width="5" height="1" fill={pal.light} />
            <rect x="19" y="19" width="5" height="2" fill={pal.shade} />
            <rect x="21" y="22" width="5" height="2" fill={pal.shade} />
          </g>
        )}

        {mold === 'dog' && (
          <g>
            {/* 1:1 32x32 asymmetric side-eye puppy silhouette + off-center left oval nose */}
            {DOG_HEAD_SPANS.map((span, idx) => {
              const fill =
                span.ch === 'O'
                  ? pal.outline
                  : span.ch === 'L'
                    ? pal.light
                    : span.ch === 'S'
                      ? pal.shade
                      : span.ch === 'E'
                        ? pal.earDark
                        : span.ch === 'N'
                          ? burnt
                            ? '#05070a'
                            : showSmile
                              ? '#0e0a0a'
                              : pal.outline
                          : pal.base;
              return (
                <rect
                  key={idx}
                  x={span.x}
                  y={span.y}
                  width={span.w}
                  height={1}
                  fill={fill}
                />
              );
            })}
            {/* Subtle 1px highlight on top-left of oval nose */}
            {!burnt && <rect x="8" y="20" width="1" height="1" fill="#8c807e" opacity="0.85" />}
          </g>
        )}

        {mold === 'siamese' && (
          <g>
            <rect x="7" y="4" width="5" height="6" fill={pal.outline} />
            <rect x="20" y="4" width="5" height="6" fill={pal.outline} />
            <rect x="7" y="8" width="18" height="10" fill={pal.outline} />
            <rect x="9" y="18" width="14" height="10" fill={pal.outline} />
            <rect x="23" y="21" width="5" height="6" fill={pal.outline} />
            <rect x="25" y="18" width="3" height="4" fill={pal.outline} />

            <rect x="8" y="5" width="3" height="4" fill={pal.earDark} />
            <rect x="21" y="5" width="3" height="4" fill={pal.earDark} />
            <rect x="8" y="9" width="16" height="8" fill={pal.base} />
            <rect x="10" y="18" width="12" height="9" fill={pal.base} />
            <rect x="22" y="22" width="5" height="4" fill={pal.earDark} />
            <rect x="26" y="19" width="1" height="4" fill={pal.earDark} />
            <rect x="12" y="11" width="8" height="5" fill={pal.earDark} opacity="0.6" />

            <rect x="9" y="10" width="3" height="1" fill={pal.light} />
            <rect x="11" y="20" width="3" height="4" fill={pal.light} />
            <rect x="11" y="25" width="3" height="2" fill={pal.earDark} />
            <rect x="18" y="25" width="3" height="2" fill={pal.earDark} />
          </g>
        )}

        {/* ==================== BURNT SULKY FACE & CRIMSON EMBERS ==================== */}
        {burnt && (
          <g>
            {mold === 'dog' ? (
              <>
                {/* Charred dog still giving the iconic deadpan side-eye + shiny pixel tear */}
                {DOG_EYE_SPANS.map((span, idx) => (
                  <rect
                    key={idx}
                    x={span.x}
                    y={span.y}
                    width={span.w}
                    height={1}
                    fill={span.ch === 'W' ? '#f4f7fb' : '#05070a'}
                  />
                ))}
                <rect x="7" y="17" width="1" height="2" fill="#f4f7fb" />
                <rect x="22" y="19" width="1" height="1" fill="#f23f50" />
                <rect x="16" y="23" width="1" height="1" fill="#d62839" />
              </>
            ) : (
              <>
                <rect x="13" y="18" width="1" height="3" fill="#05070a" />
                <rect x="14" y="20" width="2" height="1" fill="#05070a" />
                <rect x="18" y="16" width="1" height="2" fill="#05070a" />
                {/* Sulky droopy white eyes */}
                <rect x="12" y="8" width="2" height="1" fill="#f4f7fb" />
                <rect x="13" y="9" width="1" height="1" fill="#f4f7fb" />
                <rect x="18" y="8" width="2" height="1" fill="#f4f7fb" />
                <rect x="18" y="9" width="1" height="1" fill="#f4f7fb" />
                {/* Tiny shiny tear */}
                <rect x="11" y="10" width="1" height="2" fill="#f4f7fb" />
                {/* Sulky frown */}
                <rect x="14" y="12" width="4" height="1" fill="#909cb0" />
                <rect x="13" y="13" width="1" height="1" fill="#909cb0" />
                <rect x="18" y="13" width="1" height="1" fill="#909cb0" />
                {/* Crimson charcoal ember flecks */}
                <rect x="16" y="21" width="1" height="1" fill="#f23f50" />
                <rect x="20" y="15" width="1" height="1" fill="#d62839" />
              </>
            )}
          </g>
        )}

        {/* ==================== DEFAULT UNDECORATED EYES ==================== */}
        {!burnt && !showSmile && (
          <g>
            {mold === 'dog' ? (
              /* Cookie-cutter indented side-eye marks while raw / baking in oven */
              DOG_EYE_SPANS.map((span, idx) => (
                <rect
                  key={idx}
                  x={span.x}
                  y={span.y}
                  width={span.w}
                  height={1}
                  fill={span.ch === 'W' ? pal.light : pal.earDark}
                />
              ))
            ) : (
              <g opacity="0.55">
                <rect
                  x={13}
                  y={mold === 'tree' ? 11 : mold === 'siamese' ? 12 : 7}
                  width={1}
                  height={1}
                  fill="#07090d"
                />
                <rect
                  x={18}
                  y={mold === 'tree' ? 11 : mold === 'siamese' ? 12 : 7}
                  width={1}
                  height={1}
                  fill="#07090d"
                />
              </g>
            )}
          </g>
        )}

        {/* ==================== TOPPING 1: WHITE FROSTING SMILE ==================== */}
        {showSmile && (
          <g>
            {mold === 'tree' ? (
              <>
                <rect x="13" y="10" width="2" height="2" fill="#f4f7fb" />
                <rect x="17" y="10" width="2" height="2" fill="#f4f7fb" />
                <rect x="14" y="11" width="1" height="1" fill="#07090d" />
                <rect x="18" y="11" width="1" height="1" fill="#07090d" />
                <rect x="12" y="12" width="1" height="1" fill="#f23f50" />
                <rect x="19" y="12" width="1" height="1" fill="#f23f50" />
                <rect x="14" y="13" width="4" height="1" fill="#f4f7fb" />
              </>
            ) : mold === 'dog' ? (
              <>
                {/* Iconic pure white-sclera & jet-black rightward side-eye icing */}
                {DOG_EYE_SPANS.map((span, idx) => (
                  <rect
                    key={idx}
                    x={span.x}
                    y={span.y}
                    width={span.w}
                    height={1}
                    fill={span.ch === 'W' ? '#f4f7fb' : '#07090d'}
                  />
                ))}
              </>
            ) : mold === 'siamese' ? (
              <>
                <rect x="12" y="11" width="2" height="2" fill="#1ee683" />
                <rect x="18" y="11" width="2" height="2" fill="#1ee683" />
                <rect x="13" y="11" width="1" height="1" fill="#f4f7fb" />
                <rect x="19" y="11" width="1" height="1" fill="#f4f7fb" />
                <rect x="11" y="13" width="1" height="1" fill="#f23f50" />
                <rect x="20" y="13" width="1" height="1" fill="#f23f50" />
                <rect x="15" y="13" width="2" height="1" fill="#f23f50" />
                <rect x="14" y="14" width="1" height="1" fill="#f4f7fb" />
                <rect x="17" y="14" width="1" height="1" fill="#f4f7fb" />
                <rect x="15" y="15" width="2" height="1" fill="#f4f7fb" />
              </>
            ) : (
              <>
                <rect x="12" y="7" width="2" height="2" fill="#f4f7fb" />
                <rect x="18" y="7" width="2" height="2" fill="#f4f7fb" />
                <rect x="13" y="8" width="1" height="1" fill="#07090d" />
                <rect x="19" y="8" width="1" height="1" fill="#07090d" />
                <rect x="11" y="9" width="1" height="1" fill="#f23f50" />
                <rect x="20" y="9" width="1" height="1" fill="#f23f50" />
                <rect x="13" y="10" width="1" height="1" fill="#f4f7fb" />
                <rect x="14" y="11" width="4" height="1" fill="#f4f7fb" />
                <rect x="18" y="10" width="1" height="1" fill="#f4f7fb" />
              </>
            )}
          </g>
        )}

        {/* ==================== TOPPING 2: RED & GREEN SPRINKLES ==================== */}
        {showSprinkles && (
          <g>
            {mold === 'tree' ? (
              <>
                <rect x="15" y="3" width="2" height="2" fill="#f4f7fb" />
                <rect x="13" y="8" width="2" height="2" fill="#d62839" />
                <rect x="18" y="14" width="2" height="2" fill="#1ee683" />
                <rect x="11" y="17" width="2" height="2" fill="#f23f50" />
                <rect x="20" y="18" width="2" height="2" fill="#f4f7fb" />
                <rect x="9" y="22" width="2" height="2" fill="#d62839" />
                <rect x="16" y="21" width="2" height="2" fill="#f4f7fb" />
                <rect x="22" y="22" width="2" height="2" fill="#1ee683" />
              </>
            ) : mold === 'dog' ? (
              <>
                <rect x="13" y="6" width="2" height="2" fill="#d62839" />
                <rect x="18" y="7" width="2" height="2" fill="#1ee683" />
                <rect x="4" y="8" width="1" height="2" fill="#f4f7fb" />
                <rect x="27" y="13" width="1" height="2" fill="#f4f7fb" />
                <rect x="17" y="21" width="2" height="1" fill="#1ee683" />
                <rect x="21" y="19" width="2" height="1" fill="#f23f50" />
              </>
            ) : (
              <>
                <rect x="15" y="16" width="2" height="2" fill="#d62839" />
                <rect x="15" y="19" width="2" height="2" fill="#1ee683" />
                <rect x="12" y="18" width="1" height="1" fill="#f4f7fb" />
                <rect x="19" y="18" width="1" height="1" fill="#1ee683" />
                <rect x="13" y="21" width="1" height="1" fill="#f23f50" />
                <rect x="18" y="21" width="1" height="1" fill="#f4f7fb" />
              </>
            )}
          </g>
        )}

        {/* ==================== TOPPING 3: CHRISTMAS RED SCARF ==================== */}
        {showScarf && (
          <g>
            {mold === 'tree' ? (
              <>
                <rect x="9" y="15" width="14" height="2" fill="#d62839" />
                <rect x="11" y="15" width="2" height="2" fill="#f4f7fb" />
                <rect x="15" y="15" width="2" height="2" fill="#f4f7fb" />
                <rect x="19" y="15" width="2" height="2" fill="#f4f7fb" />
                <rect x="19" y="17" width="3" height="4" fill="#d62839" />
                <rect x="19" y="20" width="3" height="1" fill="#1ee683" />
              </>
            ) : mold === 'dog' ? (
              <>
                {/* Festive red & white scarf hugging the diagonal puppy jawline */}
                <rect x="9" y="25" width="10" height="2" fill="#d62839" />
                <rect x="11" y="25" width="1" height="2" fill="#f4f7fb" />
                <rect x="14" y="25" width="1" height="2" fill="#f4f7fb" />
                <rect x="17" y="25" width="1" height="2" fill="#f4f7fb" />
                <rect x="19" y="24" width="2" height="2" fill="#d62839" />
                <rect x="20" y="25" width="1" height="1" fill="#f4f7fb" />
                <rect x="21" y="23" width="1" height="2" fill="#d62839" />
                <rect x="22" y="22" width="1" height="2" fill="#d62839" />
                <rect x="16" y="27" width="3" height="2" fill="#d62839" />
                <rect x="16" y="28" width="1" height="1" fill="#f4f7fb" />
                <rect x="16" y="29" width="3" height="1" fill="#1ee683" />
              </>
            ) : mold === 'siamese' ? (
              <>
                <rect x="9" y="16" width="14" height="3" fill="#d62839" />
                <rect x="11" y="16" width="2" height="3" fill="#f4f7fb" />
                <rect x="15" y="16" width="2" height="3" fill="#f4f7fb" />
                <rect x="19" y="16" width="2" height="3" fill="#f4f7fb" />
                <rect x="18" y="19" width="3" height="4" fill="#d62839" />
                <rect x="18" y="22" width="3" height="1" fill="#1ee683" />
              </>
            ) : (
              <>
                <rect x="10" y="12" width="12" height="3" fill="#d62839" />
                <rect x="12" y="12" width="2" height="3" fill="#f4f7fb" />
                <rect x="16" y="12" width="2" height="3" fill="#f4f7fb" />
                <rect x="20" y="12" width="1" height="3" fill="#f4f7fb" />
                <rect x="18" y="15" width="3" height="5" fill="#d62839" />
                <rect x="18" y="17" width="3" height="1" fill="#f4f7fb" />
                <rect x="18" y="19" width="3" height="1" fill="#1ee683" />
              </>
            )}
          </g>
        )}

        {/* ==================== TOPPING 4: SNOWFLAKE FROSTING ==================== */}
        {showSnowflake && (
          <g>
            <rect x="5" y="6" width="1" height="3" fill="#f4f7fb" />
            <rect x="4" y="7" width="3" height="1" fill="#f4f7fb" />
            <rect x="26" y="5" width="1" height="3" fill="#f4f7fb" />
            <rect x="25" y="6" width="3" height="1" fill="#f4f7fb" />
            <rect x="27" y="24" width="1" height="3" fill="#f4f7fb" />
            <rect x="26" y="25" width="3" height="1" fill="#f4f7fb" />
            <rect x="4" y="23" width="1" height="1" fill="#1ee683" />
            <rect x="11" y="5" width="1" height="1" fill="#f4f7fb" />
            <rect x="20" y="5" width="1" height="1" fill="#f4f7fb" />
            <rect x="16" y="14" width="1" height="1" fill="#f4f7fb" />
            <rect x="11" y="23" width="1" height="1" fill="#f4f7fb" />
            <rect x="20" y="23" width="1" height="1" fill="#f4f7fb" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const GingerbreadModal: FC<GingerbreadModalProps> = ({
  highScore,
  onFinish,
  onClose,
  playSfx,
}) => {
  const [phase, setPhase] = useState<Phase>('choose');
  const [selectedMold, setSelectedMold] = useState<MoldId>('gingerbread');
  const [heat, setHeat] = useState<number>(8);
  const [outcome, setOutcome] = useState<BakeOutcome>('perfect');
  const [bakedHeat, setBakedHeat] = useState<number>(50);
  const [baseScore, setBaseScore] = useState<number>(0);
  const [finalScore, setFinalScore] = useState<number>(0);
  const [toppings, setToppings] = useState<Record<ToppingId, boolean>>({
    smile: true,
    sprinkles: false,
    scarf: false,
    snowflake: false,
  });
  const [shakeResult, setShakeResult] = useState<boolean>(false);
  const [stickerStatus, setStickerStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const heatRef = useRef<number>(8);
  const rafRef = useRef<number | null>(null);
  const finishedRef = useRef<boolean>(false);
  const shakeTimerRef = useRef<number | null>(null);
  const stickerTimerRef = useRef<number | null>(null);
  const resultSvgRef = useRef<SVGSVGElement | null>(null);

  const moldMeta = MOLDS.find((m) => m.id === selectedMold) ?? MOLDS[0];

  const stopOvenLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopOvenLoop();
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      if (stickerTimerRef.current !== null) {
        window.clearTimeout(stickerTimerRef.current);
      }
    };
  }, [stopOvenLoop]);

  // Smooth oscillating heat needle during baking phase
  useEffect(() => {
    if (phase !== 'baking') {
      stopOvenLoop();
      return;
    }

    let startTime: number | null = null;
    const cycleRadiansPerSec = 2.05;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsedSec = (now - startTime) / 1000;
      const raw = 0.5 - 0.5 * Math.cos(elapsedSec * cycleRadiansPerSec + 0.35);
      const nextHeat = 4 + raw * 92;
      heatRef.current = nextHeat;
      setHeat(nextHeat);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      stopOvenLoop();
    };
  }, [phase, stopOvenLoop]);

  const handleStartBaking = useCallback(() => {
    playSfx('ui_click');
    finishedRef.current = false;
    heatRef.current = 8;
    setHeat(8);
    setStickerStatus('idle');
    if (stickerTimerRef.current !== null) {
      window.clearTimeout(stickerTimerRef.current);
      stickerTimerRef.current = null;
    }
    setToppings({
      smile: true,
      sprinkles: false,
      scarf: false,
      snowflake: false,
    });
    setPhase('baking');
  }, [playSfx]);

  const handlePullOut = useCallback(() => {
    if (phase !== 'baking') return;
    stopOvenLoop();
    const currentHeat = heatRef.current;
    setBakedHeat(currentHeat);

    if (currentHeat >= PERFECT_MAX) {
      setOutcome('burnt');
      setBaseScore(0);
      setFinalScore(0);
      setStickerStatus('idle');
      playSfx('oven_burn');
      setShakeResult(true);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setShakeResult(false);
      }, 480);

      if (!finishedRef.current) {
        finishedRef.current = true;
        onFinish(0, false, true);
      }
      setPhase('result');
      return;
    }

    playSfx('oven_ding');
    if (currentHeat >= PERFECT_MIN) {
      setOutcome('perfect');
      setBaseScore(100);
    } else {
      setOutcome('underbaked');
      setBaseScore(50);
    }
    setPhase('decorate');
  }, [phase, stopOvenLoop, playSfx, onFinish]);

  const handleBakeAgain = useCallback(() => {
    playSfx('ui_click');
    stopOvenLoop();
    finishedRef.current = false;
    setHeat(8);
    setStickerStatus('idle');
    if (stickerTimerRef.current !== null) {
      window.clearTimeout(stickerTimerRef.current);
      stickerTimerRef.current = null;
    }
    setPhase('choose');
  }, [playSfx, stopOvenLoop]);

  const handleExportSticker = useCallback(async () => {
    if (stickerStatus === 'saving') return;
    playSfx('ui_click');
    setStickerStatus('saving');
    try {
      const ok = await exportCookieStickerPng(resultSvgRef.current, selectedMold);
      if (ok) {
        playSfx('oven_ding');
        setStickerStatus('saved');
        if (stickerTimerRef.current !== null) {
          window.clearTimeout(stickerTimerRef.current);
        }
        stickerTimerRef.current = window.setTimeout(() => {
          setStickerStatus('idle');
        }, 2000);
      } else {
        setStickerStatus('idle');
      }
    } catch {
      setStickerStatus('idle');
    }
  }, [playSfx, selectedMold, stickerStatus]);

  // Clean Enter / Space shortcuts across choose, baking, and result phases (ignoring repeat)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const isActionKey = e.code === 'Space' || e.key === ' ' || e.key === 'Enter';
      if (!isActionKey) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest('.fs-back-btn')) return;

      if (phase === 'choose') {
        e.preventDefault();
        handleStartBaking();
        return;
      }

      if (phase === 'baking') {
        e.preventDefault();
        handlePullOut();
        return;
      }

      if (phase === 'result') {
        if (target?.closest('[data-gb-action="secondary"]')) return;
        e.preventDefault();
        handleBakeAgain();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleStartBaking, handlePullOut, handleBakeAgain]);

  const toggleTopping = (id: ToppingId) => {
    playSfx('ui_click');
    setToppings((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toppingBonus = TOPPINGS.reduce(
    (sum, item) => sum + (toppings[item.id] ? item.bonus : 0),
    0
  );

  const handleBoxComplete = () => {
    const total = baseScore + toppingBonus;
    setFinalScore(total);
    setStickerStatus('idle');
    playSfx('oven_ding');
    if (!finishedRef.current) {
      finishedRef.current = true;
      onFinish(total, outcome === 'perfect', false);
    }
    setPhase('result');
  };

  const currentZone: BakeOutcome =
    heat < PERFECT_MIN ? 'underbaked' : heat < PERFECT_MAX ? 'perfect' : 'burnt';

  const ovenTemp = Math.round(145 + heat * 1.15);
  const cookieScale = phase === 'baking' ? 0.9 + Math.min(heat / 100, 0.75) * 0.2 : 1;
  const stepIndex = STEPS.findIndex((s) => s.id === phase);
  const displayBest = Math.max(highScore, finalScore);

  const topRightSlot = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div
        className="gb-steps-hud"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          fontFamily: 'var(--font-pixel)',
          fontSize: 11,
          letterSpacing: '0.08em',
        }}
      >
        {STEPS.map((step, idx) => {
          const isCurrent = step.id === phase;
          const isDone = idx < stepIndex;
          return (
            <Fragment key={step.id}>
              <span
                style={{
                  color: isCurrent
                    ? '#f4f7fb'
                    : isDone
                      ? '#1ee683'
                      : 'rgba(144, 156, 176, 0.48)',
                  borderBottom: isCurrent
                    ? '2px solid #d62839'
                    : '2px solid transparent',
                  paddingBottom: 2,
                }}
              >
                {step.code} {step.label}
              </span>
              {idx < STEPS.length - 1 && (
                <span style={{ color: 'rgba(244, 247, 251, 0.18)' }}>/</span>
              )}
            </Fragment>
          );
        })}
      </div>

      <span
        className="gb-steps-divider"
        aria-hidden="true"
        style={{ width: 1, height: 18, background: 'var(--c-line)' }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 8,
          fontFamily: 'var(--font-pixel)',
        }}
      >
        <span style={{ fontSize: 10, color: 'var(--c-mist)', letterSpacing: '0.1em' }}>
          BEST
        </span>
        <span style={{ fontSize: 14, color: displayBest > 0 ? '#1ee683' : '#f4f7fb' }}>
          {displayBest}
        </span>
      </div>
    </div>
  );

  return (
    <FullscreenShell
      title="姜饼人烘焙坊"
      subtitle="精准控温烤出完美圣诞姜饼 · 烤糊触发黑炭隐藏彩蛋"
      accent="red"
      onClose={onClose}
      rightSlot={topRightSlot}
    >
      <style>{`
        @keyframes gbSmokeRise {
          0% { transform: translate(-50%, 0) scale(0.75); opacity: 0.85; }
          60% { opacity: 0.5; }
          100% { transform: translate(-50%, -62px) scale(1.7); opacity: 0; }
        }
        @keyframes gbCoilPulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 1; }
        }
        @keyframes gbHeatSparkRise {
          0% {
            transform: translate(0, 0);
            opacity: 0;
          }
          18% {
            opacity: var(--gb-spark-peak, 0.88);
          }
          72% {
            opacity: var(--gb-spark-mid, 0.58);
          }
          100% {
            transform: translate(var(--gb-spark-dx, 0px), -148px);
            opacity: 0;
          }
        }
        @keyframes gbPerfectFramePulse {
          0%, 100% {
            box-shadow: inset 0 0 0 2px rgba(30, 230, 131, 0.34), 0 0 10px rgba(30, 230, 131, 0.24);
          }
          50% {
            box-shadow: inset 0 0 0 4px rgba(30, 230, 131, 0.92), 0 0 20px rgba(30, 230, 131, 0.52);
          }
        }
        .gb-cookie-wrap {
          position: relative;
          width: var(--gb-cookie-mobile-size, var(--gb-cookie-size, 160px));
          height: var(--gb-cookie-mobile-size, var(--gb-cookie-size, 160px));
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .gb-stage-root {
          flex: 1;
          min-height: 0;
          width: 100%;
          background: #07090d;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          overflow-y: auto;
          overflow-x: hidden;
        }
        .gb-phase-inner {
          width: 100%;
          margin: auto 0;
          padding: 28px 24px 36px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .gb-result-screen {
          flex: 1;
          width: 100%;
          min-height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 28px 24px 36px;
          text-align: center;
        }
        .gb-result-inner {
          margin: auto 0;
          width: 100%;
          max-width: 760px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 22px;
        }
        .gb-result-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 6px;
          width: 100%;
        }
        .gb-smoke-puff {
          position: absolute;
          background: rgba(244, 247, 251, 0.78);
          box-shadow: 4px -4px 0 rgba(144, 156, 176, 0.42);
          animation: gbSmokeRise 1.75s steps(8, end) infinite;
        }
        .gb-heat-spark {
          position: absolute;
          pointer-events: none;
          animation-name: gbHeatSparkRise;
          animation-timing-function: steps(8, end);
          animation-iteration-count: infinite;
        }
        .gb-oven-cavity.perfect-pulse {
          animation: gbPerfectFramePulse 0.72s steps(2, end) infinite;
        }
        .gb-coil-bar {
          animation: gbCoilPulse 1.1s steps(2, end) infinite;
        }
        .gb-oven-frame {
          position: relative;
          width: min(580px, 88vw);
          height: clamp(224px, 35vh, 316px);
          border: 2px solid #f4f7fb;
          padding: 10px;
          background: #0b0e14;
          cursor: pointer;
        }
        .gb-rail-labels {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-family: var(--font-pixel);
          font-size: 10px;
          letter-spacing: 0.1em;
          line-height: 1.2;
        }
        .gb-decorate-stage {
          width: 264px;
          height: 248px;
          display: grid;
          place-items: center;
        }
        .gb-mold-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(1040px, 92vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .gb-mold-btn {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          padding: 34px 16px 30px;
          background: transparent;
          border: none;
          border-right: 1px solid var(--c-line);
          color: var(--c-white);
          cursor: pointer;
          transition: background 0.16s ease;
        }
        .gb-mold-btn:last-child {
          border-right: none;
        }
        .gb-mold-btn:hover {
          background: rgba(244, 247, 251, 0.04);
        }
        .gb-mold-btn.selected {
          background: rgba(214, 40, 57, 0.08);
          box-shadow: inset 0 3px 0 #d62839, inset 0 -3px 0 #d62839;
        }
        .gb-topping-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(860px, 92vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .gb-topping-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 20px 12px;
          background: transparent;
          border: none;
          border-right: 1px solid var(--c-line);
          color: var(--c-mist);
          cursor: pointer;
          transition: background 0.14s ease, color 0.14s ease;
        }
        .gb-topping-btn:last-child {
          border-right: none;
        }
        .gb-topping-btn:hover {
          background: rgba(244, 247, 251, 0.04);
          color: var(--c-white);
        }
        .gb-topping-btn.active {
          background: rgba(30, 230, 131, 0.08);
          color: var(--c-white);
          box-shadow: inset 0 2px 0 #1ee683, inset 0 -2px 0 #1ee683;
        }
        @media (max-width: 760px) {
          .gb-steps-hud,
          .gb-steps-divider {
            display: none !important;
          }
          .gb-mold-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .gb-mold-btn {
            padding: 20px 10px;
            border-bottom: 1px solid var(--c-line);
          }
          .gb-mold-btn:nth-child(2n) {
            border-right: none;
          }
          .gb-topping-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .gb-topping-btn {
            border-bottom: 1px solid var(--c-line);
          }
          .gb-topping-btn:nth-child(2n) {
            border-right: none;
          }
        }
        @media (max-width: 640px) {
          .gb-phase-inner {
            padding: 18px 14px 28px;
          }
          .gb-result-screen {
            padding: 20px 16px 30px;
          }
          .gb-result-inner {
            gap: 16px;
          }
          .gb-cookie-choose {
            --gb-cookie-mobile-size: 92px;
          }
          .gb-cookie-oven {
            --gb-cookie-mobile-size: 132px;
          }
          .gb-cookie-decorate {
            --gb-cookie-mobile-size: 158px;
          }
          .gb-cookie-result {
            --gb-cookie-mobile-size: 164px;
          }
          .gb-mold-grid {
            width: min(100%, 362px);
          }
          .gb-mold-btn {
            gap: 8px;
            padding: 14px 8px;
          }
          .gb-oven-frame {
            width: min(100%, 362px);
            height: 204px;
            padding: 8px;
          }
          .gb-rail-labels {
            font-size: 8.5px;
            letter-spacing: 0.03em;
          }
          .gb-decorate-stage {
            width: 196px;
            height: 178px;
          }
          .gb-topping-grid {
            width: min(100%, 362px);
          }
          .gb-topping-btn {
            padding: 14px 8px;
            gap: 6px;
          }
          .gb-result-actions {
            gap: 10px;
          }
          .gb-result-actions .px-btn {
            padding: 11px 18px !important;
            font-size: 13.5px !important;
            letter-spacing: 0.08em !important;
          }
        }
      `}</style>

      <div className="gb-stage-root">
        {/* ==================== PHASE 1: CHOOSE MOLD ==================== */}
        {phase === 'choose' && (
          <div
            className="gb-phase-inner"
            style={{
              gap: 'clamp(18px, 3.2vh, 34px)',
            }}
          >
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 11,
                  letterSpacing: '0.24em',
                  color: '#d62839',
                }}
              >
                STEP 01 // SELECT COOKIE MOLD
              </span>
              <h3
                style={{
                  margin: 0,
                  fontSize: 'clamp(20px, 2.8vw, 32px)',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: '#f4f7fb',
                }}
              >
                挑选你的圣诞姜饼模具
              </h3>
            </div>

            <div className="gb-mold-grid" role="radiogroup" aria-label="选择饼干模具">
              {MOLDS.map((mold) => {
                const isSelected = selectedMold === mold.id;
                return (
                  <button
                    key={mold.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`gb-mold-btn${isSelected ? ' selected' : ''}`}
                    onClick={() => {
                      playSfx('ui_click');
                      setSelectedMold(mold.id);
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontFamily: 'var(--font-pixel)',
                        fontSize: 11,
                        letterSpacing: '0.14em',
                        color: isSelected ? '#f23f50' : 'var(--c-mist)',
                      }}
                    >
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          style={{
                            width: 6,
                            height: 6,
                            background: '#d62839',
                            display: 'inline-block',
                          }}
                        />
                      )}
                      <span>MOLD {mold.index}</span>
                    </div>

                    <PixelCookieSvg
                      mold={mold.id}
                      heat={48}
                      burnt={false}
                      toppings={{
                        smile: true,
                        sprinkles: false,
                        scarf: isSelected,
                        snowflake: false,
                      }}
                      size={136}
                      className="gb-cookie-choose"
                    />

                    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span
                        style={{
                          fontSize: 'clamp(14px, 1.8vw, 16px)',
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          color: isSelected ? '#f4f7fb' : 'rgba(244, 247, 251, 0.78)',
                        }}
                      >
                        {mold.name}
                      </span>
                      <span style={{ fontSize: 11.5, color: 'var(--c-mist)', letterSpacing: '0.04em' }}>
                        {mold.tagline}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 12,
                textAlign: 'center',
              }}
            >
              <button
                type="button"
                className="px-btn crimson"
                onClick={handleStartBaking}
                style={{ padding: '14px 52px', fontSize: 16, letterSpacing: '0.18em' }}
              >
                放入烤箱
              </button>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10.5,
                  color: 'var(--c-mist)',
                  letterSpacing: '0.08em',
                  lineHeight: 1.5,
                  maxWidth: '92vw',
                }}
              >
                SPACE / ENTER START · PERFECT ZONE UNLOCKS ORNAMENT · SCORCH ZONE TRIGGERS EASTER EGG
              </span>
            </div>
          </div>
        )}

        {/* ==================== PHASE 2: BAKING OVEN & HEAT RAIL ==================== */}
        {phase === 'baking' && (
          <div
            className="gb-phase-inner"
            style={{
              gap: 'clamp(16px, 2.8vh, 28px)',
            }}
          >
            {/* Telemetry header above oven */}
            <div
              style={{
                width: 'min(580px, 92vw)',
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
                borderBottom: '1px solid var(--c-line)',
                paddingBottom: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: 8,
                    height: 8,
                    background:
                      currentZone === 'perfect'
                        ? '#1ee683'
                        : currentZone === 'burnt'
                          ? '#f23f50'
                          : '#909cb0',
                    display: 'inline-block',
                  }}
                />
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 'clamp(10.5px, 1.5vw, 12px)',
                    letterSpacing: '0.12em',
                    color:
                      currentZone === 'perfect'
                        ? '#1ee683'
                        : currentZone === 'burnt'
                          ? '#f23f50'
                          : '#f4f7fb',
                  }}
                >
                  {currentZone === 'perfect'
                    ? 'PERFECT WINDOW · 完美火候'
                    : currentZone === 'burnt'
                      ? 'SCORCH ALERT · 即将烤糊！'
                      : 'PREHEATING · 升温定型中'}
                </span>
              </div>

              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 16,
                  letterSpacing: '0.08em',
                  color:
                    currentZone === 'burnt'
                      ? '#f23f50'
                      : currentZone === 'perfect'
                        ? '#1ee683'
                        : '#f4f7fb',
                }}
              >
                {ovenTemp}°C
              </span>
            </div>

            {/* Huge Dramatic Centered Pixel Oven Window */}
            <div className="gb-oven-frame" onClick={handlePullOut}>
              {/* Crisp pixel rivets on outer frame */}
              {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const).map((pos) => {
                const rivetColor =
                  currentZone === 'perfect'
                    ? '#1ee683'
                    : currentZone === 'burnt'
                      ? '#f23f50'
                      : '#f4f7fb';
                return (
                  <span
                    key={pos}
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: pos.startsWith('top') ? 3 : undefined,
                      bottom: pos.startsWith('bottom') ? 3 : undefined,
                      left: pos.endsWith('left') ? 3 : undefined,
                      right: pos.endsWith('right') ? 3 : undefined,
                      width: 4,
                      height: 4,
                      background: rivetColor,
                    }}
                  />
                );
              })}

              {/* Inner red/emerald crisp 2px oven glass cavity */}
              <div
                className={
                  currentZone === 'perfect' ? 'gb-oven-cavity perfect-pulse' : 'gb-oven-cavity'
                }
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  border: `2px solid ${
                    currentZone === 'perfect'
                      ? '#1ee683'
                      : currentZone === 'burnt'
                        ? '#f23f50'
                        : '#d62839'
                  }`,
                  background:
                    currentZone === 'burnt'
                      ? 'radial-gradient(circle at 50% 55%, rgba(214, 40, 57, 0.28) 0%, #07090d 76%)'
                      : currentZone === 'perfect'
                        ? 'radial-gradient(circle at 50% 55%, rgba(30, 230, 131, 0.18) 0%, #07090d 76%)'
                        : 'radial-gradient(circle at 50% 55%, rgba(214, 40, 57, 0.12) 0%, #07090d 76%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {/* Live Rising Pixel Heat Sparks */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    zIndex: 1,
                  }}
                >
                  {OVEN_HEAT_SPARKS.map((spark, idx) => {
                    const sparkColor =
                      currentZone === 'perfect'
                        ? spark.variant === 'snow'
                          ? '#f4f7fb'
                          : '#1ee683'
                        : spark.variant === 'snow'
                          ? '#f4f7fb'
                          : '#f23f50';
                    const peakOpacity =
                      currentZone === 'perfect'
                        ? 0.95
                        : currentZone === 'burnt'
                          ? 0.92
                          : 0.52 + (heat / 100) * 0.28;
                    const sparkStyle = {
                      left: `${spark.left}%`,
                      bottom: `${spark.bottom}px`,
                      width: `${spark.size}px`,
                      height: `${spark.size}px`,
                      backgroundColor: sparkColor,
                      boxShadow:
                        currentZone === 'perfect'
                          ? `0 0 6px ${sparkColor}`
                          : '0 0 0 1px rgba(7, 9, 13, 0.55)',
                      animationDelay: `${spark.delay}s`,
                      animationDuration: `${currentZone === 'burnt' ? spark.duration * 0.78 : spark.duration}s`,
                      '--gb-spark-dx': `${spark.driftX}px`,
                      '--gb-spark-peak': String(peakOpacity),
                      '--gb-spark-mid': String((peakOpacity * 0.62).toFixed(2)),
                    } as CSSProperties;
                    return <span key={idx} className="gb-heat-spark" style={sparkStyle} />;
                  })}
                </div>

                {/* Crisp Emerald Sweet-Spot Corner Brackets & Badge */}
                {currentZone === 'perfect' && (
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 8,
                      pointerEvents: 'none',
                      zIndex: 3,
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: 10,
                        height: 10,
                        borderTop: '2px solid #1ee683',
                        borderLeft: '2px solid #1ee683',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: 10,
                        height: 10,
                        borderTop: '2px solid #1ee683',
                        borderRight: '2px solid #1ee683',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        width: 10,
                        height: 10,
                        borderBottom: '2px solid #1ee683',
                        borderLeft: '2px solid #1ee683',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        width: 10,
                        height: 10,
                        borderBottom: '2px solid #1ee683',
                        borderRight: '2px solid #1ee683',
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        right: 6,
                        bottom: 18,
                        padding: '2px 6px',
                        background: '#07090d',
                        border: '1px solid #1ee683',
                        color: '#1ee683',
                        fontFamily: 'var(--font-pixel)',
                        fontSize: 9,
                        letterSpacing: '0.12em',
                      }}
                    >
                      SWEET SPOT
                    </span>
                  </div>
                )}

                {/* Top pixel heating coils */}
                <div
                  className="gb-coil-bar"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: 12,
                    left: 24,
                    right: 24,
                    height: 4,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(12, 1fr)',
                    gap: 8,
                    zIndex: 2,
                  }}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      style={{
                        background:
                          currentZone === 'perfect'
                            ? '#1ee683'
                            : currentZone === 'burnt'
                              ? '#f23f50'
                              : '#d62839',
                        opacity: 0.45 + (heat / 100) * 0.55,
                      }}
                    />
                  ))}
                </div>

                {/* Rising & browning live cookie */}
                <div
                  style={{
                    transform: `scale(${cookieScale.toFixed(3)})`,
                    transition: 'transform 0.08s linear',
                    zIndex: 2,
                  }}
                >
                  <PixelCookieSvg
                    mold={selectedMold}
                    heat={heat}
                    burnt={false}
                    toppings={{
                      smile: false,
                      sprinkles: false,
                      scarf: false,
                      snowflake: false,
                    }}
                    size={184}
                    className="gb-cookie-oven"
                    showSmoke={heat >= PERFECT_MAX + 6}
                  />
                </div>

                {/* Crisp pixel oven tray / grate line */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: 24,
                    left: '14%',
                    right: '14%',
                    height: 4,
                    background: '#222938',
                    borderTop: '2px solid rgba(244, 247, 251, 0.25)',
                    zIndex: 2,
                  }}
                />

                {/* Bottom pixel heating coils */}
                <div
                  className="gb-coil-bar"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    left: 24,
                    right: 24,
                    height: 3,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(12, 1fr)',
                    gap: 8,
                    zIndex: 2,
                  }}
                >
                  {Array.from({ length: 12 }).map((_, i) => (
                    <span
                      key={i}
                      style={{
                        background:
                          currentZone === 'perfect'
                            ? '#1ee683'
                            : currentZone === 'burnt'
                              ? '#f23f50'
                              : '#d62839',
                        opacity: 0.35 + (heat / 100) * 0.65,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Wide Fullscreen Horizontal Heat Rail */}
            <div style={{ width: 'min(880px, 92vw)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="gb-rail-labels">
                <span style={{ color: '#909cb0', textAlign: 'left' }}>SLATE // UNBAKED</span>
                <span style={{ color: '#1ee683', textAlign: 'center' }}>PERFECT ZONE</span>
                <span style={{ color: '#f23f50', textAlign: 'right' }}>SCORCH // CHARCOAL</span>
              </div>

              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: 24,
                  display: 'flex',
                  border: '2px solid rgba(244, 247, 251, 0.45)',
                  background: '#10141c',
                }}
              >
                {/* Slate Unbaked Zone */}
                <div
                  style={{
                    width: `${PERFECT_MIN}%`,
                    height: '100%',
                    background: '#1c2331',
                    borderRight: '2px solid #07090d',
                  }}
                />
                {/* Emerald Green Perfect Zone */}
                <div
                  style={{
                    width: `${PERFECT_MAX - PERFECT_MIN}%`,
                    height: '100%',
                    background: '#146641',
                    boxShadow: 'inset 0 3px 0 #1ee683, inset 0 -3px 0 #1ee683',
                    borderRight: '2px solid #07090d',
                  }}
                />
                {/* Crimson Scorch Zone */}
                <div
                  style={{
                    width: `${100 - PERFECT_MAX}%`,
                    height: '100%',
                    background: '#5e0f1a',
                    boxShadow: 'inset 0 3px 0 #d62839, inset 0 -3px 0 #d62839',
                  }}
                />

                {/* Sharp Sliding Snow-White Indicator Needle */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: -10,
                    bottom: -10,
                    left: `${clamp(heat, 0, 100)}%`,
                    width: 4,
                    transform: 'translateX(-50%)',
                    background: '#f4f7fb',
                    boxShadow: '0 0 0 2px #07090d',
                    pointerEvents: 'none',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: -4,
                      left: -3,
                      width: 10,
                      height: 4,
                      background: '#f4f7fb',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: -4,
                      left: -3,
                      width: 10,
                      height: 4,
                      background: '#f4f7fb',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Action Button */}
            <button
              type="button"
              className={`px-btn ${currentZone === 'perfect' ? 'emerald' : 'crimson'}`}
              onClick={handlePullOut}
              style={{
                padding: '14px 36px',
                fontSize: 'clamp(14px, 2vw, 16px)',
                letterSpacing: '0.12em',
                maxWidth: '92vw',
              }}
            >
              按 SPACE / ENTER 或点击立刻出炉
            </button>
          </div>
        )}

        {/* ==================== PHASE 3: DECORATE ==================== */}
        {phase === 'decorate' && (
          <div
            className="gb-phase-inner"
            style={{
              gap: 'clamp(16px, 2.8vh, 28px)',
            }}
          >
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 'clamp(10.5px, 1.5vw, 12px)',
                  letterSpacing: '0.16em',
                  color: outcome === 'perfect' ? '#1ee683' : '#909cb0',
                }}
              >
                {outcome === 'perfect'
                  ? `PERFECT BAKE · +100 BASE  //  TOTAL ${baseScore + toppingBonus} PTS`
                  : `SOFT BAKE · +50 BASE  //  TOTAL ${baseScore + toppingBonus} PTS`}
              </span>
              <h3
                style={{
                  margin: 0,
                  fontSize: 'clamp(19px, 2.5vw, 28px)',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: '#f4f7fb',
                }}
              >
                为刚出炉的{moldMeta.name}点缀糖霜
              </h3>
            </div>

            {/* Giant Cookie Center Stage */}
            <div
              className="gb-decorate-stage"
              style={{
                background:
                  outcome === 'perfect'
                    ? 'radial-gradient(circle, rgba(30, 230, 131, 0.14) 0%, transparent 68%)'
                    : 'radial-gradient(circle, rgba(244, 247, 251, 0.08) 0%, transparent 68%)',
              }}
            >
              <PixelCookieSvg
                mold={selectedMold}
                heat={bakedHeat}
                burnt={false}
                toppings={toppings}
                size={224}
                className="gb-cookie-decorate"
              />
            </div>

            {/* 4 Frameless Toggle Buttons */}
            <div className="gb-topping-grid" role="group" aria-label="选择糖霜装饰">
              {TOPPINGS.map((item) => {
                const active = toppings[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    className={`gb-topping-btn${active ? ' active' : ''}`}
                    onClick={() => toggleTopping(item.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        aria-hidden="true"
                        style={{
                          width: 10,
                          height: 10,
                          background: active ? item.swatch : 'transparent',
                          border: `2px solid ${active ? item.swatch : 'rgba(244, 247, 251, 0.35)'}`,
                          display: 'inline-block',
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontSize: 'clamp(13.5px, 1.8vw, 15px)',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                        }}
                      >
                        {item.label}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-pixel)',
                        fontSize: 11,
                        letterSpacing: '0.1em',
                        color: active ? '#1ee683' : 'rgba(144, 156, 176, 0.6)',
                      }}
                    >
                      {active ? `ON · +${item.bonus}` : `OFF · +${item.bonus}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="px-btn emerald"
              onClick={handleBoxComplete}
              style={{ padding: '14px 52px', fontSize: 16, letterSpacing: '0.18em' }}
            >
              装盒完成
            </button>
          </div>
        )}

        {/* ==================== PHASE 4: RESULT (BURNT EASTER EGG OR BAKED) ==================== */}
        {phase === 'result' && outcome === 'burnt' && (
          <div
            className={`gb-result-screen${shakeResult ? ' anim-shake' : ''}`}
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(214, 40, 57, 0.2) 0%, rgba(16, 20, 28, 0.55) 38%, #07090d 74%)',
            }}
          >
            <div className="gb-result-inner">
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 'clamp(10.5px, 1.5vw, 12px)',
                  letterSpacing: '0.2em',
                  color: '#f23f50',
                  borderBottom: '2px solid #d62839',
                  paddingBottom: 6,
                }}
              >
                HIDDEN EASTER EGG // CHARCOAL COOKIE
              </span>

              <PixelCookieSvg
                mold={selectedMold}
                heat={96}
                burnt
                toppings={{
                  smile: false,
                  sprinkles: false,
                  scarf: false,
                  snowflake: false,
                }}
                size={236}
                className="gb-cookie-result"
                svgRef={resultSvgRef}
                showSmoke
              />

              <p
                style={{
                  margin: 0,
                  maxWidth: 680,
                  fontSize: 'clamp(18px, 3vw, 30px)',
                  fontWeight: 700,
                  lineHeight: 1.5,
                  letterSpacing: '0.08em',
                  color: '#f4f7fb',
                }}
              >
                “它烤成了一块委屈的
                <span style={{ color: '#f23f50' }}>黑炭姜饼</span>
                … 连客厅里的小狗闻了都扭头就跑！”
              </p>

              <span
                style={{
                  fontSize: 13,
                  color: 'var(--c-mist)',
                  letterSpacing: '0.06em',
                  lineHeight: 1.6,
                }}
              >
                已触发隐藏彩蛋记录 · 下次试着在翡翠绿区出炉解锁圣诞树挂饰
              </span>

              <div className="gb-result-actions">
                <button
                  type="button"
                  data-gb-action="secondary"
                  className="px-btn emerald"
                  disabled={stickerStatus === 'saving'}
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                    void handleExportSticker();
                  }}
                  style={{ padding: '13px 26px', fontSize: 14.5, letterSpacing: '0.1em' }}
                >
                  {stickerStatus === 'saving'
                    ? '导出贴纸中…'
                    : stickerStatus === 'saved'
                      ? '✓ 已保存 512×512 贴纸'
                      : '下载像素饼干贴纸 (PNG)'}
                </button>
                <button
                  type="button"
                  className="px-btn crimson"
                  onClick={handleBakeAgain}
                  style={{ padding: '13px 34px', fontSize: 15 }}
                >
                  再烤一炉
                </button>
                <button
                  type="button"
                  data-gb-action="secondary"
                  className="px-btn ghost"
                  onClick={onClose}
                  style={{ padding: '13px 30px', fontSize: 15 }}
                >
                  回到厨房
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === 'result' && outcome !== 'burnt' && (
          <div
            className="gb-result-screen"
            style={{
              background:
                outcome === 'perfect'
                  ? 'radial-gradient(circle at 50% 40%, rgba(30, 230, 131, 0.14) 0%, #07090d 68%)'
                  : 'radial-gradient(circle at 50% 40%, rgba(244, 247, 251, 0.08) 0%, #07090d 68%)',
            }}
          >
            <div className="gb-result-inner">
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 'clamp(10.5px, 1.5vw, 12px)',
                  letterSpacing: '0.2em',
                  color: outcome === 'perfect' ? '#1ee683' : '#909cb0',
                }}
              >
                {outcome === 'perfect' ? 'PERFECT GIFT BOX // 完美出炉' : 'WARM GIFT BOX // 柔和出炉'}
              </span>

              <PixelCookieSvg
                mold={selectedMold}
                heat={bakedHeat}
                burnt={false}
                toppings={toppings}
                size={224}
                className="gb-cookie-result"
                svgRef={resultSvgRef}
              />

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 'clamp(34px, 5vw, 52px)',
                    color: outcome === 'perfect' ? '#1ee683' : '#f4f7fb',
                    lineHeight: 1,
                  }}
                >
                  {finalScore}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 14,
                    color: 'var(--c-mist)',
                    letterSpacing: '0.12em',
                  }}
                >
                  PTS
                </span>
              </div>

              <p
                style={{
                  margin: 0,
                  maxWidth: 540,
                  fontSize: 'clamp(13.5px, 1.8vw, 15px)',
                  lineHeight: 1.7,
                  color: 'rgba(244, 247, 251, 0.88)',
                  letterSpacing: '0.05em',
                }}
              >
                {outcome === 'perfect'
                  ? moldMeta.perfectNote
                  : `${moldMeta.name}烤得软糯清甜，但还没达到酥脆焦香的黄金临界点。`}
              </p>

              <div
                style={{
                  borderLeft: `3px solid ${outcome === 'perfect' ? '#1ee683' : 'var(--c-mist)'}`,
                  padding: '6px 14px',
                  fontSize: 12.5,
                  letterSpacing: '0.06em',
                  lineHeight: 1.55,
                  textAlign: 'left',
                  color: outcome === 'perfect' ? '#1ee683' : 'var(--c-mist)',
                }}
              >
                {outcome === 'perfect'
                  ? '已解锁圣诞树挂饰「糖霜姜饼人」 · 已挂至客厅圣诞树'
                  : '提示：让白色指针停在翡翠绿区出炉即可解锁「糖霜姜饼人挂饰」'}
              </div>

              <div className="gb-result-actions">
                <button
                  type="button"
                  data-gb-action="secondary"
                  className="px-btn emerald"
                  disabled={stickerStatus === 'saving'}
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                    void handleExportSticker();
                  }}
                  style={{ padding: '13px 26px', fontSize: 14.5, letterSpacing: '0.1em' }}
                >
                  {stickerStatus === 'saving'
                    ? '导出贴纸中…'
                    : stickerStatus === 'saved'
                      ? '✓ 已保存 512×512 贴纸'
                      : '下载像素饼干贴纸 (PNG)'}
                </button>
                <button
                  type="button"
                  className="px-btn crimson"
                  onClick={handleBakeAgain}
                  style={{ padding: '13px 34px', fontSize: 15 }}
                >
                  再烤一炉
                </button>
                <button
                  type="button"
                  data-gb-action="secondary"
                  className="px-btn ghost"
                  onClick={onClose}
                  style={{ padding: '13px 30px', fontSize: 15 }}
                >
                  回到厨房
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </FullscreenShell>
  );
};

import { useEffect, useRef, useState } from 'react';
import type { FC } from 'react';

export interface OpeningSnowCanvasProps {
  isActive: boolean;
  hasCompletedIntro: boolean;
  audioUnlocked: boolean;
  onIntroReady: () => void;
  onStartExplore: () => void;
  onEnableAudio: () => void;
}

interface Snowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  swayAmp: number;
  swayFreq: number;
  alpha: number;
  tint: string;
}

// Exact logical vertical ratios matching /assets/v3/panorama.png (2122 x 270) left edge:
// - Transparent sky void:      y = 0 .. 208/270 (live L1/L2 parallax layers shine through)
// - Snow surface (#eef5fc):    y = 208/270 .. 216/270 (locked seamlessly to 208/270 crest)
// - Snow ice shadow (#b8cde4): y = 216/270 .. 221/270
// - Cobblestone cutaway:       y = 221/270 .. 236/270
// - Cutaway void (#07090d):    y = 237/270 .. 270/270
const PANORAMA_LOGICAL_H = 270;
const SNOW_TOP_ROW = 208;
const SNOW_BASE_ROW = 221;
const EARTH_BOTTOM_ROW = 237;

const CELL_SIZE = 4;
const INTRO_DURATION_MS = 3000;

const FLAKE_TINTS = ['#ffffff', '#f4f7fb', '#eef5fc', '#b6cedf'] as const;
const STONE_SHADES = ['#4a3a35', '#3a2d2f', '#32282d', '#29232a', '#211c24'] as const;
const STONE_HIGHLIGHTS = ['#5b473f', '#4c3c38', '#3e3236'] as const;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash2D(a: number, b: number): number {
  let n = Math.imul(a, 374761393) + Math.imul(b, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function computeSnowCap(col: number, cols: number, rightEdgeSnowH: number): number {
  const t = cols > 1 ? col / (cols - 1) : 1;
  // Smoothly flatten all wave undulation to exact rightEdgeSnowH by t = 0.90
  const seamLock = smoothstep(0.66, 0.9, t);
  const wave1 = Math.sin(t * Math.PI * 2.15 - 0.55) * 0.22;
  const wave2 = Math.sin(t * Math.PI * 4.6 + 0.9) * 0.09;
  const leftGentleRise = (1 - t) * (1 - t) * 0.12;
  const undulation = (wave1 + wave2 + leftGentleRise) * (1 - seamLock);
  return Math.max(4, rightEdgeSnowH * (1 + undulation));
}

function createFlake(width: number, height: number, scatterY: boolean): Snowflake {
  const roll = Math.random();
  // Crisp sharp 16-bit square pixel snowflakes strictly 3px..5px
  const size = roll < 0.46 ? 3 : roll < 0.82 ? 4 : 5;
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height * 0.74 : -size - Math.random() * height * 0.22,
    vx: 0,
    vy: 34 + size * 13 + Math.random() * 24,
    size,
    phase: Math.random() * Math.PI * 2,
    swayAmp: 12 + Math.random() * 20,
    swayFreq: 0.65 + Math.random() * 0.85,
    alpha: 0.52 + ((size - 2) / 3) * 0.45,
    tint: FLAKE_TINTS[Math.floor(Math.random() * FLAKE_TINTS.length)],
  };
}

export const OpeningSnowCanvas: FC<OpeningSnowCanvasProps> = ({
  isActive,
  hasCompletedIntro,
  audioUnlocked,
  onIntroReady,
  onStartExplore,
  onEnableAudio,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [ready, setReady] = useState<boolean>(hasCompletedIntro);

  const isActiveRef = useRef<boolean>(isActive);
  const readyRef = useRef<boolean>(hasCompletedIntro);
  const introCalledRef = useRef<boolean>(hasCompletedIntro);
  const onIntroReadyRef = useRef(onIntroReady);

  useEffect(() => {
    isActiveRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    onIntroReadyRef.current = onIntroReady;
  }, [onIntroReady]);

  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
  });

  // Sync if hasCompletedIntro becomes true externally
  useEffect(() => {
    if (hasCompletedIntro && !readyRef.current) {
      readyRef.current = true;
      introCalledRef.current = true;
      setReady(true);
    }
  }, [hasCompletedIntro]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = Math.max(320, container.clientWidth || window.innerWidth);
    let height = Math.max(320, container.clientHeight || window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let pxUnit = height / PANORAMA_LOGICAL_H;
    let snowTopRightY = Math.floor(SNOW_TOP_ROW * pxUnit);
    let baselineY = Math.round(SNOW_BASE_ROW * pxUnit);
    let earthBottomY = Math.round(EARTH_BOTTOM_ROW * pxUnit);
    let rightEdgeSnowH = Math.max(6, baselineY - snowTopRightY);

    let cols = Math.ceil(width / CELL_SIZE) + 1;
    let heights = new Float32Array(cols);
    let smoothBuf = new Float32Array(cols);
    let caps = new Float32Array(cols);

    const recomputeMetrics = () => {
      pxUnit = height / PANORAMA_LOGICAL_H;
      snowTopRightY = Math.floor(SNOW_TOP_ROW * pxUnit);
      baselineY = Math.round(SNOW_BASE_ROW * pxUnit);
      earthBottomY = Math.round(EARTH_BOTTOM_ROW * pxUnit);
      rightEdgeSnowH = Math.max(6, baselineY - snowTopRightY);
    };

    const rebuildCaps = () => {
      caps = new Float32Array(cols);
      for (let i = 0; i < cols; i++) {
        caps[i] = computeSnowCap(i, cols, rightEdgeSnowH);
      }
    };

    const seedSettledSnow = () => {
      for (let i = 0; i < cols; i++) {
        heights[i] = caps[i];
      }
    };

    let subsurfaceCanvas: HTMLCanvasElement | null = null;
    let subsurfaceY = 0;

    const rebuildSubsurfaceCache = () => {
      const startY = Math.max(0, earthBottomY - Math.round(2 * pxUnit));
      const subH = Math.max(4, height - startY);
      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.ceil(width));
      off.height = Math.max(1, Math.ceil(subH));
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.imageSmoothingEnabled = false;

      const u = Math.max(2, Math.round(pxUnit));
      const rowToY = (logicalRow: number) =>
        Math.round(logicalRow * pxUnit) - startY;

      // Base soil strata bands matching /assets/v3/panorama_1x.png (x = 0, y = 235..270)
      const strataBands: ReadonlyArray<{
        r0: number;
        r1: number;
        bg: string;
        specks: readonly string[];
      }> = [
        { r0: 235, r1: 243, bg: '#181822', specks: ['#1e1c26', '#12131c'] },
        { r0: 243, r1: 257, bg: '#12151f', specks: ['#171a26', '#0e111a'] },
        { r0: 257, r1: 266, bg: '#0d1018', specks: ['#11141e', '#0a0c13'] },
        { r0: 266, r1: 268, bg: '#090b11', specks: ['#0a0c13'] },
        { r0: 268, r1: 270, bg: '#07090d', specks: [] },
      ];

      for (const band of strataBands) {
        const y0 = Math.max(0, rowToY(band.r0));
        const y1 = Math.min(subH, rowToY(band.r1));
        if (y1 <= y0) continue;
        octx.fillStyle = band.bg;
        octx.fillRect(0, y0, width, y1 - y0);

        if (band.specks.length > 0) {
          const colsS = Math.ceil(width / u);
          for (let py = y0; py < y1; py += u) {
            const rowSeed = Math.floor((py + startY) / u);
            for (let cx = 0; cx < colsS; cx++) {
              const distFromRight = colsS - 1 - cx;
              const h = hash2D(distFromRight + 19, rowSeed + 53);
              if (h > 0.62) {
                octx.fillStyle = band.specks[Math.floor(h * 17) % band.specks.length];
                octx.fillRect(cx * u, py, u, u);
              }
            }
          }
        }
      }

      // 4 staggered buried winter slate-stone courses anchored cleanly to the right seam
      const courses: ReadonlyArray<{
        r0: number;
        hRows: number;
        stepRows: number;
        stagger: number;
        body: string;
        altBody: string;
        hi: string;
        shadow: string;
        skipChance: number;
      }> = [
        {
          r0: 236,
          hRows: 4,
          stepRows: 12,
          stagger: 2,
          body: '#342c32',
          altBody: '#2b242c',
          hi: '#3f363d',
          shadow: '#121118',
          skipChance: 0.12,
        },
        {
          r0: 242,
          hRows: 5,
          stepRows: 13,
          stagger: 7,
          body: '#282b38',
          altBody: '#1b1e2a',
          hi: '#343948',
          shadow: '#0e1018',
          skipChance: 0.16,
        },
        {
          r0: 250,
          hRows: 6,
          stepRows: 15,
          stagger: 4,
          body: '#202532',
          altBody: '#191e2a',
          hi: '#2c3242',
          shadow: '#0b0d14',
          skipChance: 0.18,
        },
        {
          r0: 258,
          hRows: 5,
          stepRows: 16,
          stagger: 9,
          body: '#181d29',
          altBody: '#141822',
          hi: '#222938',
          shadow: '#090b11',
          skipChance: 0.24,
        },
      ];

      for (let cIdx = 0; cIdx < courses.length; cIdx++) {
        const c = courses[cIdx];
        const ry = rowToY(c.r0);
        const rh = Math.max(u * 2, Math.round(c.hRows * pxUnit));
        const stepPx = Math.max(u * 6, Math.round(c.stepRows * pxUnit));
        const stagPx = Math.round(c.stagger * pxUnit);

        for (let fromRight = -stagPx; fromRight < width + stepPx; fromRight += stepPx) {
          const colId = Math.floor((fromRight + stagPx) / stepPx);
          const n1 = hash2D(colId + 41 + cIdx * 17, cIdx + 7);
          const n2 = hash2D(colId + 89 + cIdx * 23, cIdx + 29);
          if (n1 < c.skipChance) continue;

          const bw = Math.max(u * 4, Math.round(stepPx - u * (2.2 + n2 * 1.4)));
          const bx = Math.round(width - fromRight - stepPx + Math.round((n1 - 0.5) * u));
          if (bx + bw < 0 || bx > width) continue;

          // Rounded pixel slate block (clipped corners by 1 logical pixel unit)
          octx.fillStyle = n2 > 0.52 ? c.body : c.altBody;
          octx.fillRect(bx + u, ry, Math.max(u, bw - u * 2), rh);
          octx.fillRect(bx, ry + u, bw, Math.max(u, rh - u * 2));

          // Crisp 1-unit cool top bevel highlight
          octx.fillStyle = c.hi;
          octx.fillRect(bx + u, ry, Math.max(u, bw - u * 2), u);

          // Crisp 1-unit deep underside shadow
          octx.fillStyle = c.shadow;
          octx.fillRect(bx + u, ry + rh, Math.max(u, bw - u * 2), u);
        }
      }

      // Subtle scattered frost-blue winter mineral flecks (matching Act 1 buried frost glints)
      const fleckCount = Math.max(3, Math.floor(width / (pxUnit * 64)));
      for (let f = 0; f < fleckCount; f++) {
        const nx = hash2D(f + 13, 97);
        const ny = hash2D(f + 47, 131);
        const fx = Math.round(width - (nx * 0.92 + 0.04) * width);
        const fy = rowToY(247 + Math.floor(ny * 13));
        octx.fillStyle = '#6080a0';
        octx.fillRect(fx, fy, u, u);
        octx.fillStyle = '#8eb2d2';
        octx.fillRect(fx + u, fy, u, u);
        octx.fillStyle = '#405872';
        octx.fillRect(fx, fy + u, u, u);
      }

      // Strict #07090d fade on very bottom 2 logical rows so viewport bottom never clips mid-stone
      const bottomFadeY = Math.max(0, rowToY(268));
      octx.fillStyle = '#07090d';
      octx.fillRect(0, bottomFadeY, width, Math.max(0, subH - bottomFadeY));

      subsurfaceCanvas = off;
      subsurfaceY = startY;
    };

    const applyCanvasSize = (preserveSnow: boolean) => {
      const nextW = Math.max(320, container.clientWidth || window.innerWidth);
      const nextH = Math.max(320, container.clientHeight || window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const prevCols = cols;
      const prevHeights = heights;
      const prevCaps = caps;

      width = nextW;
      height = nextH;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      recomputeMetrics();
      rebuildSubsurfaceCache();
      cols = Math.ceil(width / CELL_SIZE) + 1;
      heights = new Float32Array(cols);
      smoothBuf = new Float32Array(cols);
      rebuildCaps();

      if (readyRef.current) {
        seedSettledSnow();
      } else if (preserveSnow && prevCols > 1) {
        for (let i = 0; i < cols; i++) {
          const srcIdx = Math.min(
            prevCols - 1,
            Math.round((i / Math.max(1, cols - 1)) * (prevCols - 1))
          );
          const ratio = prevCaps[srcIdx] > 0 ? prevHeights[srcIdx] / prevCaps[srcIdx] : 0;
          heights[i] = clamp(ratio, 0, 1) * caps[i];
        }
      }
    };

    applyCanvasSize(false);

    const flakeCount = Math.min(200, Math.max(115, Math.floor(width / 8)));
    const flakes: Snowflake[] = [];
    for (let i = 0; i < flakeCount; i++) {
      const f = createFlake(width, height, true);
      if (!readyRef.current) {
        f.y = -Math.random() * height * 0.45 + Math.random() * height * 0.56;
        f.vy *= 1.12;
      }
      flakes.push(f);
    }

    const resizeObserver = new ResizeObserver(() => {
      applyCanvasSize(true);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedMs = readyRef.current ? INTRO_DURATION_MS : 0;
    let revealAlpha = readyRef.current ? 1 : 0;
    let clock = 0;

    const depositSnow = (x: number, size: number) => {
      const centerCol = Math.round(x / CELL_SIZE);
      const isIntroPhase = elapsedMs < INTRO_DURATION_MS;
      const baseAmount = isIntroPhase ? 1.45 + size * 0.45 : 0.25 + size * 0.08;
      const radius = 5;

      for (let offset = -radius; offset <= radius; offset++) {
        const idx = centerCol + offset;
        if (idx < 0 || idx >= cols) continue;
        const weight = Math.exp(-(offset * offset) / 7.2);
        const cap = caps[idx];
        const headroom = Math.max(0, 1 - heights[idx] / Math.max(1, cap));
        heights[idx] = Math.min(cap, heights[idx] + baseAmount * weight * (0.14 + 0.86 * headroom));
      }
    };

    const relaxSnowdrift = () => {
      for (let pass = 0; pass < 2; pass++) {
        smoothBuf[0] = heights[0] * 0.78 + heights[Math.min(1, cols - 1)] * 0.22;
        smoothBuf[cols - 1] =
          heights[cols - 1] * 0.82 + heights[Math.max(0, cols - 2)] * 0.18;
        for (let i = 1; i < cols - 1; i++) {
          const avg = (heights[i - 1] + heights[i] * 2 + heights[i + 1]) * 0.25;
          smoothBuf[i] = heights[i] + (avg - heights[i]) * 0.22;
        }
        for (let i = 0; i < cols; i++) {
          heights[i] = Math.min(caps[i], smoothBuf[i]);
        }
      }
    };

    /**
     * Exact warm-charcoal organic rounded pixel cobblestone foundation
     * matching /assets/v3/panorama.png Act 1 left edge (y = 221..236/270)
     */
    const drawCobblestoneCutaway = (alpha: number) => {
      if (alpha <= 0.01) return;
      const earthH = Math.max(4, earthBottomY - baselineY);
      const u = Math.max(2, Math.round(pxUnit));

      ctx.save();
      ctx.globalAlpha = alpha;

      // Deep dark mortar base matching Act 1 (#0c0d14)
      ctx.fillStyle = '#0c0d14';
      ctx.fillRect(0, baselineY, width, earthH);

      // 3 staggered organic pixel pebble rows anchored cleanly to the right seam
      const rowDefs = [
        { yOff: 0, hUnits: 5, stepUnits: 9, shadeBias: 0 },
        { yOff: 5, hUnits: 5, stepUnits: 8, shadeBias: 1 },
        { yOff: 10, hUnits: 4, stepUnits: 9, shadeBias: 3 },
      ];

      for (let rIdx = 0; rIdx < rowDefs.length; rIdx++) {
        const rd = rowDefs[rIdx];
        const ry = baselineY + Math.round(rd.yOff * pxUnit);
        const rh = Math.max(u * 2, Math.round(rd.hUnits * pxUnit));
        const stepPx = Math.max(u * 6, Math.round(rd.stepUnits * pxUnit));
        const stagger = rIdx === 1 ? Math.round(stepPx * 0.48) : rIdx === 2 ? Math.round(stepPx * 0.22) : 0;

        for (let fromRight = -stagger; fromRight < width + stepPx; fromRight += stepPx) {
          const colId = Math.floor((fromRight + stagger) / stepPx);
          const n1 = hash2D(colId + 31, rIdx + 11);
          const n2 = hash2D(colId + 73, rIdx + 23);

          // Organic irregular bottom silhouette dissolving into #07090d
          if (rIdx === 2 && n1 < 0.28) continue;

          const bw = Math.max(u * 4, Math.round(stepPx - u * (1.2 + n2 * 1.1)));
          const bx = Math.round(width - fromRight - stepPx + Math.round((n1 - 0.5) * u));
          if (bx + bw < 0 || bx > width) continue;

          const clampedH = Math.min(rh, earthBottomY - ry);
          if (clampedH < u * 2) continue;

          const shadeIdx = Math.min(
            STONE_SHADES.length - 1,
            rd.shadeBias + (Math.floor(n1 * 3) % 3)
          );
          const bodyColor = STONE_SHADES[shadeIdx];

          // Rounded pixel pebble shape (cut corners by 1 logical pixel unit)
          ctx.fillStyle = bodyColor;
          ctx.fillRect(bx + u, ry, Math.max(u, bw - u * 2), clampedH);
          ctx.fillRect(bx, ry + u, bw, Math.max(u, clampedH - u * 2));

          // Warm top-left stone bevel highlight on upper two pebble courses (matching Act 1)
          if (rIdx < 2) {
            ctx.fillStyle = STONE_HIGHLIGHTS[Math.floor(n2 * STONE_HIGHLIGHTS.length) % STONE_HIGHLIGHTS.length];
            ctx.fillRect(bx + u, ry + (rIdx === 0 ? 0 : u), Math.max(u, bw - u * 3), u);
          }

          // Deep underside shadow lip
          ctx.fillStyle = '#15131c';
          ctx.fillRect(bx + u, ry + clampedH - u, Math.max(u, bw - u * 2), u);
        }
      }

      ctx.restore();
    };

    const drawSnowdrift = () => {
      const u = Math.max(2, Math.round(pxUnit));
      const snapStep = Math.max(2, u);
      const exactSeamTopY = Math.floor(SNOW_TOP_ROW * pxUnit);

      for (let i = 0; i < cols; i++) {
        const h = heights[i];
        if (h < 1) continue;

        const x = i * CELL_SIZE;
        const t = cols > 1 ? i / (cols - 1) : 1;

        // Guarantee ZERO vertical seam on the right edge (t >= 0.90) matching panorama.png y = 208/270
        const isSeamZone = t >= 0.9 && readyRef.current;
        const rawTopY = baselineY - Math.max(2, Math.round(h / snapStep) * snapStep);
        const seamBlend = readyRef.current ? smoothstep(0.84, 0.9, t) : 0;
        const topY = isSeamZone
          ? exactSeamTopY
          : Math.round(rawTopY * (1 - seamBlend) + exactSeamTopY * seamBlend);
        const totalH = Math.max(2, baselineY - topY);

        // Scalloped icy-blue underside matching Act 1's bumpy snow lip (#b6cedf / #dee8ef)
        const distFromRight = width - x;
        const scallopPhase = Math.floor(distFromRight / Math.max(u * 2, 6));
        const scallopDip = isSeamZone
          ? 0
          : (scallopPhase % 3 === 0 ? 1 : scallopPhase % 3 === 1 ? 0 : -1) * u;
        const icyStartOffset = Math.max(
          u * 2,
          Math.round(totalH * (isSeamZone ? 0.68 : 0.62)) + scallopDip
        );

        // Crisp pure-white snow body matching Act 1 (#ffffff / #fefefe)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, topY, CELL_SIZE, totalH);

        // Lower icy blue shadow tier (#dee8ef -> #b6cedf)
        if (totalH >= u * 3) {
          const shadowTop = Math.min(baselineY - u, topY + icyStartOffset);
          const shadowH = Math.max(u, baselineY - shadowTop);
          ctx.fillStyle = '#dee8ef';
          ctx.fillRect(x, shadowTop, CELL_SIZE, shadowH);

          const deepTop = Math.min(baselineY - u, shadowTop + u);
          ctx.fillStyle = '#b6cedf';
          ctx.fillRect(x, deepTop, CELL_SIZE, Math.max(u, baselineY - deepTop));

          // Scalloped 1-unit cool lip overhanging top of cobblestones (just like Act 1)
          if (!isSeamZone && scallopPhase % 3 === 0) {
            ctx.fillStyle = '#a4bdd6';
            ctx.fillRect(x, baselineY, CELL_SIZE, Math.max(2, u));
          }
        }
      }
    };

    const drawFootprints = (alpha: number) => {
      if (alpha <= 0.01) return;
      const stepCount = 12;
      const u = Math.max(2, Math.round(pxUnit));

      for (let i = 0; i < stepCount; i++) {
        const progress = i / (stepCount - 1);
        const stepThreshold = progress * 0.7;
        const stepAlpha = clamp((alpha - stepThreshold) / 0.3, 0, 1);
        if (stepAlpha <= 0.01) continue;

        const fx = width * (0.34 + progress * 0.61);
        const col = clamp(Math.round(fx / CELL_SIZE), 0, cols - 1);
        const colH = heights[col];
        if (colH < u * 2) continue;

        const surfaceY = baselineY - colH;
        const isLeftFoot = i % 2 === 0;
        const offsetIntoSnow = Math.round(colH * (isLeftFoot ? 0.24 : 0.44));
        const fy = Math.min(baselineY - u, surfaceY + offsetIntoSnow);

        const px = Math.round(fx / 2) * 2;
        const py = Math.round(fy / 2) * 2;

        // Crisp cool-slate pixel depression heading right toward Act 1
        ctx.fillStyle = `rgba(116, 142, 174, ${stepAlpha * (0.36 + progress * 0.22)})`;
        ctx.fillRect(px, py, Math.max(6, u * 2), Math.max(2, u));
        ctx.fillStyle = `rgba(68, 88, 118, ${stepAlpha * 0.35})`;
        ctx.fillRect(px + Math.max(2, Math.round(u * 0.7)), py + 1, Math.max(3, u), Math.max(2, u - 1));
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!isActiveRef.current) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      clock += dt;

      if (!readyRef.current) {
        elapsedMs += dt * 1000;
        // Organic ease-out accumulation curve ensures snowbank reaches exact Act 1 height by ~3s
        const tNorm = clamp(elapsedMs / INTRO_DURATION_MS, 0, 1);
        const easedFill = 1 - Math.pow(1 - tNorm, 2.2);
        for (let i = 0; i < cols; i++) {
          const targetH = caps[i] * easedFill;
          if (heights[i] < targetH) {
            heights[i] += (targetH - heights[i]) * Math.min(1, dt * 4.5);
          }
        }

        if (elapsedMs >= INTRO_DURATION_MS) {
          readyRef.current = true;
          seedSettledSnow();
          setReady(true);
          if (!introCalledRef.current) {
            introCalledRef.current = true;
            onIntroReadyRef.current();
          }
        }
      } else {
        if (revealAlpha < 1) {
          revealAlpha = Math.min(1, revealAlpha + dt * 0.75);
        }
        // Keep seam smoothly topped off at exact cap height
        for (let i = 0; i < cols; i++) {
          if (heights[i] < caps[i]) {
            heights[i] = Math.min(caps[i], heights[i] + (caps[i] - heights[i]) * Math.min(1, dt * 6));
          }
        }
      }

      // Decay pointer winter-breeze velocity smoothly
      const ptr = pointerRef.current;
      ptr.vx *= Math.pow(0.08, dt);
      ptr.vy *= Math.pow(0.08, dt);

      // 1. Clear full canvas so live L1/L2 parallax night sky shines seamlessly through above ground
      ctx.clearRect(0, 0, width, height);

      // 2. Strictly opaque #07090d cutaway mask BELOW earthBottomY so stars/moon never show underneath
      const earthAlpha = readyRef.current
        ? 1
        : clamp(Math.pow(elapsedMs / INTRO_DURATION_MS, 0.75) * 1.15, 0, 1);
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, earthBottomY, width, height - earthBottomY);

      // 3. Layered 16-bit winter subsurface soil & buried slate stones matching Act 1 cutaway
      if (subsurfaceCanvas && earthAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = earthAlpha;
        ctx.drawImage(subsurfaceCanvas, 0, subsurfaceY);
        ctx.restore();
      }

      // 4. Organic warm-charcoal pixel cobblestone cutaway earth (y = 221/270 .. 236/270)
      drawCobblestoneCutaway(earthAlpha);

      // 4. Update & draw crisp sharp 16-bit square pixel snowflakes (3px..5px)
      const breezeRadius = 138;
      const breezeRadiusSq = breezeRadius * breezeRadius;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const swayX = Math.sin(clock * f.swayFreq + f.phase) * f.swayAmp;

        if (ptr.active) {
          const dx = f.x - ptr.x;
          const dy = f.y - ptr.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < breezeRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const influence = (1 - dist / breezeRadius) * (1 - dist / breezeRadius);
            const push = influence * 210 * dt;
            f.vx += (dx / dist) * push * 0.6 + ptr.vx * influence * 0.34;
            f.vy += (dy / dist) * push * 0.25 + ptr.vy * influence * 0.18;
          }
        }

        f.vx *= Math.pow(0.18, dt);
        const targetVy = 34 + f.size * 13;
        f.vy += (targetVy - f.vy) * Math.min(1, dt * 1.8);

        f.x += (swayX + f.vx) * dt;
        f.y += f.vy * dt;

        if (f.x < -8) f.x += width + 16;
        if (f.x > width + 8) f.x -= width + 16;

        // Snowdrift collision against exact baselineY - heights[col]
        const col = clamp(Math.round(f.x / CELL_SIZE), 0, cols - 1);
        const groundY = baselineY - heights[col];
        if (f.y + f.size >= groundY) {
          depositSnow(f.x, f.size);
          f.x = Math.random() * width;
          f.y = -f.size - Math.random() * 44;
          f.vx = 0;
          f.vy = 34 + f.size * 13 + Math.random() * 22;
          f.phase = Math.random() * Math.PI * 2;
        }

        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = f.tint;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }
      ctx.globalAlpha = 1;

      // 5. Smooth & render accumulated snowdrift + right-heading pixel footprints
      relaxSnowdrift();
      drawSnowdrift();
      drawFootprints(revealAlpha);

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  const handlePointerMove = (clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const nx = clientX - rect.left;
    const ny = clientY - rect.top;
    const ptr = pointerRef.current;
    if (ptr.active) {
      ptr.vx = clamp((nx - ptr.x) * 18, -420, 420);
      ptr.vy = clamp((ny - ptr.y) * 14, -320, 320);
    }
    ptr.x = nx;
    ptr.y = ny;
    ptr.active = true;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => handlePointerMove(e.clientX, e.clientY)}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      onTouchMove={(e) => {
        if (e.touches.length > 0) {
          handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: 'transparent',
      }}
    >
      <style>{`
        @keyframes openingCueNudge {
          0%, 100% { opacity: 0.86; transform: translateX(0); }
          50% { opacity: 1; transform: translateX(4px); }
        }
        .opening-explore-btn:hover,
        .opening-explore-btn:focus-visible {
          border-bottom-color: #f23f50 !important;
          color: #ffffff !important;
        }
        .opening-audio-btn:hover,
        .opening-audio-btn:focus-visible {
          color: #f4f7fb !important;
        }
      `}</style>

      {/* Crisp 16-bit snowfall, snowdrift heightmap & cobblestone cutaway */}
      <canvas
        ref={canvasRef}
        className="pixel-art"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />

      {/* Minimalist frameless editorial prompt anchored at right-center-bottom */}
      <div
        data-no-pan="true"
        style={{
          position: 'absolute',
          right: 'clamp(18px, 3vw, 42px)',
          bottom: '27vh',
          width: 'max-content',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '10px',
          opacity: ready ? 1 : 0,
          transform: ready ? 'translateY(0)' : 'translateY(8px)',
          transition: 'opacity 1s ease 0.15s, transform 1s ease 0.15s',
          pointerEvents: ready ? 'auto' : 'none',
        }}
      >
        <button
          type="button"
          className="opening-explore-btn"
          onClick={(e) => {
            e.stopPropagation();
            onStartExplore();
          }}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: '2px solid #d62839',
            padding: '6px 2px',
            whiteSpace: 'nowrap',
            color: '#f4f7fb',
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(14px, 1.3vw, 16px)',
            fontWeight: 600,
            letterSpacing: '0.1em',
            cursor: 'pointer',
            outline: 'none',
            textShadow: '0 2px 0 #07090d, 0 0 12px rgba(7, 9, 13, 0.9)',
            animation: ready ? 'openingCueNudge 3.2s ease-in-out infinite' : 'none',
            transition: 'color 0.2s ease, border-color 0.2s ease',
          }}
        >
          滚动或滑动，走入雪夜 →
        </button>

        {/* Keep fixed slot height so unlocking audio on pointerdown NEVER shifts the explore button above! */}
        <button
          type="button"
          className="opening-audio-btn"
          aria-hidden={audioUnlocked}
          tabIndex={audioUnlocked ? -1 : 0}
          onClick={(e) => {
            e.stopPropagation();
            onEnableAudio();
          }}
          style={{
            background: 'transparent',
            border: 'none',
            padding: '2px 0',
            minHeight: '22px',
            fontFamily: 'var(--font-serif)',
            fontSize: '12px',
            letterSpacing: '0.08em',
            color: '#909cb0',
            whiteSpace: 'nowrap',
            cursor: audioUnlocked ? 'default' : 'pointer',
            outline: 'none',
            textShadow: '0 1px 0 #07090d',
            opacity: audioUnlocked ? 0 : 1,
            pointerEvents: audioUnlocked ? 'none' : 'auto',
            transition: 'color 0.2s ease, opacity 0.35s ease',
          }}
        >
          开启空间音效
        </button>
      </div>
    </div>
  );
};

export default OpeningSnowCanvas;

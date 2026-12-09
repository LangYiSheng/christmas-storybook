import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { assetUrl } from '../utils/assetUrl';
import { AmbientParticles } from './AmbientParticles';
import { OpeningSnowCanvas } from './OpeningSnowCanvas';

export interface ParallaxWorldProps {
  initialProgress: number;
  modalOpen: boolean;
  jumpTarget: { progress: number; nonce: number } | null;
  hasCompletedIntro: boolean;
  audioUnlocked: boolean;
  emeraldOverdrive: boolean;
  fireStoked: boolean;
  onProgressChange: (p: number) => void;
  onIntroReady: () => void;
  onEnableAudio: () => void;
  worldOverlays: ReactNode;
}

interface ProceduralStar {
  id: number;
  x: number;
  y: number;
  size: number;
  fill: string;
  opacity: number;
  group: 0 | 1 | 2;
  isCross: boolean;
}

interface PixelSpan {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface FarBackdropPaths {
  farMountainBody: string;
  farMountainSnow: string;
  midMountainBody: string;
  midMountainSnow: string;
  backPines: string;
  frontPines: string;
  pineFrost: string;
  moonBright: PixelSpan[];
  moonShadow: PixelSpan[];
}

// Logical coordinate grid matching panorama.png's 270-row height for exact 1:1 16-bit pixels
const FAR_WORLD_W = 1890;
const FAR_WORLD_H = 270;
const FAR_BASE_Y = 221;
const FAR_SNOW_TOP_Y = 208;

const MOON_ORIGIN_X = 282;
const MOON_ORIGIN_Y = 16;

// Hand-crafted 20x19 16-bit pixel crescent moon ('#' = #f4f7fb, 's' = #bfd4ec shadow rim)
const CRESCENT_MOON_BITMAP: readonly string[] = [
  '.......ssss.........',
  '.....ss####s........',
  '....s#####s.........',
  '...s####ss..........',
  '..s####s............',
  '..####s.............',
  '.s###s..............',
  '.####s..............',
  '.##s#s..............',
  '.####s..............',
  '.####s..............',
  '.s####s.............',
  '..###s#s............',
  '..s#####ss..........',
  '...s######sss.......',
  '....s########ss.....',
  '.....ss######ss.....',
  '.......ss###ss......',
  '.........sss........',
];

const FAR_MOUNTAIN_ANCHORS: ReadonlyArray<readonly [number, number]> = [
  [0, 174],
  [48, 152],
  [94, 170],
  [152, 134],
  [206, 166],
  [258, 146],
  [314, 174],
  [382, 126],
  [448, 164],
  [508, 138],
  [572, 172],
  [640, 132],
  [706, 168],
  [774, 144],
  [842, 174],
  [912, 136],
  [980, 170],
  [1054, 140],
  [1128, 174],
  [1202, 134],
  [1276, 168],
  [1352, 146],
  [1426, 174],
  [1502, 132],
  [1578, 168],
  [1654, 142],
  [1732, 172],
  [1812, 138],
  [1890, 170],
];

const MID_MOUNTAIN_ANCHORS: ReadonlyArray<readonly [number, number]> = [
  [0, 188],
  [34, 174],
  [96, 158],
  [148, 184],
  [210, 154],
  [274, 186],
  [332, 160],
  [396, 186],
  [458, 152],
  [526, 184],
  [590, 158],
  [658, 188],
  [724, 156],
  [796, 186],
  [864, 160],
  [938, 188],
  [1010, 154],
  [1086, 186],
  [1160, 160],
  [1236, 188],
  [1310, 156],
  [1386, 186],
  [1460, 158],
  [1536, 188],
  [1612, 156],
  [1688, 186],
  [1766, 160],
  [1840, 184],
  [1890, 176],
];

const DRAG_THRESHOLD_PX = 6;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isInsideNoPan(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('[data-no-pan="true"]'));
}

function isDragExcludedTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('[data-no-pan="true"], button, a, input, textarea, select'));
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return target.isContentEditable;
}

function deterministicHash(seed: number): number {
  let n = Math.imul(seed, 374761393) + 668265263;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function rectSubpath(x: number, y: number, w: number, h: number): string {
  return `M${x} ${y}h${w}v${h}h${-w}z`;
}

function generateProceduralStars(): ProceduralStar[] {
  const stars: ProceduralStar[] = [];
  const count = 152;
  for (let i = 0; i < count; i++) {
    const rx = deterministicHash(i * 7 + 1);
    const ry = deterministicHash(i * 11 + 3);
    const rSize = deterministicHash(i * 17 + 5);
    const rTint = deterministicHash(i * 23 + 9);

    const isCross = i % 19 === 0;
    const size = isCross ? 2 : rSize > 0.78 ? 3 : 2;
    const fill =
      rTint > 0.94
        ? '#1ee683'
        : rTint > 0.89
          ? '#d62839'
          : rTint > 0.45
            ? '#f4f7fb'
            : '#bfd4ec';

    stars.push({
      id: i,
      x: Math.round(rx * 2790),
      // Strictly keep all stars above y = 78% ground cutaway line
      y: 8 + Math.round(ry * 504),
      size,
      fill,
      opacity: 0.28 + rSize * 0.62,
      group: (i % 3) as 0 | 1 | 2,
      isCross,
    });
  }
  return stars;
}

function buildMoonSpans(): { bright: PixelSpan[]; shadow: PixelSpan[] } {
  const bright: PixelSpan[] = [];
  const shadow: PixelSpan[] = [];

  for (let row = 0; row < CRESCENT_MOON_BITMAP.length; row++) {
    const line = CRESCENT_MOON_BITMAP[row];
    let col = 0;
    while (col < line.length) {
      const ch = line[col];
      if (ch === '#' || ch === 's') {
        const start = col;
        while (col < line.length && line[col] === ch) {
          col++;
        }
        const span: PixelSpan = {
          x: MOON_ORIGIN_X + start,
          y: MOON_ORIGIN_Y + row,
          w: col - start,
          h: 1,
        };
        if (ch === '#') {
          bright.push(span);
        } else {
          shadow.push(span);
        }
      } else {
        col++;
      }
    }
  }

  return { bright, shadow };
}

function buildSteppedMountain(
  anchors: ReadonlyArray<readonly [number, number]>,
  seedOffset: number,
  snowThresholdY: number
): { body: string; snow: string } {
  const step = 2;
  const cols = Math.floor(FAR_WORLD_W / step);
  const ys = new Int16Array(cols + 1);

  let seg = 0;
  for (let k = 0; k <= cols; k++) {
    const x = k * step;
    while (seg < anchors.length - 2 && x > anchors[seg + 1][0]) {
      seg++;
    }
    const [x0, y0] = anchors[seg];
    const [x1, y1] = anchors[seg + 1];
    const t = x1 > x0 ? (x - x0) / (x1 - x0) : 0;
    const baseY = y0 + (y1 - y0) * t;
    // Subtle alpine crag stepping away from exact anchor summits
    const edgeWeight = Math.sin(t * Math.PI);
    const crag = (deterministicHash(k * 13 + seedOffset) - 0.5) * 4.5 * edgeWeight;
    ys[k] = Math.round(clamp(baseY + crag, 118, FAR_SNOW_TOP_Y - 2));
  }

  // Orthogonal stepped pixel silhouette anchored solidly to FAR_BASE_Y (behind snow ground)
  const bodyParts: string[] = [`M0 ${FAR_BASE_Y}V${ys[0]}`];
  let prevY = ys[0];
  for (let k = 1; k <= cols; k++) {
    const x = k * step;
    const y = ys[k];
    if (y !== prevY) {
      bodyParts.push(`H${x}V${y}`);
      prevY = y;
    }
  }
  bodyParts.push(`H${FAR_WORLD_W}V${FAR_BASE_Y}Z`);

  // Crisp stepped pixel snow-dusted ridge highlights along upper sunlit slopes & summits
  const snowParts: string[] = [];
  for (let k = 1; k < cols; k++) {
    const y = ys[k];
    if (y > snowThresholdY) continue;
    const x = k * step;
    const leftY = ys[Math.max(0, k - 2)];
    const rightY = ys[Math.min(cols, k + 2)];
    const isNearSummit = y <= leftY && y <= rightY;
    const isSunlitSlope = rightY < leftY; // Ascending left-to-right catches crisp moonlight

    if (isNearSummit || isSunlitSlope) {
      const elevation = clamp((snowThresholdY - y) / 34, 0, 1);
      const thickness = isNearSummit
        ? Math.max(2, Math.round(2 + elevation * 3))
        : Math.max(1, Math.round(1 + elevation * 2));
      snowParts.push(rectSubpath(x, y, step, thickness));

      // Occasional delicate 1-step snow drift ledge right under high peaks
      const driftRoll = deterministicHash(k * 29 + seedOffset + 7);
      if (elevation > 0.42 && driftRoll > 0.62) {
        snowParts.push(rectSubpath(x, y + thickness + 1, step, 1));
      }
    } else if (y < snowThresholdY - 14 && deterministicHash(k * 19 + seedOffset) > 0.68) {
      // Subtle 1px frost dusting near peak crest on shadowed side
      snowParts.push(rectSubpath(x, y, step, 1));
    }
  }

  return {
    body: bodyParts.join(''),
    snow: snowParts.join(''),
  };
}

function appendPixelPine(
  bodyParts: string[],
  frostParts: string[],
  cx: number,
  topY: number,
  tierCount: number,
  addFrost: boolean
): void {
  let y = topY;
  // Crisp 1px conifer spire
  bodyParts.push(rectSubpath(cx, y, 1, 2));
  if (addFrost) {
    frostParts.push(rectSubpath(cx, y, 1, 1));
  }
  y += 2;

  for (let tier = 0; tier < tierCount; tier++) {
    const halfW = tier + 1;
    const w = halfW * 2 + 1;
    const h = tier < 2 ? 2 : 3;
    bodyParts.push(rectSubpath(cx - halfW, y, w, h));

    if (addFrost && tier < 3) {
      // Subtle 1px snow dusting along upper-left moonlit bough tips
      frostParts.push(rectSubpath(cx - halfW, y, Math.min(2, halfW + 1), 1));
    }
    y += h;

    // Classic stepped evergreen indentation between upper conifer tiers
    if (tier < tierCount - 1) {
      const notchHalf = Math.max(1, halfW - 1);
      bodyParts.push(rectSubpath(cx - notchHalf, y, notchHalf * 2 + 1, 1));
      y += 1;
    }
  }

  // Solid lower tree skirt down to FAR_BASE_Y (hidden behind snow/cobblestone baseline)
  if (y < FAR_BASE_Y) {
    const skirtHalf = Math.max(2, tierCount - 1);
    bodyParts.push(rectSubpath(cx - skirtHalf, y, skirtHalf * 2 + 1, FAR_BASE_Y - y));
  }
}

function buildDistantPines(): { back: string; front: string; frost: string } {
  const backParts: string[] = [];
  const frontParts: string[] = [];
  const frostParts: string[] = [];

  // Continuous low horizon forest bed tucked right at the snowline (y = 204..221)
  backParts.push(rectSubpath(0, FAR_SNOW_TOP_Y - 2, FAR_WORLD_W, FAR_BASE_Y - (FAR_SNOW_TOP_Y - 2)));

  // Back treeline row (slightly taller clusters silhouetted against mountain foothills)
  let x = 8;
  let idx = 0;
  while (x < FAR_WORLD_W - 8) {
    const clusterWave = Math.sin(x * 0.022) + Math.cos(x * 0.053) * 0.5;
    const h1 = deterministicHash(idx * 31 + 101);
    const h2 = deterministicHash(idx * 47 + 211);

    if (clusterWave > -0.45 || h1 > 0.55) {
      const tierCount = 4 + Math.floor(h2 * 3); // 4..6 tiers
      const crownHeight = 14 + Math.floor(h1 * 13); // crown sits y = 181..194
      const topY = FAR_SNOW_TOP_Y - crownHeight;
      appendPixelPine(backParts, frostParts, x, topY, tierCount, h2 > 0.58);
    }

    x += 7 + Math.floor(h1 * 8);
    idx++;
  }

  // Front-foothill pine row (denser lower dark winter pine silhouettes right above snow horizon)
  x = 4;
  idx = 0;
  while (x < FAR_WORLD_W - 6) {
    const valleyMask = Math.sin(x * 0.017 + 1.4);
    const h1 = deterministicHash(idx * 37 + 409);
    const h2 = deterministicHash(idx * 59 + 613);

    if (valleyMask > -0.35 || h1 > 0.42) {
      const tierCount = 3 + Math.floor(h2 * 3); // 3..5 tiers
      const crownHeight = 10 + Math.floor(h1 * 11); // crown sits y = 187..198
      const topY = FAR_SNOW_TOP_Y - crownHeight;
      appendPixelPine(frontParts, frostParts, x, topY, tierCount, h2 > 0.65);
    }

    x += 6 + Math.floor(h1 * 7);
    idx++;
  }

  return {
    back: backParts.join(''),
    front: frontParts.join(''),
    frost: frostParts.join(''),
  };
}

function buildFarBackdrop(): FarBackdropPaths {
  const far = buildSteppedMountain(FAR_MOUNTAIN_ANCHORS, 17, 162);
  const mid = buildSteppedMountain(MID_MOUNTAIN_ANCHORS, 97, 176);
  const pines = buildDistantPines();
  const moon = buildMoonSpans();

  return {
    farMountainBody: far.body,
    farMountainSnow: far.snow,
    midMountainBody: mid.body,
    midMountainSnow: mid.snow,
    backPines: pines.back,
    frontPines: pines.front,
    pineFrost: pines.frost,
    moonBright: moon.bright,
    moonShadow: moon.shadow,
  };
}

export const ParallaxWorld: FC<ParallaxWorldProps> = ({
  initialProgress,
  modalOpen,
  jumpTarget,
  hasCompletedIntro,
  audioUnlocked,
  emeraldOverdrive,
  fireStoked,
  onProgressChange,
  onIntroReady,
  onEnableAudio,
  worldOverlays,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const skyLayerRef = useRef<HTMLDivElement | null>(null);
  const farLayerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const introSegmentRef = useRef<HTMLElement | null>(null);

  // Smooth scroll engine state kept in refs for zero React re-renders per frame
  const currentXRef = useRef(0);
  const targetXRef = useRef(0);
  const maxScrollRef = useRef(1);
  const initializedRef = useRef(false);

  const modalOpenRef = useRef(modalOpen);
  useEffect(() => {
    modalOpenRef.current = modalOpen;
    if (modalOpen && viewportRef.current) {
      viewportRef.current.classList.remove('is-dragging');
    }
  }, [modalOpen]);

  const onProgressChangeRef = useRef(onProgressChange);
  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);

  const [liveProgress, setLiveProgress] = useState(() => clamp(initialProgress, 0, 1));
  const proceduralStars = useMemo(() => generateProceduralStars(), []);
  const farBackdrop = useMemo(() => buildFarBackdrop(), []);

  // Direct DOM GPU transform update (called on mount, resize, and 60fps rAF)
  const applyTransforms = useCallback((x: number) => {
    // Belt-and-suspenders guard against browser focus scrollIntoView mutating scrollLeft
    if (viewportRef.current) {
      if (viewportRef.current.scrollLeft !== 0) viewportRef.current.scrollLeft = 0;
      if (viewportRef.current.scrollTop !== 0) viewportRef.current.scrollTop = 0;
    }

    // L1: Distant procedural twinkling pixel starfield (0.16x parallax)
    if (skyLayerRef.current) {
      skyLayerRef.current.style.transform = `translate3d(${-x * 0.16}px, 0, 0)`;
    }

    // L2: Distant crisp 16-bit crescent moon, snow-dusted mountains & winter pines (0.34x parallax)
    if (farLayerRef.current) {
      farLayerRef.current.style.transform = `translate3d(${-x * 0.34}px, 0, 0)`;
    }

    // L3: Main seamless panoramic track (1.0x)
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${-x}px, 0, 0)`;
    }
  }, []);

  // Measure exact track width cleanly on mount & resize preserving current progress ratio
  const measureWorld = useCallback(
    (useInitialProgress: boolean) => {
      const track = trackRef.current;
      if (!track) return;

      const vw = window.innerWidth;
      const prevMax = maxScrollRef.current;
      const prevCurrentRatio = prevMax > 0 ? clamp(currentXRef.current / prevMax, 0, 1) : 0;
      const prevTargetRatio = prevMax > 0 ? clamp(targetXRef.current / prevMax, 0, 1) : 0;

      const lastChild = track.lastElementChild as HTMLElement | null;
      const newMax = lastChild
        ? Math.max(1, lastChild.offsetLeft + lastChild.offsetWidth - vw)
        : Math.max(1, track.scrollWidth - vw);

      maxScrollRef.current = newMax;

      if (useInitialProgress && !initializedRef.current) {
        const startRatio = clamp(initialProgress, 0, 1);
        const startX = startRatio * newMax;
        currentXRef.current = startX;
        targetXRef.current = startX;
        initializedRef.current = true;
      } else if (initializedRef.current) {
        currentXRef.current = prevCurrentRatio * newMax;
        targetXRef.current = prevTargetRatio * newMax;
      }

      applyTransforms(currentXRef.current);
    },
    [applyTransforms, initialProgress]
  );

  // Synchronously position world before first paint so reloads restore exact position cleanly
  useLayoutEffect(() => {
    measureWorld(true);
  }, [measureWorld]);

  // Keep layout ratios exact across window resize & container reflows
  useEffect(() => {
    const onResize = () => measureWorld(false);
    window.addEventListener('resize', onResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && trackRef.current) {
      observer = new ResizeObserver(() => {
        measureWorld(false);
      });
      observer.observe(trackRef.current);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (observer) observer.disconnect();
    };
  }, [measureWorld]);

  // Smooth jump when user clicks HUD controls or shortcuts
  useEffect(() => {
    if (!jumpTarget) return;
    const clamped = clamp(jumpTarget.progress, 0, 1);
    targetXRef.current = clamped * maxScrollRef.current;
  }, [jumpTarget]);

  // Smoothly glide from the snowy opening intro directly to the start of Act 1 Outdoors
  const handleStartExplore = useCallback(() => {
    const introSegment = introSegmentRef.current;
    const act1StartX = introSegment ? introSegment.offsetWidth : window.innerWidth;
    targetXRef.current = clamp(act1StartX, 0, maxScrollRef.current);
  }, []);

  // Input listeners: Wheel + Desktop Pointer Drag + Touch swipe/flick with momentum + Keyboard arrows/A/D
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const onWheel = (e: WheelEvent) => {
      if (modalOpenRef.current) return;
      e.preventDefault();

      let dx = e.deltaX;
      let dy = e.deltaY;
      if (e.deltaMode === 1) {
        dx *= 32;
        dy *= 32;
      } else if (e.deltaMode === 2) {
        dx *= window.innerWidth;
        dy *= window.innerHeight;
      }

      const delta = dy + dx * 1.15;
      targetXRef.current = clamp(targetXRef.current + delta, 0, maxScrollRef.current);
    };

    // Tactile desktop pointer drag-to-pan with 6px threshold & momentum flick
    let dragPointerId: number | null = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let lastDragX = 0;
    let lastDragTime = 0;
    let dragEngaged = false;
    let dragVelocityPxPerMs = 0;
    let suppressNextClick = false;
    let clearSuppressTimer: number | null = null;

    const endPointerDrag = (applyMomentum: boolean) => {
      if (dragPointerId === null) return;
      const pid = dragPointerId;
      const wasEngaged = dragEngaged;
      const idleMs = performance.now() - lastDragTime;
      const releaseVelocity = idleMs > 90 ? 0 : dragVelocityPxPerMs;

      dragPointerId = null;
      dragEngaged = false;
      dragVelocityPxPerMs = 0;

      if (wasEngaged) {
        viewport.classList.remove('is-dragging');
        try {
          if (viewport.hasPointerCapture(pid)) {
            viewport.releasePointerCapture(pid);
          }
        } catch {
          // Ignore if capture was already released
        }

        if (applyMomentum && Math.abs(releaseVelocity) > 0.08) {
          const momentum = clamp(releaseVelocity * 220, -780, 780);
          targetXRef.current = clamp(targetXRef.current + momentum, 0, maxScrollRef.current);
        }

        suppressNextClick = true;
        if (clearSuppressTimer !== null) window.clearTimeout(clearSuppressTimer);
        clearSuppressTimer = window.setTimeout(() => {
          suppressNextClick = false;
          clearSuppressTimer = null;
        }, 60);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (
        modalOpenRef.current ||
        e.button !== 0 ||
        e.pointerType === 'touch' ||
        isDragExcludedTarget(e.target)
      ) {
        return;
      }

      dragPointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastDragX = e.clientX;
      lastDragTime = performance.now();
      dragEngaged = false;
      dragVelocityPxPerMs = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragPointerId === null || e.pointerId !== dragPointerId) return;
      if (modalOpenRef.current) {
        endPointerDrag(false);
        return;
      }

      if (!dragEngaged) {
        const movedX = e.clientX - dragStartX;
        const movedY = e.clientY - dragStartY;
        if (Math.hypot(movedX, movedY) < DRAG_THRESHOLD_PX) {
          return;
        }
        dragEngaged = true;
        viewport.classList.add('is-dragging');
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture failure
        }
        lastDragX = e.clientX;
        lastDragTime = performance.now();
        return;
      }

      const now = performance.now();
      const dx = lastDragX - e.clientX;
      const dt = Math.max(8, now - lastDragTime);

      dragVelocityPxPerMs = dragVelocityPxPerMs * 0.45 + (dx / dt) * 0.55;
      targetXRef.current = clamp(targetXRef.current + dx * 1.15, 0, maxScrollRef.current);

      lastDragX = e.clientX;
      lastDragTime = now;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragPointerId === null || e.pointerId !== dragPointerId) return;
      endPointerDrag(true);
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (dragPointerId === null || e.pointerId !== dragPointerId) return;
      endPointerDrag(false);
    };

    const onWindowBlur = () => {
      endPointerDrag(false);
    };

    const onClickCapture = (e: MouseEvent) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        if (clearSuppressTimer !== null) {
          window.clearTimeout(clearSuppressTimer);
          clearSuppressTimer = null;
        }
        e.preventDefault();
        e.stopPropagation();
      }
    };

    let touchActive = false;
    let touchStartX = 0;
    let lastTouchX = 0;
    let lastTouchTime = 0;
    let velocityPxPerMs = 0;

    const onTouchStart = (e: TouchEvent) => {
      if (modalOpenRef.current || e.touches.length !== 1 || isInsideNoPan(e.target)) {
        touchActive = false;
        return;
      }
      touchActive = true;
      touchStartX = e.touches[0].clientX;
      lastTouchX = touchStartX;
      lastTouchTime = performance.now();
      velocityPxPerMs = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!touchActive || modalOpenRef.current || e.touches.length !== 1) return;
      const now = performance.now();
      const x = e.touches[0].clientX;
      const dx = lastTouchX - x;
      const dt = Math.max(8, now - lastTouchTime);

      velocityPxPerMs = velocityPxPerMs * 0.4 + (dx / dt) * 0.6;
      targetXRef.current = clamp(targetXRef.current + dx * 1.25, 0, maxScrollRef.current);

      lastTouchX = x;
      lastTouchTime = now;

      if (Math.abs(x - touchStartX) > 4) {
        e.preventDefault();
      }
    };

    const onTouchEnd = () => {
      if (!touchActive) return;
      touchActive = false;
      const momentum = clamp(velocityPxPerMs * 240, -860, 860);
      targetXRef.current = clamp(targetXRef.current + momentum, 0, maxScrollRef.current);
      velocityPxPerMs = 0;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpenRef.current || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableElement(e.target)) return;

      const step = Math.max(220, window.innerWidth * 0.25);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        targetXRef.current = clamp(targetXRef.current + step, 0, maxScrollRef.current);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        targetXRef.current = clamp(targetXRef.current - step, 0, maxScrollRef.current);
      }
    };

    viewport.addEventListener('wheel', onWheel, { passive: false });
    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('lostpointercapture', onPointerCancel);
    viewport.addEventListener('click', onClickCapture, true);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('blur', onWindowBlur);
    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchmove', onTouchMove, { passive: false });
    viewport.addEventListener('touchend', onTouchEnd, { passive: true });
    viewport.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      viewport.classList.remove('is-dragging');
      if (clearSuppressTimer !== null) window.clearTimeout(clearSuppressTimer);
      viewport.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('lostpointercapture', onPointerCancel);
      viewport.removeEventListener('click', onClickCapture, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      window.removeEventListener('blur', onWindowBlur);
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchmove', onTouchMove);
      viewport.removeEventListener('touchend', onTouchEnd);
      viewport.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Silky 60fps requestAnimationFrame Lerp Engine
  useEffect(() => {
    let rafId = 0;
    let lastFrameTime = performance.now();
    let lastNotifyTime = 0;
    let lastNotifiedProgress = -1;
    let syncedFirstFrame = false;

    const tick = (now: number) => {
      const dt = clamp(now - lastFrameTime, 4, 48);
      lastFrameTime = now;

      // Frame-rate normalized exponential lerp (0.1 per 60fps frame)
      const alpha = 1 - Math.pow(1 - 0.1, dt / 16.6667);
      const diff = targetXRef.current - currentXRef.current;

      if (Math.abs(diff) > 0.08) {
        currentXRef.current += diff * alpha;
      } else {
        currentXRef.current = targetXRef.current;
      }

      applyTransforms(currentXRef.current);

      const maxScroll = maxScrollRef.current;
      const progress = maxScroll > 0 ? clamp(currentXRef.current / maxScroll, 0, 1) : 0;

      if (!syncedFirstFrame) {
        syncedFirstFrame = true;
        lastNotifyTime = now;
        lastNotifiedProgress = progress;
        onProgressChangeRef.current(progress);
        setLiveProgress(progress);
      } else if (
        now - lastNotifyTime >= 50 &&
        Math.abs(progress - lastNotifiedProgress) >= 0.0004
      ) {
        lastNotifyTime = now;
        lastNotifiedProgress = progress;
        onProgressChangeRef.current(progress);
        setLiveProgress(progress);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [applyTransforms]);

  return (
    <div
      ref={viewportRef}
      className={modalOpen ? 'world-viewport' : 'world-viewport is-pannable'}
    >
      <style>{`
        @keyframes pxStarTwinkleA {
          0%, 100% { opacity: 0.9; }
          50% { opacity: 0.25; }
        }
        @keyframes pxStarTwinkleB {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.95; }
        }
        @keyframes pxStarTwinkleC {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 0.18; }
        }
        @keyframes pxMoonHaloPulse {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        .px-star-g0 { animation: pxStarTwinkleA 2.8s steps(3, end) infinite; }
        .px-star-g1 { animation: pxStarTwinkleB 3.6s steps(3, end) infinite; }
        .px-star-g2 { animation: pxStarTwinkleC 4.4s steps(3, end) infinite; }
        .px-moon-halo { animation: pxMoonHaloPulse 4.6s steps(4, end) infinite; }
      `}</style>

      {/* L1: Crisp Procedural SVG Twinkling Pixel Stars Layer across #07090d Void (0.16x Parallax) */}
      <div
        ref={skyLayerRef}
        className="parallax-layer parallax-sky-layer"
        aria-hidden="true"
      >
        <svg
          width="100%"
          height="78%"
          viewBox="0 0 2800 540"
          preserveAspectRatio="xMidYMin slice"
          shapeRendering="crispEdges"
          style={{ display: 'block' }}
        >
          {proceduralStars.map((star) =>
            star.isCross ? (
              <g
                key={star.id}
                className={`px-star-g${star.group}`}
                fill={star.fill}
                fillOpacity={star.opacity}
              >
                <rect x={star.x} y={star.y - 2} width={2} height={6} />
                <rect x={star.x - 2} y={star.y} width={6} height={2} />
              </g>
            ) : (
              <rect
                key={star.id}
                className={`px-star-g${star.group}`}
                x={star.x}
                y={star.y}
                width={star.size}
                height={star.size}
                fill={star.fill}
                fillOpacity={star.opacity}
              />
            )
          )}
        </svg>
      </div>

      {/* L2: Crisp 16-Bit Pixel Crescent Moon, Snow-Dusted Mountains & Distant Winter Pines (0.34x Parallax) */}
      <div
        ref={farLayerRef}
        className="parallax-layer parallax-far-layer"
        aria-hidden="true"
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${FAR_WORLD_W} ${FAR_WORLD_H}`}
          preserveAspectRatio="xMinYMin slice"
          shapeRendering="crispEdges"
          style={{ display: 'block' }}
        >
          {/* Crisp 16-bit pixel starlight glints hugging the crescent moon horns (zero box halo) */}
          <g className="px-moon-halo">
            <rect x={MOON_ORIGIN_X + 12} y={MOON_ORIGIN_Y - 1} width={1} height={1} fill="#f4f7fb" fillOpacity={0.78} />
            <rect x={MOON_ORIGIN_X + 15} y={MOON_ORIGIN_Y + 4} width={1} height={1} fill="#bfd4ec" fillOpacity={0.62} />
            <rect x={MOON_ORIGIN_X - 2} y={MOON_ORIGIN_Y + 9} width={1} height={1} fill="#bfd4ec" fillOpacity={0.55} />
            <rect x={MOON_ORIGIN_X + 14} y={MOON_ORIGIN_Y + 13} width={1} height={1} fill="#f4f7fb" fillOpacity={0.72} />
          </g>

          {/* Crisp 16-bit crescent pixel moon (#f4f7fb body + #bfd4ec shadow rim) */}
          <g fill="#f4f7fb">
            {farBackdrop.moonBright.map((span, idx) => (
              <rect key={idx} x={span.x} y={span.y} width={span.w} height={span.h} />
            ))}
          </g>
          <g fill="#bfd4ec">
            {farBackdrop.moonShadow.map((span, idx) => (
              <rect key={idx} x={span.x} y={span.y} width={span.w} height={span.h} />
            ))}
          </g>

          {/* Far snow-dusted midnight mountain range (#0d1422 + subtle #2c3d57 ridge highlights) */}
          <path d={farBackdrop.farMountainBody} fill="#0d1422" />
          <path d={farBackdrop.farMountainSnow} fill="#2c3d57" fillOpacity={0.78} />

          {/* Mid-distant midnight mountain range (#131d2e + subtle #2c3d57 ridge highlights) */}
          <path d={farBackdrop.midMountainBody} fill="#131d2e" />
          <path d={farBackdrop.midMountainSnow} fill="#2c3d57" fillOpacity={0.9} />

          {/* Distant dark winter pine treeline silhouettes anchored cleanly at snow horizon */}
          <path d={farBackdrop.backPines} fill="#0b151e" />
          <path d={farBackdrop.frontPines} fill="#101f29" />
          <path d={farBackdrop.pineFrost} fill="#2c3d57" fillOpacity={0.55} />
        </svg>
      </div>

      {/* L3: Seamless 1.0x Master World Track (Intro Snow Void + Unified 2122x270 Panorama) */}
      <div
        ref={trackRef}
        className="parallax-layer interactive-layer"
        style={{ zIndex: 10 }}
      >
        <section
          ref={introSegmentRef}
          className="intro-void-segment"
          aria-label="序幕：初雪降临"
        >
          <OpeningSnowCanvas
            isActive={liveProgress < 0.55}
            hasCompletedIntro={hasCompletedIntro}
            audioUnlocked={audioUnlocked}
            onIntroReady={onIntroReady}
            onStartExplore={handleStartExplore}
            onEnableAudio={onEnableAudio}
          />
        </section>

        <div className="master-panorama-stage" aria-label="圣诞雪夜连贯长卷">
          <img
            src={assetUrl('assets/v3/panorama.png')}
            alt="圣诞雪夜连贯长卷"
            draggable={false}
            className="master-panorama-img pixel-art"
          />
          {worldOverlays}
        </div>
      </div>

      {/* L4: Dynamic Room-Aware Ambient Particles */}
      <AmbientParticles
        progress={liveProgress}
        emeraldOverdrive={emeraldOverdrive}
        fireStoked={fireStoked}
      />
    </div>
  );
};

export default ParallaxWorld;

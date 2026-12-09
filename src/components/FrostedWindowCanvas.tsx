import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';

export interface FrostedWindowCanvasProps {
  onWipeSound: () => void;
}

interface MiniFlake {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  phase: number;
  alpha: number;
  isMist: boolean;
}

interface MiniStar {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  isMist: boolean;
}

const BRUSH_CELL = 4;

function drawFrostTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const w = Math.floor(width);
  const h = Math.floor(height);

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);

  // 1. Base semi-opaque crisp icy white-blue pixel frost
  ctx.fillStyle = 'rgba(226, 238, 252, 0.78)';
  ctx.fillRect(0, 0, w, h);

  // 2. Stepped 16-bit checkerboard corner frost accumulation (zero gradients)
  const step = 4;
  const cornerCells = Math.max(4, Math.min(8, Math.floor(Math.min(w, h) / 28)));
  for (let row = 0; row < cornerCells; row++) {
    for (let col = 0; col < cornerCells; col++) {
      const dist = row + col;
      if (dist >= cornerCells) continue;
      if (((row + col) & 1) !== 0 && dist > 1) continue;

      const density = dist < 2 ? 0.44 : 0.26;
      ctx.fillStyle =
        dist % 2 === 0
          ? `rgba(244, 247, 251, ${density})`
          : `rgba(191, 212, 236, ${density})`;

      const ox = col * step;
      const oy = row * step;
      // Four corners symmetrically
      ctx.fillRect(ox + 2, oy + 2, step, step);
      ctx.fillRect(w - 2 - step - ox, oy + 2, step, step);
      ctx.fillRect(ox + 2, h - 2 - step - oy, step, step);
      ctx.fillRect(w - 2 - step - ox, h - 2 - step - oy, step, step);
    }
  }

  // 3. Speckled crisp 2px / 4px square white pixel ice crystals
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const crystalCount = Math.min(180, Math.max(70, Math.floor((w * h) / 420)));
  for (let i = 0; i < crystalCount; i++) {
    let x: number;
    let y: number;
    if (i < crystalCount * 0.52) {
      const edge = i % 4;
      const spread = 0.22;
      if (edge === 0) {
        x = rand() * w;
        y = rand() * h * spread;
      } else if (edge === 1) {
        x = rand() * w;
        y = h * (1 - rand() * spread);
      } else if (edge === 2) {
        x = rand() * w * spread;
        y = rand() * h;
      } else {
        x = w * (1 - rand() * spread);
        y = rand() * h;
      }
    } else {
      x = rand() * w;
      y = rand() * h;
    }

    const px = Math.floor(x / 2) * 2;
    const py = Math.floor(y / 2) * 2;
    const alpha = 0.34 + rand() * 0.54;
    ctx.fillStyle =
      rand() > 0.28
        ? `rgba(244, 247, 251, ${alpha})`
        : `rgba(191, 212, 236, ${alpha})`;

    const roll = rand();
    if (roll < 0.14) {
      // Crisp 2px-unit pixel frost cross (+)
      ctx.fillRect(px, py - 2, 2, 6);
      ctx.fillRect(px - 2, py, 6, 2);
    } else if (roll < 0.42) {
      ctx.fillRect(px, py, 4, 4);
    } else {
      ctx.fillRect(px, py, 2, 2);
    }
  }

  // 4. Clean dark-blue frosty border pixels (integer-snapped 2px frame + corner notches)
  ctx.fillStyle = 'rgba(20, 38, 66, 0.82)';
  ctx.fillRect(0, 0, w, 2);
  ctx.fillRect(0, Math.max(0, h - 2), w, 2);
  ctx.fillRect(0, 2, 2, Math.max(0, h - 4));
  ctx.fillRect(Math.max(0, w - 2), 2, 2, Math.max(0, h - 4));

  // Stepped dark-blue pixel corner brackets inside border
  ctx.fillStyle = 'rgba(28, 52, 88, 0.62)';
  ctx.fillRect(2, 2, 4, 4);
  ctx.fillRect(Math.max(0, w - 6), 2, 4, 4);
  ctx.fillRect(2, Math.max(0, h - 6), 4, 4);
  ctx.fillRect(Math.max(0, w - 6), Math.max(0, h - 6), 4, 4);

  // Crisp inner white frost highlight pixels along top & left rim
  ctx.fillStyle = 'rgba(244, 247, 251, 0.56)';
  ctx.fillRect(6, 2, Math.max(0, w - 12), 2);
  ctx.fillRect(2, 6, 2, Math.max(0, h - 12));

  // Subtle icy-blue inner frost rim along bottom & right
  ctx.fillStyle = 'rgba(132, 168, 212, 0.52)';
  ctx.fillRect(6, Math.max(0, h - 4), Math.max(0, w - 12), 2);
  ctx.fillRect(Math.max(0, w - 4), 6, 2, Math.max(0, h - 12));

  ctx.restore();
}

export const FrostedWindowCanvas: FC<FrostedWindowCanvasProps> = ({ onWipeSound }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const frostCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hasDrawn, setHasDrawn] = useState(false);

  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastGridRef = useRef<{ gx: number; gy: number } | null>(null);
  const lastSoundTimeRef = useRef(0);
  const sizeRef = useRef({ width: 200, height: 180, dpr: 1 });
  const hasDrawnRef = useRef(false);
  const refrostRafRef = useRef<number | null>(null);
  const onWipeSoundRef = useRef(onWipeSound);

  useEffect(() => {
    hasDrawnRef.current = hasDrawn;
  }, [hasDrawn]);

  useEffect(() => {
    onWipeSoundRef.current = onWipeSound;
  }, [onWipeSound]);

  const cancelRefrost = useCallback(() => {
    if (refrostRafRef.current !== null) {
      window.cancelAnimationFrame(refrostRafRef.current);
      refrostRafRef.current = null;
    }
  }, []);

  const animateRefrost = useCallback(() => {
    cancelRefrost();
    const frostCanvas = frostCanvasRef.current;
    if (!frostCanvas) return;
    const ctx = frostCanvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = sizeRef.current;
    if (width <= 0 || height <= 0) return;

    // Capture current wiped frost state & pre-render crisp target frost texture offscreen
    const beforeCanvas = document.createElement('canvas');
    beforeCanvas.width = frostCanvas.width;
    beforeCanvas.height = frostCanvas.height;
    const beforeCtx = beforeCanvas.getContext('2d');
    if (beforeCtx) {
      beforeCtx.imageSmoothingEnabled = false;
      beforeCtx.drawImage(frostCanvas, 0, 0);
    }

    const targetCanvas = document.createElement('canvas');
    targetCanvas.width = frostCanvas.width;
    targetCanvas.height = frostCanvas.height;
    const targetCtx = targetCanvas.getContext('2d');
    if (!targetCtx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      drawFrostTexture(ctx, width, height);
      return;
    }
    targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    targetCtx.imageSmoothingEnabled = false;
    drawFrostTexture(targetCtx, width, height);

    const startTime = performance.now();
    const duration = 360;
    const totalSteps = 6;

    const stepFrame = (now: number) => {
      const raw = Math.min(1, (now - startTime) / duration);
      const stepped = Math.ceil(raw * totalSteps) / totalSteps;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, width, height);

      if (stepped >= 1) {
        ctx.globalAlpha = 1;
        ctx.drawImage(targetCanvas, 0, 0, width, height);
        ctx.restore();
        refrostRafRef.current = null;
        return;
      }

      // Cross-crystallize from wiped pane back into crisp 16-bit frost in discrete steps
      ctx.globalAlpha = 1 - stepped * 0.65;
      ctx.drawImage(beforeCanvas, 0, 0, width, height);
      ctx.globalAlpha = stepped;
      ctx.drawImage(targetCanvas, 0, 0, width, height);
      ctx.restore();

      refrostRafRef.current = window.requestAnimationFrame(stepFrame);
    };

    refrostRafRef.current = window.requestAnimationFrame(stepFrame);
  }, [cancelRefrost]);

  // Initialize canvases, resize observer, and crisp 16-bit starry night + square snow behind pane
  useEffect(() => {
    const container = containerRef.current;
    const bgCanvas = bgCanvasRef.current;
    const frostCanvas = frostCanvasRef.current;
    if (!container || !bgCanvas || !frostCanvas) return;

    const bgCtx = bgCanvas.getContext('2d');
    const frostCtx = frostCanvas.getContext('2d');
    if (!bgCtx || !frostCtx) return;

    const initSize = () => {
      const width = Math.max(80, container.clientWidth);
      const height = Math.max(80, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { width, height, dpr };

      bgCanvas.width = Math.round(width * dpr);
      bgCanvas.height = Math.round(height * dpr);
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.imageSmoothingEnabled = false;

      // Preserve existing wiped pixel drawing when resizing if user already drew
      let snapshot: HTMLCanvasElement | null = null;
      if (hasDrawnRef.current && frostCanvas.width > 0 && frostCanvas.height > 0) {
        snapshot = document.createElement('canvas');
        snapshot.width = frostCanvas.width;
        snapshot.height = frostCanvas.height;
        const snapCtx = snapshot.getContext('2d');
        if (snapCtx) {
          snapCtx.imageSmoothingEnabled = false;
          snapCtx.drawImage(frostCanvas, 0, 0);
        }
      }

      frostCanvas.width = Math.round(width * dpr);
      frostCanvas.height = Math.round(height * dpr);
      frostCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frostCtx.imageSmoothingEnabled = false;

      if (snapshot) {
        frostCtx.drawImage(snapshot, 0, 0, width, height);
      } else {
        drawFrostTexture(frostCtx, width, height);
      }
    };

    initSize();

    const resizeObserver = new ResizeObserver(() => {
      initSize();
    });
    resizeObserver.observe(container);

    // Twinkling crisp square pixel stars revealed beneath frost
    const stars: MiniStar[] = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.64,
      size: Math.random() < 0.72 ? 2 : 4,
      phase: Math.random() * Math.PI * 2,
      speed: 1.5 + Math.random() * 2.4,
      isMist: Math.random() < 0.35,
    }));

    // Falling crisp square pixel snow outside the window pane
    const flakes: MiniFlake[] = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vy: 18 + Math.random() * 26,
      vx: -5 - Math.random() * 9,
      size: Math.random() < 0.6 ? 2 : Math.random() < 0.88 ? 3 : 4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.5 + Math.random() * 0.45,
      isMist: Math.random() < 0.38,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let clock = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      clock += dt;

      const { width, height } = sizeRef.current;
      bgCtx.clearRect(0, 0, width, height);

      // Crisp 16-bit twinkling snow-white & ice-mist pixel stars
      for (let i = 0; i < stars.length; i++) {
        const st = stars[i];
        const wave = 0.5 + 0.5 * Math.sin(clock * st.speed + st.phase);
        const twinkle = 0.25 + 0.75 * wave;
        const sx = Math.round((st.x * width) / 2) * 2;
        const sy = Math.round((st.y * height) / 2) * 2;

        bgCtx.globalAlpha = twinkle * 0.92;
        bgCtx.fillStyle = st.isMist ? '#bfd4ec' : '#f4f7fb';
        bgCtx.fillRect(sx, sy, st.size, st.size);

        if (st.size === 4 && wave > 0.72) {
          bgCtx.globalAlpha = 0.55;
          bgCtx.fillRect(sx + 1, sy - 2, 2, 2);
          bgCtx.fillRect(sx + 1, sy + 4, 2, 2);
          bgCtx.fillRect(sx - 2, sy + 1, 2, 2);
          bgCtx.fillRect(sx + 4, sy + 1, 2, 2);
        }
      }

      // Crisp square pixel snowflakes drifting outside the pane
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const sway = Math.sin(clock * 1.4 + f.phase) * 8;
        f.x += ((f.vx + sway) * dt) / Math.max(1, width);
        f.y += (f.vy * dt) / Math.max(1, height);

        if (f.y > 1.04) {
          f.y = -0.04;
          f.x = Math.random();
        }
        if (f.x < -0.04) f.x += 1.08;
        if (f.x > 1.04) f.x -= 1.08;

        bgCtx.globalAlpha = f.alpha;
        bgCtx.fillStyle = f.isMist ? '#bfd4ec' : '#f4f7fb';
        bgCtx.fillRect(
          Math.round(f.x * width),
          Math.round(f.y * height),
          f.size,
          f.size
        );
      }

      bgCtx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      cancelRefrost();
      resizeObserver.disconnect();
    };
  }, [cancelRefrost]);

  // Pixel-snapped square cluster brush (destination-out) for crisp 16-bit retro strokes
  const erasePixelCluster = useCallback((x: number, y: number, force = false) => {
    const frostCanvas = frostCanvasRef.current;
    if (!frostCanvas) return;
    const ctx = frostCanvas.getContext('2d');
    if (!ctx) return;

    const gx = Math.floor(x / BRUSH_CELL);
    const gy = Math.floor(y / BRUSH_CELL);
    const prevGrid = lastGridRef.current;
    if (!force && prevGrid && prevGrid.gx === gx && prevGrid.gy === gy) {
      return;
    }
    lastGridRef.current = { gx, gy };

    const { width, height } = sizeRef.current;
    const minDim = Math.min(width, height);
    const rCells = minDim >= 240 ? 3 : 2;
    const coreSq = rCells === 3 ? 10 : 5;
    const rimSq = coreSq + 4;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.imageSmoothingEnabled = false;

    // Solid stepped pixel-cluster core erase
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    for (let dy = -rCells; dy <= rCells; dy++) {
      for (let dx = -rCells; dx <= rCells; dx++) {
        if (dx * dx + dy * dy <= coreSq) {
          ctx.fillRect(
            (gx + dx) * BRUSH_CELL,
            (gy + dy) * BRUSH_CELL,
            BRUSH_CELL,
            BRUSH_CELL
          );
        }
      }
    }

    // Crisp 16-bit checkerboard frost dither rim around cluster perimeter
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    for (let dy = -rCells - 1; dy <= rCells + 1; dy++) {
      for (let dx = -rCells - 1; dx <= rCells + 1; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > coreSq && d2 <= rimSq && ((gx + dx + gy + dy) & 1) === 0) {
          ctx.fillRect(
            (gx + dx) * BRUSH_CELL,
            (gy + dy) * BRUSH_CELL,
            BRUSH_CELL,
            BRUSH_CELL
          );
        }
      }
    }

    ctx.restore();
  }, []);

  const triggerWipeSoundThrottled = useCallback(() => {
    const now = performance.now();
    if (now - lastSoundTimeRef.current >= 185) {
      lastSoundTimeRef.current = now;
      onWipeSoundRef.current();
    }
  }, []);

  const getLocalCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    cancelRefrost();
    isDrawingRef.current = true;
    lastGridRef.current = null;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unsupported
    }
    const pt = getLocalCoords(e);
    lastPointRef.current = pt;
    erasePixelCluster(pt.x, pt.y, true);
    if (!hasDrawnRef.current) {
      hasDrawnRef.current = true;
      setHasDrawn(true);
    }
    triggerWipeSoundThrottled();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    if (!isDrawingRef.current) return;

    const pt = getLocalCoords(e);
    const prev = lastPointRef.current;

    if (prev) {
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.5) return;

      const steps = Math.max(1, Math.ceil(dist / (BRUSH_CELL * 0.75)));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        erasePixelCluster(prev.x + dx * t, prev.y + dy * t);
      }
      if (dist >= 3) {
        triggerWipeSoundThrottled();
      }
    } else {
      erasePixelCluster(pt.x, pt.y, true);
    }

    lastPointRef.current = pt;
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    isDrawingRef.current = false;
    lastPointRef.current = null;
    lastGridRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handleResetFrost = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    isDrawingRef.current = false;
    lastPointRef.current = null;
    lastGridRef.current = null;
    animateRefrost();
    hasDrawnRef.current = false;
    setHasDrawn(false);
    onWipeSoundRef.current();
  };

  return (
    <div
      ref={containerRef}
      className="frost-window-surface"
      data-no-pan="true"
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        touchAction: 'none',
        cursor: 'crosshair',
      }}
    >
      <style>{`
        .frost-refrost-btn {
          opacity: 0;
          pointer-events: none;
          transform: translateY(3px);
          background: rgba(7, 9, 13, 0.9);
          color: #f4f7fb;
          border: none;
          border-bottom: 1px solid rgba(244, 247, 251, 0.72);
          border-radius: 0;
          outline: none;
          transition: opacity 0.18s steps(3, end), transform 0.18s steps(3, end), border-bottom-color 0.15s ease, color 0.15s ease;
        }
        .frost-window-surface:hover .frost-refrost-btn,
        .frost-window-surface:focus-within .frost-refrost-btn,
        .frost-refrost-btn:focus-visible {
          opacity: 1;
          pointer-events: auto;
          transform: translateY(0);
        }
        .frost-refrost-btn:hover,
        .frost-refrost-btn:focus-visible {
          color: #ffffff;
          border-bottom-color: #f23f50;
        }
        @media (hover: none) {
          .frost-refrost-btn {
            opacity: 0.9;
            pointer-events: auto;
            transform: translateY(0);
          }
        }
      `}</style>

      {/* Underlying crisp 16-bit starry night + square pixel snowfall */}
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="pixel-art"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          display: 'block',
        }}
      />

      {/* Interactive 16-bit winter pixel frost layer */}
      <canvas
        ref={frostCanvasRef}
        className="pixel-art"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          touchAction: 'none',
        }}
      />

      {/* Translucent crisp white/dark pixel prompt before first stroke */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          opacity: hasDrawn ? 0 : 0.86,
          transition: 'opacity 0.35s ease',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(10px, 1.15vw, 13px)',
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: '#f4f7fb',
            background: 'rgba(7, 9, 13, 0.56)',
            borderBottom: '1px solid rgba(244, 247, 251, 0.65)',
            borderRadius: 0,
            padding: '2px 7px',
            textShadow: '1px 1px 0 #07090d',
            whiteSpace: 'nowrap',
          }}
        >
          划开雾气画画
        </span>
      </div>

      {/* Sleek hover-only frameless re-frost control (black + thin white/crimson underline, zero card box) */}
      {hasDrawn && (
        <button
          type="button"
          className="frost-refrost-btn"
          data-no-pan="true"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={handleResetFrost}
          aria-label="重新结霜以便再次画画"
          style={{
            position: 'absolute',
            right: '5px',
            bottom: '5px',
            zIndex: 5,
            fontSize: '10px',
            fontWeight: 600,
            padding: '2px 6px',
            lineHeight: 1.25,
            letterSpacing: '0.08em',
            fontFamily: 'var(--font-serif)',
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          ❄ 重结薄霜
        </button>
      )}
    </div>
  );
};

export default FrostedWindowCanvas;

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
  worldOverlays: React.ReactNode;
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

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function isInsideNoPan(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('[data-no-pan="true"]'));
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

function generateProceduralStars(): ProceduralStar[] {
  const stars: ProceduralStar[] = [];
  const count = 132;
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
      x: Math.round(rx * 2592),
      y: Math.round(ry * 520),
      size,
      fill,
      opacity: 0.28 + rSize * 0.62,
      group: (i % 3) as 0 | 1 | 2,
      isCross,
    });
  }
  return stars;
}

export const ParallaxWorld: React.FC<ParallaxWorldProps> = ({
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
  }, [modalOpen]);

  const onProgressChangeRef = useRef(onProgressChange);
  useEffect(() => {
    onProgressChangeRef.current = onProgressChange;
  }, [onProgressChange]);

  const [liveProgress, setLiveProgress] = useState(() => clamp(initialProgress, 0, 1));
  const proceduralStars = useMemo(() => generateProceduralStars(), []);

  // Direct DOM GPU transform update (called on mount, resize, and 60fps rAF)
  const applyTransforms = useCallback((x: number) => {
    // Belt-and-suspenders guard against browser focus scrollIntoView mutating scrollLeft
    if (viewportRef.current) {
      if (viewportRef.current.scrollLeft !== 0) viewportRef.current.scrollLeft = 0;
      if (viewportRef.current.scrollTop !== 0) viewportRef.current.scrollTop = 0;
    }

    // L1: Distant procedural twinkling pixel starfield (0.18x parallax)
    if (skyLayerRef.current) {
      skyLayerRef.current.style.transform = `translate3d(${-x * 0.18}px, 0, 0)`;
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

  // Input listeners: Wheel + Touch swipe/flick with momentum + Keyboard arrows/A/D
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
    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchmove', onTouchMove, { passive: false });
    viewport.addEventListener('touchend', onTouchEnd, { passive: true });
    viewport.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      viewport.removeEventListener('wheel', onWheel);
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
    <div ref={viewportRef} className="world-viewport">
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
        .px-star-g0 { animation: pxStarTwinkleA 2.8s steps(3, end) infinite; }
        .px-star-g1 { animation: pxStarTwinkleB 3.6s steps(3, end) infinite; }
        .px-star-g2 { animation: pxStarTwinkleC 4.4s steps(3, end) infinite; }
      `}</style>

      {/* L1: Crisp Procedural SVG Twinkling Pixel Stars Layer across #07090d Void (0.18x Parallax) */}
      <div
        ref={skyLayerRef}
        className="parallax-layer"
        aria-hidden="true"
        style={{
          zIndex: 1,
          width: '280vw',
          minWidth: '2600px',
          height: '100%',
          backgroundColor: '#07090d',
          overflow: 'hidden',
        }}
      >
        <svg
          width="100%"
          height="78%"
          viewBox="0 0 2600 540"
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

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC, PointerEvent as ReactPointerEvent } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

export interface AimLabModalProps {
  highScore: number;
  onFinish: (score: number, unlocked: boolean) => void;
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

type GamePhase = 'ready' | 'playing' | 'finished';
type TargetKind = 'crimson' | 'emerald' | 'diamond';

interface Target {
  id: number;
  kind: TargetKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  points: number;
  age: number;
  maxAge: number | null;
  bobPhase: number;
  trail: Array<{ x: number; y: number }>;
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
}

interface ShockBox {
  x: number;
  y: number;
  size: number;
  maxSize: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

interface TapPing {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  hit: boolean;
  hitColor: string;
}

interface SnowSpeck {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
}

interface HudStats {
  timeLeft: number;
  score: number;
  shots: number;
  hits: number;
  streak: number;
  maxStreak: number;
}

const ROUND_SECONDS = 30;
const OVERTIME_SECONDS = 7;
const UNLOCK_SCORE = 120;

function getComboMultiplier(streak: number): number {
  if (streak >= 10) return 2.0;
  if (streak >= 6) return 1.5;
  if (streak >= 3) return 1.2;
  return 1.0;
}

function getSquadRank(score: number): {
  title: string;
  tag: string;
  color: string;
  lineColor: string;
} {
  if (score >= 320) {
    return {
      title: '圣诞枪神 · 满级拉枪王',
      tag: 'RANK S+ // CHRISTMAS ACE',
      color: '#1ee683',
      lineColor: '#1ee683',
    };
  }
  if (score >= 220) {
    return {
      title: '冬夜赋能战神 · 丝滑秒杀',
      tag: 'RANK S // RADIANT SHARP',
      color: '#f23f50',
      lineColor: '#d62839',
    };
  }
  if (score >= 120) {
    return {
      title: '圣诞精准步枪手',
      tag: 'RANK A // UNLOCK ACHIEVED',
      color: '#f4f7fb',
      lineColor: '#f4f7fb',
    };
  }
  return {
    title: '人体描边大师 · 再来一把热身',
    tag: 'RANK C // WARMUP NEEDED',
    color: '#909cb0',
    lineColor: 'rgba(144, 156, 176, 0.5)',
  };
}

function createSnowSpecks(count: number, w: number, h: number): SnowSpeck[] {
  const specks: SnowSpeck[] = [];
  for (let i = 0; i < count; i++) {
    specks.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: 16 + Math.random() * 28,
      vx: -6 + Math.random() * 12,
      size: Math.random() > 0.65 ? 3 : 2,
      alpha: 0.14 + Math.random() * 0.28,
    });
  }
  return specks;
}

function drawPixelDisc(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  step: number,
  color: string
) {
  c.fillStyle = color;
  for (let py = -r; py < r; py += step) {
    const midY = py + step * 0.5;
    if (Math.abs(midY) >= r) continue;
    const halfSpan = Math.floor(Math.sqrt(r * r - midY * midY) / step) * step;
    if (halfSpan > 0) {
      c.fillRect(Math.round(cx - halfSpan), Math.round(cy + py), halfSpan * 2, step);
    }
  }
}

export const AimLabModal: FC<AimLabModalProps> = ({
  highScore,
  onFinish,
  onClose,
  playSfx,
}) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [prevBest, setPrevBest] = useState<number>(highScore);
  const [hud, setHud] = useState<HudStats>({
    timeLeft: ROUND_SECONDS,
    score: 0,
    shots: 0,
    hits: 0,
    streak: 0,
    maxStreak: 0,
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ w: 1024, h: 600 });
  const rafRef = useRef<number | null>(null);
  const phaseRef = useRef<GamePhase>('ready');
  const finishedRef = useRef<boolean>(false);
  const highScoreRef = useRef<number>(highScore);
  const prevBestRef = useRef<number>(highScore);

  const playSfxRef = useRef(playSfx);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    playSfxRef.current = playSfx;
    onFinishRef.current = onFinish;
    highScoreRef.current = highScore;
  }, [playSfx, onFinish, highScore]);

  const simRef = useRef({
    timeLeft: ROUND_SECONDS,
    score: 0,
    shots: 0,
    hits: 0,
    streak: 0,
    maxStreak: 0,
    nextId: 1,
    targets: [] as Target[],
    particles: [] as Particle[],
    boxes: [] as ShockBox[],
    popups: [] as FloatingText[],
    tapPings: [] as TapPing[],
    snow: createSnowSpecks(56, 1024, 600),
    cursorX: 512,
    cursorY: 300,
    cursorInside: false,
    recoil: 0,
    shake: 0,
    muzzleFlash: 0,
    hitMarkerAlpha: 0,
    hitMarkerColor: '#1ee683',
    diamondCooldown: 2.1,
    hudSyncAccum: 0,
  });

  const spawnTarget = useCallback((kind: TargetKind): Target => {
    const sim = simRef.current;
    const { w, h } = sizeRef.current;
    const radius = kind === 'crimson' ? 26 : kind === 'emerald' ? 19 : 21;
    const marginX = Math.max(72, Math.min(140, w * 0.1));
    const marginY = Math.max(64, Math.min(110, h * 0.12));
    const usableW = Math.max(120, w - marginX * 2);
    const usableH = Math.max(120, h - marginY * 2);

    let bestX = marginX + Math.random() * usableW;
    let bestY = marginY + Math.random() * usableH;

    for (let attempt = 0; attempt < 28; attempt++) {
      const cx = marginX + Math.random() * usableW;
      const cy = marginY + Math.random() * usableH;
      const tooClose = sim.targets.some((t) => Math.hypot(t.x - cx, t.y - cy) < 110);
      if (!tooClose) {
        bestX = cx;
        bestY = cy;
        break;
      }
    }

    const arenaScale = Math.max(0.95, Math.min(1.45, w / 920));
    let vx = 0;
    let vy = 0;
    if (kind === 'crimson') {
      vx = (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 22) * arenaScale;
      vy = (Math.random() - 0.5) * 22 * arenaScale;
    } else if (kind === 'emerald') {
      const angle = Math.random() * Math.PI * 2;
      const speed = (178 + Math.random() * 78) * arenaScale;
      vx = Math.cos(angle) * speed;
      vy = Math.sin(angle) * speed * 0.68;
      if (Math.abs(vx) < 95) vx = (vx >= 0 ? 1 : -1) * 145 * arenaScale;
    } else {
      vx = (Math.random() > 0.5 ? 1 : -1) * (54 + Math.random() * 34) * arenaScale;
      vy = (Math.random() - 0.5) * 46 * arenaScale;
    }

    return {
      id: sim.nextId++,
      kind,
      x: bestX,
      y: bestY,
      vx,
      vy,
      radius,
      points: kind === 'crimson' ? 15 : kind === 'emerald' ? 30 : 45,
      age: 0,
      maxAge: kind === 'diamond' ? 2.6 : null,
      bobPhase: Math.random() * Math.PI * 2,
      trail: [],
    };
  }, []);

  const maintainTargets = useCallback(
    (dt: number) => {
      const sim = simRef.current;
      const isOvertime = sim.timeLeft <= OVERTIME_SECONDS;
      const coreTargets = sim.targets.filter((t) => t.kind !== 'diamond');
      const targetCoreCount = sizeRef.current.w >= 1120 ? 4 : 3;

      while (coreTargets.length < targetCoreCount) {
        const emeraldCount = coreTargets.filter((t) => t.kind === 'emerald').length;
        const crimsonCount = coreTargets.filter((t) => t.kind === 'crimson').length;
        let nextKind: TargetKind;
        if (emeraldCount === 0) {
          nextKind = 'emerald';
        } else if (crimsonCount === 0) {
          nextKind = 'crimson';
        } else {
          nextKind = Math.random() < (isOvertime ? 0.52 : 0.44) ? 'emerald' : 'crimson';
        }
        const created = spawnTarget(nextKind);
        sim.targets.push(created);
        coreTargets.push(created);
      }

      const hasDiamond = sim.targets.some((t) => t.kind === 'diamond');
      if (!hasDiamond) {
        if (isOvertime && sim.diamondCooldown > 1.35) {
          sim.diamondCooldown = 1.35;
        }
        sim.diamondCooldown -= dt * (isOvertime ? 1.65 : 1);
        if (sim.diamondCooldown <= 0 && sim.targets.length < targetCoreCount + 1) {
          sim.targets.push(spawnTarget('diamond'));
          sim.diamondCooldown = isOvertime
            ? 1.25 + Math.random() * 0.95
            : 2.9 + Math.random() * 2.0;
        }
      }
    },
    [spawnTarget]
  );

  const syncHudNow = useCallback(() => {
    const s = simRef.current;
    setHud({
      timeLeft: Math.max(0, s.timeLeft),
      score: s.score,
      shots: s.shots,
      hits: s.hits,
      streak: s.streak,
      maxStreak: s.maxStreak,
    });
  }, []);

  const startRound = useCallback(() => {
    playSfxRef.current('ui_click');
    const sim = simRef.current;
    finishedRef.current = false;
    prevBestRef.current = highScoreRef.current;
    setPrevBest(prevBestRef.current);

    sim.timeLeft = ROUND_SECONDS;
    sim.score = 0;
    sim.shots = 0;
    sim.hits = 0;
    sim.streak = 0;
    sim.maxStreak = 0;
    sim.targets = [];
    sim.particles = [];
    sim.boxes = [];
    sim.popups = [];
    sim.tapPings = [];
    sim.recoil = 0;
    sim.shake = 0;
    sim.muzzleFlash = 0;
    sim.hitMarkerAlpha = 0;
    sim.diamondCooldown = 1.8;
    sim.hudSyncAccum = 0;

    sim.targets.push(spawnTarget('crimson'));
    sim.targets.push(spawnTarget('crimson'));
    sim.targets.push(spawnTarget('emerald'));
    if (sizeRef.current.w >= 1120) {
      sim.targets.push(spawnTarget('crimson'));
    }

    phaseRef.current = 'playing';
    setPhase('playing');
    syncHudNow();
  }, [spawnTarget, syncHudNow]);

  // Keyboard shortcut: Space / Enter starts or replays on ready/finished phases
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'ready' && phaseRef.current !== 'finished') return;
      if (e.repeat) return;
      if (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter') return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (target && target.tagName === 'BUTTON' && target.closest('[role="dialog"]')) {
        return;
      }

      e.preventDefault();
      startRound();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startRound]);

  const spawnBurst = (x: number, y: number, colorA: string, colorB: string, count: number) => {
    const sim = simRef.current;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 85 + Math.random() * 220;
      sim.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() > 0.4 ? 4 : 3,
        color: i % 2 === 0 ? colorA : colorB,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.24,
      });
    }
  };

  const getCanvasCoords = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: sizeRef.current.w / 2, y: sizeRef.current.h / 2 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') {
      simRef.current.cursorInside = false;
      return;
    }
    const { x, y } = getCanvasCoords(e);
    simRef.current.cursorX = x;
    simRef.current.cursorY = y;
    simRef.current.cursorInside = true;
  };

  const handlePointerLeave = () => {
    simRef.current.cursorInside = false;
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'playing') return;
    e.preventDefault();
    const isTouch = e.pointerType === 'touch';
    const { x, y } = getCanvasCoords(e);
    const sim = simRef.current;
    sim.cursorX = x;
    sim.cursorY = y;
    sim.cursorInside = !isTouch;

    playSfxRef.current('aim_shot');
    sim.shots += 1;
    sim.recoil = 11;
    sim.muzzleFlash = 1;

    // Highest-priority hit check: diamond -> emerald -> crimson (+8px touch forgiveness)
    const hitGrace = isTouch ? 12 : 4;
    let hitIndex = -1;
    let bestPriority = -1;
    for (let i = 0; i < sim.targets.length; i++) {
      const t = sim.targets[i];
      const dist = Math.hypot(t.x - x, t.y - y);
      if (dist <= t.radius + hitGrace) {
        const priority = t.kind === 'diamond' ? 3 : t.kind === 'emerald' ? 2 : 1;
        if (priority > bestPriority) {
          bestPriority = priority;
          hitIndex = i;
        }
      }
    }

    let tapHitColor = '#1ee683';

    if (hitIndex !== -1) {
      const target = sim.targets[hitIndex];
      sim.targets.splice(hitIndex, 1);

      sim.hits += 1;
      sim.streak += 1;
      if (sim.streak > sim.maxStreak) {
        sim.maxStreak = sim.streak;
      }

      const mult = getComboMultiplier(sim.streak);
      const gained = Math.round(target.points * mult);
      sim.score += gained;

      const isHeadshotTarget = target.kind === 'emerald' || target.kind === 'diamond';
      if (isHeadshotTarget) {
        playSfxRef.current('aim_headshot');
      }

      // Crisp micro screen-kick on impact
      const kickAmp = target.kind === 'diamond' ? 4 : target.kind === 'emerald' ? 2.5 : 1.1;
      sim.shake = Math.max(sim.shake, kickAmp);

      const primaryColor =
        target.kind === 'diamond'
          ? '#f4f7fb'
          : target.kind === 'emerald'
            ? '#1ee683'
            : '#f23f50';
      const secondaryColor =
        target.kind === 'diamond'
          ? '#d62839'
          : target.kind === 'emerald'
            ? '#f4f7fb'
            : '#f4f7fb';

      sim.hitMarkerAlpha = 1;
      sim.hitMarkerColor = target.kind === 'diamond' ? '#f23f50' : primaryColor;
      tapHitColor = target.kind === 'diamond' ? '#f23f50' : '#1ee683';

      sim.boxes.push({
        x: target.x,
        y: target.y,
        size: target.radius * 1.4,
        maxSize: target.radius * 4.2,
        color: primaryColor,
        life: 0,
        maxLife: 0.26,
      });

      spawnBurst(target.x, target.y, primaryColor, secondaryColor, isHeadshotTarget ? 18 : 13);

      const labelTag =
        target.kind === 'diamond'
          ? 'HEADSHOT'
          : target.kind === 'emerald'
            ? 'EMERALD TAP'
            : mult > 1
              ? `COMBO x${mult}`
              : undefined;

      sim.popups.push({
        x: target.x,
        y: target.y - 12,
        text: `+${gained}`,
        subtext: labelTag,
        color: primaryColor,
        life: 0,
        maxLife: 0.68,
      });

      maintainTargets(0);
    } else {
      sim.streak = 0;
      sim.boxes.push({
        x,
        y,
        size: 8,
        maxSize: 28,
        color: 'rgba(144, 156, 176, 0.55)',
        life: 0,
        maxLife: 0.18,
      });
    }

    if (isTouch) {
      sim.tapPings.push({
        x,
        y,
        life: 0,
        maxLife: 0.18,
        hit: hitIndex !== -1,
        hitColor: tapHitColor,
      });
    }

    syncHudNow();
  };

  // Dynamic ResizeObserver + 60fps canvas simulation & rendering loop
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(260, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const sim = simRef.current;
      for (const s of sim.snow) {
        if (s.x > w) s.x = Math.random() * w;
        if (s.y > h) s.y = Math.random() * h;
      }
      for (const t of sim.targets) {
        t.x = Math.max(54, Math.min(w - 54, t.x));
        t.y = Math.max(54, Math.min(h - 54, t.y));
      }
    };

    syncCanvasSize();
    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(stage);

    let lastNow = performance.now();

    const drawTarget = (c: CanvasRenderingContext2D, t: Target) => {
      const popScale = Math.min(1, t.age / 0.11);
      const scale = 0.25 + 0.75 * popScale;

      c.save();

      // Festive emerald pixel afterimage trail
      if (t.kind === 'emerald' && t.trail.length > 1) {
        for (let i = 0; i < t.trail.length; i++) {
          const pt = t.trail[i];
          const ratio = (i + 1) / t.trail.length;
          const sz = Math.round(t.radius * (0.55 + ratio * 0.55));
          c.fillStyle = `rgba(30, 230, 131, ${(ratio * 0.22).toFixed(3)})`;
          c.fillRect(Math.round(pt.x - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
        }
      }

      c.translate(Math.round(t.x), Math.round(t.y));
      c.scale(scale, scale);

      if (t.kind === 'crimson') {
        const r = t.radius;
        // Subtle crimson ambient glow
        c.fillStyle = 'rgba(214, 40, 57, 0.18)';
        c.fillRect(-r - 4, -r - 4, (r + 4) * 2, (r + 4) * 2);

        // Snow-white ornament hanger cap
        c.fillStyle = '#07090d';
        c.fillRect(-7, -r - 7, 14, 8);
        c.fillStyle = '#f4f7fb';
        c.fillRect(-5, -r - 5, 10, 4);
        c.fillRect(-2, -r - 9, 4, 4);

        // Pixel crimson bauble body
        drawPixelDisc(c, 0, 0, r + 2, 4, '#07090d');
        drawPixelDisc(c, 0, 0, r, 4, '#d62839');

        // Deep crimson lower shade band
        c.fillStyle = '#7a121e';
        c.fillRect(-r + 6, 8, (r - 6) * 2, 8);
        c.fillRect(-r + 10, 16, (r - 10) * 2, 4);

        // Crisp white festive equatorial stripe + bright red specular
        c.fillStyle = 'rgba(244, 247, 251, 0.24)';
        c.fillRect(-r + 4, -2, (r - 4) * 2, 4);
        c.fillStyle = '#f23f50';
        c.fillRect(-r + 8, -r + 6, 8, 8);
        c.fillStyle = '#f4f7fb';
        c.fillRect(-r + 10, -r + 8, 4, 4);

        // Center tactical white dot
        c.fillStyle = '#f4f7fb';
        c.fillRect(-2, -2, 4, 4);
      } else if (t.kind === 'emerald') {
        const r = t.radius;
        // Emerald tactical aura frame
        c.strokeStyle = 'rgba(30, 230, 131, 0.45)';
        c.lineWidth = 2;
        c.strokeRect(-r - 5, -r - 5, (r + 5) * 2, (r + 5) * 2);

        // Pixel emerald orb
        drawPixelDisc(c, 0, 0, r + 2, 3, '#07090d');
        drawPixelDisc(c, 0, 0, r, 3, '#146641');
        drawPixelDisc(c, 0, 0, r - 4, 3, '#1ee683');

        // Crisp festive pixel crosshair star core inside
        c.fillStyle = '#07090d';
        c.fillRect(-6, -2, 12, 4);
        c.fillRect(-2, -6, 4, 12);
        c.fillStyle = '#f4f7fb';
        c.fillRect(-4, -1, 8, 2);
        c.fillRect(-1, -4, 2, 8);

        // Top-left white pixel gleam
        c.fillStyle = '#f4f7fb';
        c.fillRect(-r + 5, -r + 5, 3, 3);
      } else {
        // Snow-White Diamond Headshot Star with Crimson Core
        const r = t.radius;
        const pulse = 1 + Math.sin(t.age * 14) * 0.06;
        c.scale(pulse, pulse);

        // Crisp countdown arc around diamond
        if (t.maxAge !== null) {
          const remainFrac = Math.max(0, 1 - t.age / t.maxAge);
          c.strokeStyle = remainFrac < 0.35 ? '#f23f50' : '#f4f7fb';
          c.lineWidth = 2;
          c.beginPath();
          c.arc(0, 0, r + 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remainFrac);
          c.stroke();
        }

        // Crisp stepped 16-bit diamond star in Snow White
        const step = 3;
        c.fillStyle = '#07090d';
        for (let dy = -r - 2; dy <= r + 2; dy += step) {
          const span = Math.max(0, r + 2 - Math.abs(dy));
          if (span > 0) {
            c.fillRect(-span, dy, span * 2, step);
          }
        }
        c.fillStyle = '#f4f7fb';
        for (let dy = -r; dy <= r; dy += step) {
          const span = Math.max(0, r - Math.abs(dy));
          if (span > 0) {
            c.fillRect(-span, dy, span * 2, step);
          }
        }
        // Subtle mist inner bevel
        c.fillStyle = '#909cb0';
        c.fillRect(-6, 6, 12, 3);
        c.fillRect(6, -6, 3, 12);

        // Bright Crimson Headshot Core
        c.fillStyle = '#d62839';
        c.fillRect(-7, -7, 14, 14);
        c.fillStyle = '#f23f50';
        c.fillRect(-4, -4, 8, 8);
        c.fillStyle = '#f4f7fb';
        c.fillRect(-2, -2, 4, 4);
      }

      c.restore();
    };

    const drawCrosshair = (c: CanvasRenderingContext2D) => {
      const sim = simRef.current;
      if (!sim.cursorInside || phaseRef.current !== 'playing') return;

      const x = Math.round(sim.cursorX);
      const y = Math.round(sim.cursorY);
      const gap = Math.round(6 + sim.recoil * 0.9);
      const len = 10;

      c.save();

      // Muzzle square bracket pulse on shot
      if (sim.muzzleFlash > 0.05) {
        const s = Math.round(12 + (1 - sim.muzzleFlash) * 18);
        c.strokeStyle = `rgba(244, 247, 251, ${(sim.muzzleFlash * 0.65).toFixed(3)})`;
        c.lineWidth = 2;
        c.strokeRect(x - s, y - s, s * 2, s * 2);
      }

      // Hitmarker diagonal X flash
      if (sim.hitMarkerAlpha > 0.04) {
        c.save();
        c.globalAlpha = sim.hitMarkerAlpha;
        c.strokeStyle = sim.hitMarkerColor;
        c.lineWidth = 2;
        const d1 = 6;
        const d2 = 14;
        c.beginPath();
        c.moveTo(x - d2, y - d2);
        c.lineTo(x - d1, y - d1);
        c.moveTo(x + d1, y - d1);
        c.lineTo(x + d2, y - d2);
        c.moveTo(x - d2, y + d2);
        c.lineTo(x - d1, y + d1);
        c.moveTo(x + d1, y + d1);
        c.lineTo(x + d2, y + d2);
        c.stroke();
        c.restore();
      }

      // 1px black pixel outline
      c.fillStyle = '#07090d';
      c.fillRect(x - gap - len - 1, y - 2, len + 2, 4);
      c.fillRect(x + gap - 1, y - 2, len + 2, 4);
      c.fillRect(x - 2, y - gap - len - 1, 4, len + 2);
      c.fillRect(x - 2, y + gap - 1, 4, len + 2);
      c.fillRect(x - 2, y - 2, 4, 4);

      // Emerald pixel FPS crosshair ticks
      c.fillStyle = '#1ee683';
      c.fillRect(x - gap - len, y - 1, len, 2);
      c.fillRect(x + gap, y - 1, len, 2);
      c.fillRect(x - 1, y - gap - len, 2, len);
      c.fillRect(x - 1, y + gap, 2, len);

      // Crisp Snow-White center pixel dot
      c.fillStyle = '#f4f7fb';
      c.fillRect(x - 1, y - 1, 2, 2);

      c.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const sim = simRef.current;
      const { w, h } = sizeRef.current;

      // Update square pixel snow
      for (const s of sim.snow) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y > h + 4) {
          s.y = -4;
          s.x = Math.random() * w;
        }
        if (s.x < -4) s.x = w + 4;
        if (s.x > w + 4) s.x = -4;
      }

      // Active gameplay simulation
      if (phaseRef.current === 'playing') {
        sim.timeLeft -= dt;
        if (sim.timeLeft <= 0) {
          sim.timeLeft = 0;
          phaseRef.current = 'finished';
          setPhase('finished');
          syncHudNow();
          if (!finishedRef.current) {
            finishedRef.current = true;
            onFinishRef.current(sim.score, sim.score >= UNLOCK_SCORE);
          }
        } else {
          sim.recoil = Math.max(0, sim.recoil - dt * 56);
          sim.shake = Math.max(0, sim.shake - dt * 26);
          sim.muzzleFlash = Math.max(0, sim.muzzleFlash - dt * 9);
          sim.hitMarkerAlpha = Math.max(0, sim.hitMarkerAlpha - dt * 6);

          const speedBoost = sim.timeLeft <= OVERTIME_SECONDS ? 1.12 : 1;
          const minX = 48;
          const maxX = w - 48;
          const minY = 52;
          const maxY = h - 48;

          for (let i = sim.targets.length - 1; i >= 0; i--) {
            const t = sim.targets[i];
            t.age += dt;
            if (t.maxAge !== null && t.age >= t.maxAge) {
              sim.targets.splice(i, 1);
              continue;
            }

            if (t.kind === 'emerald') {
              t.trail.push({ x: t.x, y: t.y });
              if (t.trail.length > 7) t.trail.shift();
            }

            t.x += t.vx * speedBoost * dt;
            t.y +=
              t.vy * speedBoost * dt +
              Math.sin(t.age * 3.6 + t.bobPhase) * (t.kind === 'crimson' ? 16 : 7) * dt;

            if (t.x < minX) {
              t.x = minX;
              t.vx = Math.abs(t.vx);
            } else if (t.x > maxX) {
              t.x = maxX;
              t.vx = -Math.abs(t.vx);
            }
            if (t.y < minY) {
              t.y = minY;
              t.vy = Math.abs(t.vy);
            } else if (t.y > maxY) {
              t.y = maxY;
              t.vy = -Math.abs(t.vy);
            }
          }

          maintainTargets(dt);

          sim.hudSyncAccum += dt;
          if (sim.hudSyncAccum >= 0.08) {
            sim.hudSyncAccum = 0;
            syncHudNow();
          }
        }
      } else {
        sim.shake = Math.max(0, sim.shake - dt * 26);
      }

      // Decay particles, shock boxes, popups, and touch tap-pings
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const p = sim.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          sim.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
      }

      for (let i = sim.boxes.length - 1; i >= 0; i--) {
        const b = sim.boxes[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          sim.boxes.splice(i, 1);
          continue;
        }
        const frac = b.life / b.maxLife;
        b.size = b.size + (b.maxSize - b.size) * Math.min(1, frac * 0.45);
      }

      for (let i = sim.popups.length - 1; i >= 0; i--) {
        const pop = sim.popups[i];
        pop.life += dt;
        if (pop.life >= pop.maxLife) {
          sim.popups.splice(i, 1);
          continue;
        }
        pop.y -= 36 * dt;
      }

      for (let i = sim.tapPings.length - 1; i >= 0; i--) {
        const tp = sim.tapPings[i];
        tp.life += dt;
        if (tp.life >= tp.maxLife) {
          sim.tapPings.splice(i, 1);
        }
      }

      // ==================== RENDER FULLSCREEN TACTICAL ARENA ====================
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Pure Noir Midnight Black
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, 0, w, h);

      const isOvertime = phaseRef.current === 'playing' && sim.timeLeft <= OVERTIME_SECONDS;
      const kickX = sim.shake > 0.1 ? Math.round((Math.random() * 2 - 1) * sim.shake) : 0;
      const kickY = sim.shake > 0.1 ? Math.round((Math.random() * 2 - 1) * sim.shake) : 0;

      ctx.save();
      if (kickX !== 0 || kickY !== 0) {
        ctx.translate(kickX, kickY);
      }

      // Crisp dark-green tactical pixel grid
      const gridStep = 48;
      ctx.strokeStyle = isOvertime ? 'rgba(214, 40, 57, 0.14)' : 'rgba(20, 102, 65, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = (w / 2) % gridStep; gx < w; gx += gridStep) {
        const px = Math.floor(gx) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
      }
      for (let gy = (h / 2) % gridStep; gy < h; gy += gridStep) {
        const py = Math.floor(gy) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
      }
      ctx.stroke();

      // Center dark-green tactical crosshair axis lines + calibration ticks
      const cx = Math.floor(w / 2) + 0.5;
      const cy = Math.floor(h / 2) + 0.5;
      ctx.strokeStyle = 'rgba(30, 230, 131, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(24, cy);
      ctx.lineTo(w - 24, cy);
      ctx.moveTo(cx, 24);
      ctx.lineTo(cx, h - 24);
      ctx.stroke();

      // Calibration tick notches along center axes
      ctx.fillStyle = 'rgba(30, 230, 131, 0.36)';
      for (let ox = gridStep; ox < w / 2 - 36; ox += gridStep) {
        ctx.fillRect(Math.round(cx + ox), Math.round(cy - 4), 1, 9);
        ctx.fillRect(Math.round(cx - ox), Math.round(cy - 4), 1, 9);
      }
      for (let oy = gridStep; oy < h / 2 - 36; oy += gridStep) {
        ctx.fillRect(Math.round(cx - 4), Math.round(cy + oy), 9, 1);
        ctx.fillRect(Math.round(cx - 4), Math.round(cy - oy), 9, 1);
      }

      // Corner tactical rangefinder brackets (crimson/emerald pulse during Overtime)
      const m = 20;
      const otPulse = 0.5 + 0.5 * Math.sin(now * 0.012);
      const bl = isOvertime ? 26 : 22;
      const outerBracketColor = isOvertime
        ? otPulse >= 0.5
          ? '#f23f50'
          : '#1ee683'
        : '#146641';
      ctx.fillStyle = outerBracketColor;
      // Top-left
      ctx.fillRect(m, m, bl, 2);
      ctx.fillRect(m, m, 2, bl);
      // Top-right
      ctx.fillRect(w - m - bl, m, bl, 2);
      ctx.fillRect(w - m - 2, m, 2, bl);
      // Bottom-left
      ctx.fillRect(m, h - m - 2, bl, 2);
      ctx.fillRect(m, h - m - bl, 2, bl);
      // Bottom-right
      ctx.fillRect(w - m - bl, h - m - 2, bl, 2);
      ctx.fillRect(w - m - 2, h - m - bl, 2, bl);

      if (isOvertime) {
        const im = m + 5;
        const ibl = 9;
        ctx.save();
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = otPulse >= 0.5 ? '#1ee683' : '#f23f50';
        ctx.fillRect(im, im, ibl, 2);
        ctx.fillRect(im, im, 2, ibl);
        ctx.fillRect(w - im - ibl, im, ibl, 2);
        ctx.fillRect(w - im - 2, im, 2, ibl);
        ctx.fillRect(im, h - im - 2, ibl, 2);
        ctx.fillRect(im, h - im - ibl, 2, ibl);
        ctx.fillRect(w - im - ibl, h - im - 2, ibl, 2);
        ctx.fillRect(w - im - 2, h - im - ibl, 2, ibl);
        ctx.restore();
      }

      // Crisp square pixel snowflakes
      for (const s of sim.snow) {
        ctx.fillStyle = `rgba(244, 247, 251, ${s.alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }

      // Expanding crisp shock squares
      for (const b of sim.boxes) {
        const alpha = Math.max(0, 1 - b.life / b.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 2;
        const half = Math.round(b.size / 2);
        ctx.strokeRect(Math.round(b.x - half), Math.round(b.y - half), half * 2, half * 2);
        ctx.restore();
      }

      // Targets
      for (const t of sim.targets) {
        drawTarget(ctx, t);
      }

      // Pixel shatter particles
      for (const p of sim.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
        ctx.restore();
      }

      // Floating score popups
      ctx.textAlign = 'center';
      for (const pop of sim.popups) {
        const alpha = Math.max(0, 1 - pop.life / pop.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = 'bold 16px "Silkscreen", monospace';
        ctx.fillStyle = '#07090d';
        ctx.fillText(pop.text, Math.round(pop.x) + 2, Math.round(pop.y) + 2);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
        if (pop.subtext) {
          ctx.font = 'bold 10px "Silkscreen", monospace';
          ctx.fillStyle = '#f4f7fb';
          ctx.fillText(pop.subtext, Math.round(pop.x), Math.round(pop.y - 16));
        }
        ctx.restore();
      }
      ctx.textAlign = 'left';

      ctx.restore(); // end micro screen-kick world transform

      // Crisp 180ms emerald/white pixel tap-ping reticle for touch shots
      for (const tp of sim.tapPings) {
        const frac = tp.life / tp.maxLife;
        const alpha = Math.max(0, 1 - frac);
        const px = Math.round(tp.x);
        const py = Math.round(tp.y);
        const span = Math.round(14 - frac * 5);
        const arm = 5;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#1ee683';
        ctx.fillRect(px - span, py - span, arm, 2);
        ctx.fillRect(px - span, py - span, 2, arm);
        ctx.fillRect(px + span - arm, py - span, arm, 2);
        ctx.fillRect(px + span - 2, py - span, 2, arm);
        ctx.fillRect(px - span, py + span - 2, arm, 2);
        ctx.fillRect(px - span, py + span - arm, 2, arm);
        ctx.fillRect(px + span - arm, py + span - 2, arm, 2);
        ctx.fillRect(px + span - 2, py + span - arm, 2, arm);

        ctx.fillStyle = '#f4f7fb';
        ctx.fillRect(px - 6, py - 1, 3, 2);
        ctx.fillRect(px + 3, py - 1, 3, 2);
        ctx.fillRect(px - 1, py - 6, 2, 3);
        ctx.fillRect(px - 1, py + 3, 2, 3);
        ctx.fillRect(px - 1, py - 1, 2, 2);

        if (tp.hit) {
          ctx.strokeStyle = tp.hitColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(px - 9, py - 9);
          ctx.lineTo(px - 4, py - 4);
          ctx.moveTo(px + 4, py - 4);
          ctx.lineTo(px + 9, py - 9);
          ctx.moveTo(px - 9, py + 9);
          ctx.lineTo(px - 4, py + 4);
          ctx.moveTo(px + 4, py + 4);
          ctx.lineTo(px + 9, py + 9);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Top-center minimal pixel Overtime HUD indicator (last 7s)
      if (isOvertime) {
        const compactHud = w < 480;
        const accentA = otPulse >= 0.5 ? '#f23f50' : '#1ee683';
        const accentB = otPulse >= 0.5 ? '#1ee683' : '#f23f50';
        const label = 'OVERTIME // 极速加时';
        ctx.save();
        ctx.font = `bold ${compactHud ? 10 : 12}px "Silkscreen", "Noto Serif SC", monospace`;
        const textW = ctx.measureText(label).width;
        const boxW = Math.round(textW + (compactHud ? 28 : 42));
        const boxH = compactHud ? 22 : 26;
        const bx = Math.round((w - boxW) / 2);
        const by = 14;

        ctx.fillStyle = 'rgba(7, 9, 13, 0.86)';
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.fillStyle = accentA;
        ctx.fillRect(bx, by, boxW, 2);
        ctx.fillStyle = accentB;
        ctx.fillRect(bx, by + boxH - 1, boxW, 1);

        const pipY = Math.round(by + boxH / 2 - 2);
        ctx.fillStyle = accentA;
        ctx.fillRect(bx + 6, pipY, 4, 4);
        ctx.fillStyle = accentB;
        ctx.fillRect(bx + boxW - 10, pipY, 4, 4);

        ctx.fillStyle = '#f4f7fb';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, Math.round(w / 2), Math.round(by + boxH / 2 + 1));
        ctx.restore();
      }

      // Bottom subtle arena status bar on canvas during play
      if (phaseRef.current === 'playing') {
        const barW = Math.min(340, w - 80);
        const bx = Math.round((w - barW) / 2);
        const by = h - 22;
        const frac = Math.max(0, Math.min(1, sim.timeLeft / ROUND_SECONDS));
        ctx.fillStyle = 'rgba(244, 247, 251, 0.12)';
        ctx.fillRect(bx, by, barW, 4);
        ctx.fillStyle = sim.timeLeft <= OVERTIME_SECONDS ? '#f23f50' : '#1ee683';
        ctx.fillRect(bx, by, Math.round(barW * frac), 4);
      }

      // Custom pixel FPS crosshair
      drawCrosshair(ctx);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [maintainTargets, syncHudNow]);

  const accuracy = hud.shots > 0 ? Math.round((hud.hits / hud.shots) * 100) : 0;
  const comboMult = getComboMultiplier(hud.streak);
  const displayBest = Math.max(highScore, hud.score);
  const isNewRecord = hud.score > prevBest && hud.score > 0;
  const rank = getSquadRank(hud.score);
  const unlockedNow = hud.score >= UNLOCK_SCORE;

  const fpsTelemetry = (
    <div className="aim-hud">
      <div className="aim-hud-item">
        <span className="aim-hud-label">TIME</span>
        <span
          className="aim-hud-val aim-hud-time"
          style={{
            color:
              phase === 'playing' && hud.timeLeft <= OVERTIME_SECONDS ? '#f23f50' : '#f4f7fb',
          }}
        >
          {hud.timeLeft.toFixed(1)}s
        </span>
      </div>

      <span className="aim-hud-div" aria-hidden="true" />

      <div className="aim-hud-item">
        <span className="aim-hud-label">SCORE</span>
        <span
          className="aim-hud-val"
          style={{ color: hud.score >= UNLOCK_SCORE ? '#1ee683' : '#f4f7fb' }}
        >
          {hud.score}
        </span>
      </div>

      <span className="aim-hud-div aim-hud-secondary" aria-hidden="true" />

      <div className="aim-hud-item aim-hud-secondary">
        <span className="aim-hud-label">ACC%</span>
        <span className="aim-hud-val" style={{ color: '#f4f7fb' }}>
          {hud.shots > 0 ? `${accuracy}%` : '--'}
        </span>
      </div>

      <span className="aim-hud-div aim-hud-secondary" aria-hidden="true" />

      <div className="aim-hud-item aim-hud-secondary">
        <span className="aim-hud-label">COMBO</span>
        <span
          className="aim-hud-val"
          style={{ color: hud.streak >= 3 ? '#1ee683' : '#909cb0' }}
        >
          {hud.streak > 0 ? `${hud.streak}·x${comboMult.toFixed(1)}` : 'x1.0'}
        </span>
      </div>

      <span className="aim-hud-div aim-hud-secondary" aria-hidden="true" />

      <div className="aim-hud-item aim-hud-secondary">
        <span className="aim-hud-label">BEST</span>
        <span
          className="aim-hud-val"
          style={{ color: displayBest >= UNLOCK_SCORE ? '#1ee683' : '#f4f7fb' }}
        >
          {displayBest}
        </span>
      </div>
    </div>
  );

  return (
    <FullscreenShell
      title="圣诞像素练枪 · AIM LAB"
      subtitle="30 秒电竞热身 · 120 分解锁 RGB 圣诞手柄挂饰"
      accent="green"
      onClose={onClose}
      rightSlot={fpsTelemetry}
    >
      <style>{`
        .aim-hud {
          display: flex;
          align-items: center;
          gap: 16px;
          font-family: var(--font-pixel);
        }
        .aim-hud-item {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }
        .aim-hud-label {
          font-size: 10px;
          color: var(--c-mist);
        }
        .aim-hud-val {
          font-size: 14px;
        }
        .aim-hud-time {
          min-width: 48px;
        }
        .aim-hud-div {
          width: 1px;
          height: 16px;
          background: var(--c-line);
          flex-shrink: 0;
        }
        .aim-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 28px;
          padding: 28px 24px;
          text-align: center;
          overflow-y: auto;
        }
        .aim-record-banner {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 6px 16px;
          border: 1px solid #1ee683;
          background: rgba(20, 102, 65, 0.28);
          color: #1ee683;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.2em;
        }
        .aim-legend-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          width: min(840px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .aim-legend-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 22px 16px;
          border-right: 1px solid var(--c-line);
        }
        .aim-legend-cell:last-child {
          border-right: none;
        }
        .aim-stats-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(760px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .aim-stat-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 18px 12px;
          border-right: 1px solid var(--c-line);
        }
        .aim-stat-cell:last-child {
          border-right: none;
        }
        @media (max-width: 780px) {
          .aim-hud {
            gap: 10px;
          }
          .aim-hud-secondary {
            display: none !important;
          }
          .aim-overlay {
            gap: 18px;
            padding: 18px 16px;
          }
          .aim-legend-row {
            grid-template-columns: 1fr;
          }
          .aim-legend-cell {
            border-right: none;
            border-bottom: 1px solid var(--c-line);
            padding: 12px 10px;
            gap: 6px;
          }
          .aim-legend-cell:last-child {
            border-bottom: none;
          }
          .aim-stats-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .aim-stat-cell {
            border-bottom: 1px solid var(--c-line);
            padding: 14px 10px;
          }
          .aim-stat-cell:nth-child(2n) {
            border-right: none;
          }
          .aim-stat-cell:nth-last-child(-n+2) {
            border-bottom: none;
          }
        }
        @media (max-width: 540px) {
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-topbar {
            padding: 0 10px;
            gap: 8px;
            overflow: hidden;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-topbar > div:first-child {
            gap: 8px !important;
            overflow: hidden;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-back-btn {
            gap: 4px;
            font-size: 11px;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-back-btn > span:first-child {
            font-size: 10px !important;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-title-block {
            gap: 6px;
            min-width: 0;
            overflow: hidden;
          }
          .fs-stage[aria-label="圣诞像素练枪 · AIM LAB"] .fs-title {
            font-size: 12px;
            letter-spacing: 0.04em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .aim-hud {
            gap: 8px;
          }
          .aim-hud-item {
            flex-direction: column;
            align-items: flex-end;
            gap: 1px;
            line-height: 1.05;
          }
          .aim-hud-label {
            font-size: 8px;
          }
          .aim-hud-val {
            font-size: 12px;
          }
          .aim-hud-time {
            min-width: 38px;
            text-align: right;
          }
          .aim-hud-div {
            height: 20px;
          }
        }
      `}</style>

      <div
        ref={stageRef}
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          background: '#07090d',
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            cursor: phase === 'playing' ? 'none' : 'default',
            touchAction: 'none',
          }}
        />

        {/* ==================== FULL-BLEED START OVERLAY (ZERO CARD BOX) ==================== */}
        {phase === 'ready' && (
          <div
            className="aim-overlay"
            style={{ background: 'rgba(7, 9, 13, 0.88)' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 12,
                  letterSpacing: '0.26em',
                  color: '#1ee683',
                }}
              >
                TACTICAL WARMUP // 30.0 SEC ARENA
              </span>
              <h3
                style={{
                  margin: 0,
                  fontSize: 'clamp(28px, 4.4vw, 48px)',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  color: '#f4f7fb',
                }}
              >
                圣诞像素练枪
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: 'var(--c-mist)',
                  letterSpacing: '0.08em',
                }}
              >
                全屏像素瞄准靶场 · 连击叠加最高 2.0x 倍率 · 120 分解锁「RGB 圣诞手柄挂饰」
              </p>
            </div>

            <div className="aim-legend-row">
              <div className="aim-legend-cell">
                <span
                  aria-hidden="true"
                  style={{
                    width: 24,
                    height: 24,
                    background: '#d62839',
                    border: '2px solid #f4f7fb',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f4f7fb', letterSpacing: '0.08em' }}>
                  圣诞绯红球靶
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, color: '#f23f50' }}>
                  +15 PTS · 标准漂移
                </span>
              </div>

              <div className="aim-legend-cell">
                <span
                  aria-hidden="true"
                  style={{
                    width: 22,
                    height: 22,
                    background: '#1ee683',
                    border: '2px solid #146641',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f4f7fb', letterSpacing: '0.08em' }}>
                  翡翠疾速横拉靶
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, color: '#1ee683' }}>
                  +30 PTS · HEADSHOT
                </span>
              </div>

              <div className="aim-legend-cell">
                <span
                  aria-hidden="true"
                  style={{
                    width: 20,
                    height: 20,
                    background: '#f4f7fb',
                    border: '4px solid #d62839',
                    transform: 'rotate(45deg)',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f4f7fb', letterSpacing: '0.08em' }}>
                  雪白菱形爆头星
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, color: '#f4f7fb' }}>
                  +45 PTS · 限时瞬狙
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="px-btn emerald"
                onClick={startRound}
                style={{ padding: '15px 54px', fontSize: 16, letterSpacing: '0.18em' }}
              >
                开始热身
              </button>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  color: 'var(--c-mist)',
                }}
              >
                SPACE / ENTER 快速开局
              </span>
            </div>
          </div>
        )}

        {/* ==================== FULL-BLEED POST-MATCH OVERLAY (ZERO CARD BOX) ==================== */}
        {phase === 'finished' && (
          <div
            className="aim-overlay"
            style={{ background: 'rgba(7, 9, 13, 0.9)' }}
          >
            {isNewRecord && (
              <div className="aim-record-banner">
                <span
                  aria-hidden="true"
                  style={{ width: 6, height: 6, background: '#1ee683', display: 'inline-block' }}
                />
                <span>NEW RECORD · 新纪录</span>
                <span
                  aria-hidden="true"
                  style={{ width: 6, height: 6, background: '#1ee683', display: 'inline-block' }}
                />
              </div>
            )}

            <span
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: 12,
                letterSpacing: '0.24em',
                color: rank.color,
                borderBottom: `2px solid ${rank.lineColor}`,
                paddingBottom: 6,
              }}
            >
              {rank.tag}
            </span>

            <h3
              style={{
                margin: 0,
                fontSize: 'clamp(28px, 4.6vw, 52px)',
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: rank.color,
                lineHeight: 1.25,
              }}
            >
              {rank.title}
            </h3>

            <div className="aim-stats-row">
              <div className="aim-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  FINAL SCORE
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 28, color: rank.color }}>
                  {hud.score}
                </span>
              </div>
              <div className="aim-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  ACCURACY
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 28, color: '#f4f7fb' }}>
                  {accuracy}%
                </span>
              </div>
              <div className="aim-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  MAX COMBO
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 28, color: '#1ee683' }}>
                  {hud.maxStreak}
                </span>
              </div>
              <div className="aim-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  BEST RECORD
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 28,
                    color: isNewRecord ? '#1ee683' : '#f4f7fb',
                  }}
                >
                  {displayBest}
                </span>
              </div>
            </div>

            <div
              style={{
                borderLeft: `3px solid ${unlockedNow ? '#1ee683' : 'var(--c-mist)'}`,
                padding: '6px 18px',
                fontSize: 14,
                letterSpacing: '0.06em',
                color: unlockedNow ? '#1ee683' : 'var(--c-mist)',
              }}
            >
              {unlockedNow
                ? '✓ 已达到 120 分 · 解锁圣诞树挂饰「RGB 圣诞手柄」'
                : `本局命中 ${hud.hits} / ${hud.shots} 发 · 距解锁「RGB 圣诞手柄挂饰」还差 ${UNLOCK_SCORE - hud.score} 分`}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginTop: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }}>
                <button
                  type="button"
                  className="px-btn emerald"
                  onClick={startRound}
                  style={{ padding: '13px 40px', fontSize: 15 }}
                >
                  再来一局
                </button>
                <button
                  type="button"
                  className="px-btn ghost"
                  onClick={onClose}
                  style={{ padding: '13px 36px', fontSize: 15 }}
                >
                  返回电竞房
                </button>
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  color: 'var(--c-mist)',
                }}
              >
                SPACE / ENTER 快速重开
              </span>
            </div>
          </div>
        )}
      </div>
    </FullscreenShell>
  );
};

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
      title: '绿龙 DONK 附体 · 圣诞枪神',
      tag: 'RANK S+ // TEAM SPIRIT OVERDRIVE',
      color: '#1ee683',
      lineColor: '#1ee683',
    };
  }
  if (score >= 220) {
    return {
      title: '瓦学弟赋能战神 · 刀剑笑认证',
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
    title: '人体描边大师（发挥很一般）',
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

  const playSfxRef = useRef(playSfx);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    playSfxRef.current = playSfx;
    onFinishRef.current = onFinish;
  }, [playSfx, onFinish]);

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
    snow: createSnowSpecks(56, 1024, 600),
    cursorX: 512,
    cursorY: 300,
    cursorInside: false,
    recoil: 0,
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
          nextKind = Math.random() < 0.44 ? 'emerald' : 'crimson';
        }
        const created = spawnTarget(nextKind);
        sim.targets.push(created);
        coreTargets.push(created);
      }

      const hasDiamond = sim.targets.some((t) => t.kind === 'diamond');
      if (!hasDiamond) {
        sim.diamondCooldown -= dt;
        if (sim.diamondCooldown <= 0 && sim.targets.length < targetCoreCount + 1) {
          sim.targets.push(spawnTarget('diamond'));
          sim.diamondCooldown = 2.9 + Math.random() * 2.0;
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
    sim.recoil = 0;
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
    const { x, y } = getCanvasCoords(e);
    const sim = simRef.current;
    sim.cursorX = x;
    sim.cursorY = y;
    sim.cursorInside = true;

    playSfxRef.current('aim_shot');
    sim.shots += 1;
    sim.recoil = 11;
    sim.muzzleFlash = 1;

    // Highest-priority hit check: diamond -> emerald -> crimson
    let hitIndex = -1;
    let bestPriority = -1;
    for (let i = 0; i < sim.targets.length; i++) {
      const t = sim.targets[i];
      const dist = Math.hypot(t.x - x, t.y - y);
      if (dist <= t.radius + 4) {
        const priority = t.kind === 'diamond' ? 3 : t.kind === 'emerald' ? 2 : 1;
        if (priority > bestPriority) {
          bestPriority = priority;
          hitIndex = i;
        }
      }
    }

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
            ? 'SPIRIT TAP'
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

      // Team Spirit emerald pixel afterimage trail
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

        // Crisp pixel dragon-eye emblem inside
        c.fillStyle = '#07090d';
        c.fillRect(-7, -3, 14, 6);
        c.fillStyle = '#f4f7fb';
        c.fillRect(-2, -5, 4, 10);
        c.fillStyle = '#07090d';
        c.fillRect(-1, -3, 2, 6);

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
          sim.muzzleFlash = Math.max(0, sim.muzzleFlash - dt * 9);
          sim.hitMarkerAlpha = Math.max(0, sim.hitMarkerAlpha - dt * 6);

          const minX = 48;
          const maxX = w - 48;
          const minY = 48;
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

            t.x += t.vx * dt;
            t.y +=
              t.vy * dt +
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
      }

      // Decay particles, shock boxes, and popups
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

      // ==================== RENDER FULLSCREEN TACTICAL ARENA ====================
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Pure Noir Midnight Black
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, 0, w, h);

      // Crisp dark-green tactical pixel grid
      const gridStep = 48;
      ctx.strokeStyle = 'rgba(20, 102, 65, 0.14)';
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

      // Corner tactical rangefinder brackets
      const m = 20;
      const bl = 22;
      ctx.fillStyle = '#146641';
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

      // Bottom subtle arena status bar on canvas during play
      if (phaseRef.current === 'playing') {
        const barW = Math.min(340, w - 80);
        const bx = Math.round((w - barW) / 2);
        const by = h - 22;
        const frac = Math.max(0, Math.min(1, sim.timeLeft / ROUND_SECONDS));
        ctx.fillStyle = 'rgba(244, 247, 251, 0.12)';
        ctx.fillRect(bx, by, barW, 4);
        ctx.fillStyle = sim.timeLeft <= 5 ? '#f23f50' : '#1ee683';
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
  const rank = getSquadRank(hud.score);
  const unlockedNow = hud.score >= UNLOCK_SCORE;

  const fpsTelemetry = (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        fontFamily: 'var(--font-pixel)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 10, color: 'var(--c-mist)' }}>TIME</span>
        <span
          style={{
            fontSize: 14,
            color: phase === 'playing' && hud.timeLeft <= 5 ? '#f23f50' : '#f4f7fb',
            minWidth: 48,
          }}
        >
          {hud.timeLeft.toFixed(1)}s
        </span>
      </div>

      <span aria-hidden="true" style={{ width: 1, height: 16, background: 'var(--c-line)' }} />

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 10, color: 'var(--c-mist)' }}>SCORE</span>
        <span style={{ fontSize: 14, color: hud.score >= UNLOCK_SCORE ? '#1ee683' : '#f4f7fb' }}>
          {hud.score}
        </span>
      </div>

      <span aria-hidden="true" style={{ width: 1, height: 16, background: 'var(--c-line)' }} />

      <div className="aim-hud-secondary" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 10, color: 'var(--c-mist)' }}>ACC%</span>
        <span style={{ fontSize: 14, color: '#f4f7fb' }}>
          {hud.shots > 0 ? `${accuracy}%` : '--'}
        </span>
      </div>

      <span
        className="aim-hud-secondary"
        aria-hidden="true"
        style={{ width: 1, height: 16, background: 'var(--c-line)' }}
      />

      <div className="aim-hud-secondary" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 10, color: 'var(--c-mist)' }}>COMBO</span>
        <span style={{ fontSize: 14, color: hud.streak >= 3 ? '#1ee683' : '#909cb0' }}>
          {hud.streak > 0 ? `${hud.streak}·x${comboMult.toFixed(1)}` : 'x1.0'}
        </span>
      </div>

      <span
        className="aim-hud-secondary"
        aria-hidden="true"
        style={{ width: 1, height: 16, background: 'var(--c-line)' }}
      />

      <div className="aim-hud-secondary" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 10, color: 'var(--c-mist)' }}>BEST</span>
        <span style={{ fontSize: 14, color: displayBest >= UNLOCK_SCORE ? '#1ee683' : '#f4f7fb' }}>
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
          .aim-hud-secondary {
            display: none !important;
          }
          .aim-legend-row {
            grid-template-columns: 1fr;
          }
          .aim-legend-cell {
            border-right: none;
            border-bottom: 1px solid var(--c-line);
            padding: 14px 12px;
          }
          .aim-stats-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .aim-stat-cell {
            border-bottom: 1px solid var(--c-line);
          }
          .aim-stat-cell:nth-child(2n) {
            border-right: none;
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
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(7, 9, 13, 0.88)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 32,
              padding: '28px 24px',
              textAlign: 'center',
            }}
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
                  绿龙疾速横拉靶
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

            <button
              type="button"
              className="px-btn emerald"
              onClick={startRound}
              style={{ padding: '15px 54px', fontSize: 16, letterSpacing: '0.18em' }}
            >
              开始热身
            </button>
          </div>
        )}

        {/* ==================== FULL-BLEED POST-MATCH OVERLAY (ZERO CARD BOX) ==================== */}
        {phase === 'finished' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(7, 9, 13, 0.9)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 28,
              padding: '28px 24px',
              textAlign: 'center',
            }}
          >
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
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 28, color: '#f4f7fb' }}>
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

            <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 6 }}>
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
          </div>
        )}
      </div>
    </FullscreenShell>
  );
};

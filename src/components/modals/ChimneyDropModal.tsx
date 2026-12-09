import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

export interface ChimneyDropModalProps {
  highScore: number;
  onFinish: (delivered: number, score: number, unlocked: boolean) => void;
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

type GamePhase = 'ready' | 'playing' | 'finished';

interface House {
  id: number;
  x: number;
  width: number;
  bodyHeight: number;
  roofHeight: number;
  wallColor: string;
  roofColor: string;
  chimneyOffsetX: number;
  chimneyW: number;
  chimneyH: number;
  isVip: boolean;
  delivered: boolean;
  litFlash: number;
  smokeTimer: number;
}

interface Present {
  id: number;
  x: number;
  y: number;
  prevY: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  boxColor: string;
  ribbonColor: string;
  trailTimer: number;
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
  kind: 'pixel' | 'smoke';
}

interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

interface StarDot {
  nx: number;
  ny: number;
  size: number;
  phase: number;
  speed: number;
}

interface HudStats {
  timeLeft: number;
  delivered: number;
  score: number;
  streak: number;
  maxStreak: number;
}

const ROUND_SECONDS = 45;
const UNLOCK_DELIVERED = 5;
const DROP_COOLDOWN = 0.26;
const GROUND_MARGIN = 22;

const GIFT_PALETTES: ReadonlyArray<{ box: string; ribbon: string }> = [
  { box: '#d62839', ribbon: '#f4f7fb' },
  { box: '#146641', ribbon: '#f4f7fb' },
  { box: '#f4f7fb', ribbon: '#d62839' },
  { box: '#1ee683', ribbon: '#07090d' },
];

const HOUSE_STYLES: ReadonlyArray<{ wall: string; roof: string }> = [
  { wall: '#10141c', roof: '#4a121b' },
  { wall: '#141924', roof: '#0e3324' },
  { wall: '#171d29', roof: '#21293a' },
  { wall: '#111620', roof: '#3d1018' },
];

function createStars(count: number): StarDot[] {
  const stars: StarDot[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      nx: Math.random(),
      ny: 0.03 + Math.random() * 0.56,
      size: Math.random() > 0.72 ? 3 : 2,
      phase: Math.random() * Math.PI * 2,
      speed: 1.4 + Math.random() * 2.4,
    });
  }
  return stars;
}

function getPilotRank(delivered: number, score: number): {
  title: string;
  tag: string;
  color: string;
} {
  if (delivered >= 12 || score >= 360) {
    return {
      title: '极光圣诞王牌领航员',
      tag: 'FLIGHT RANK S // AURORA ACE',
      color: '#1ee683',
    };
  }
  if (delivered >= UNLOCK_DELIVERED) {
    return {
      title: '圣诞驯鹿王牌投递手',
      tag: 'FLIGHT RANK A // BELL UNLOCKED',
      color: '#f4f7fb',
    };
  }
  return {
    title: '雪夜见习空投员',
    tag: 'FLIGHT RANK C // KEEP FLYING',
    color: '#909cb0',
  };
}

export const ChimneyDropModal: FC<ChimneyDropModalProps> = ({
  highScore,
  onFinish,
  onClose,
  playSfx,
}) => {
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [prevBest, setPrevBest] = useState<number>(highScore);
  const [altPress, setAltPress] = useState<'up' | 'down' | null>(null);
  const [hud, setHud] = useState<HudStats>({
    timeLeft: ROUND_SECONDS,
    delivered: 0,
    score: 0,
    streak: 0,
    maxStreak: 0,
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ w: 1024, h: 600 });
  const rafRef = useRef<number | null>(null);
  const phaseRef = useRef<GamePhase>('ready');
  const finishedRef = useRef<boolean>(false);
  const keysRef = useRef({ up: false, down: false });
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
    elapsed: 0,
    delivered: 0,
    score: 0,
    streak: 0,
    maxStreak: 0,
    nextId: 1,
    sleighAltFrac: 0.23,
    sleighY: 138,
    dropCooldown: 0,
    mountainScroll: 0,
    forestScroll: 0,
    sleighSparkTimer: 0,
    houses: [] as House[],
    presents: [] as Present[],
    particles: [] as Particle[],
    popups: [] as FloatingPopup[],
    stars: createStars(84),
    hudSyncAccum: 0,
    houseCountSpawned: 0,
  });

  const createHouseAt = useCallback((xPos: number): House => {
    const sim = simRef.current;
    sim.houseCountSpawned += 1;
    const isVip =
      sim.houseCountSpawned > 2 &&
      (sim.houseCountSpawned % 5 === 0 || Math.random() < 0.22);

    const width = 148 + Math.round(Math.random() * 52);
    const bodyHeight = 76 + Math.round(Math.random() * 34);
    const roofHeight = 36 + Math.round(Math.random() * 16);
    const style = HOUSE_STYLES[sim.houseCountSpawned % HOUSE_STYLES.length];
    const chimneyW = isVip ? 54 : 46;
    const chimneyH = 38 + Math.round(Math.random() * 12);
    const chimneyOffsetX = Math.round(width * (0.26 + Math.random() * 0.36));

    return {
      id: sim.nextId++,
      x: xPos,
      width,
      bodyHeight,
      roofHeight,
      wallColor: style.wall,
      roofColor: isVip ? '#0d3624' : style.roof,
      chimneyOffsetX,
      chimneyW,
      chimneyH,
      isVip,
      delivered: false,
      litFlash: 0,
      smokeTimer: Math.random() * 0.35,
    };
  }, []);

  const seedVillage = useCallback(() => {
    const sim = simRef.current;
    const { w } = sizeRef.current;
    sim.houses = [];
    sim.houseCountSpawned = 0;
    let cursorX = Math.max(360, w * 0.36);
    while (cursorX < w + 320) {
      const h = createHouseAt(cursorX);
      sim.houses.push(h);
      cursorX += h.width + 64 + Math.round(Math.random() * 44);
    }
  }, [createHouseAt]);

  const syncHudNow = useCallback(() => {
    const s = simRef.current;
    setHud({
      timeLeft: Math.max(0, s.timeLeft),
      delivered: s.delivered,
      score: s.score,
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
    keysRef.current.up = false;
    keysRef.current.down = false;
    setAltPress(null);

    sim.timeLeft = ROUND_SECONDS;
    sim.elapsed = 0;
    sim.delivered = 0;
    sim.score = 0;
    sim.streak = 0;
    sim.maxStreak = 0;
    sim.sleighAltFrac = 0.23;
    sim.dropCooldown = 0;
    sim.presents = [];
    sim.particles = [];
    sim.popups = [];
    sim.hudSyncAccum = 0;
    seedVillage();

    phaseRef.current = 'playing';
    setPhase('playing');
    syncHudNow();
  }, [seedVillage, syncHudNow]);

  const dropPresent = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const sim = simRef.current;
    if (sim.dropCooldown > 0) return;

    const { w } = sizeRef.current;
    const sleighX = Math.max(120, Math.min(260, w * 0.2));
    const progressRatio = 1 - sim.timeLeft / ROUND_SECONDS;
    const scrollSpeed = 165 + progressRatio * 42;
    const giftVx = Math.max(96, scrollSpeed * 0.56);

    sim.dropCooldown = DROP_COOLDOWN;
    playSfxRef.current('gift_drop');

    const palette = GIFT_PALETTES[sim.nextId % GIFT_PALETTES.length];
    sim.presents.push({
      id: sim.nextId++,
      x: sleighX - 10,
      y: sim.sleighY + 14,
      prevY: sim.sleighY + 14,
      vx: giftVx,
      vy: 30,
      rotation: 0,
      vRot: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 1.4),
      boxColor: palette.box,
      ribbonColor: palette.ribbon,
      trailTimer: 0,
    });

    for (let i = 0; i < 6; i++) {
      sim.particles.push({
        x: sleighX - 10,
        y: sim.sleighY + 12,
        vx: -24 + Math.random() * 52,
        vy: -22 + Math.random() * 34,
        size: 3,
        color: i % 2 === 0 ? '#f4f7fb' : '#1ee683',
        life: 0,
        maxLife: 0.32,
        gravity: 30,
        kind: 'pixel',
      });
    }
  }, []);

  // Keyboard controls: Space/Enter start or replay on ready/finished; Space drops & ↑↓/WS adjusts altitude while playing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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

      if (phaseRef.current === 'ready' || phaseRef.current === 'finished') {
        if (!e.repeat && (e.code === 'Space' || e.key === ' ' || e.key === 'Enter')) {
          if (target && target.tagName === 'BUTTON' && target.closest('[role="dialog"]')) {
            return;
          }
          e.preventDefault();
          startRound();
        }
        return;
      }

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) {
          dropPresent();
        }
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        keysRef.current.up = true;
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        keysRef.current.down = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        keysRef.current.up = false;
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        keysRef.current.down = false;
      }
    };

    const onBlur = () => {
      keysRef.current.up = false;
      keysRef.current.down = false;
      setAltPress(null);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [dropPresent, startRound]);

  // Dynamic ResizeObserver + 60fps Canvas Loop
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(360, Math.round(rect.width));
      const h = Math.max(300, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w, h };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    syncCanvasSize();
    seedVillage();

    const ro = new ResizeObserver(syncCanvasSize);
    ro.observe(stage);

    let lastNow = performance.now();

    const spawnChimneyCelebration = (x: number, y: number, isVip: boolean) => {
      const sim = simRef.current;
      const colors = isVip
        ? ['#1ee683', '#f4f7fb', '#146641', '#f4f7fb']
        : ['#d62839', '#f4f7fb', '#1ee683', '#f23f50'];
      const count = isVip ? 26 : 16;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.12 + Math.random() * 0.76);
        const speed = 80 + Math.random() * 190;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: i % 3 === 0 ? 5 : 4,
          color: colors[i % colors.length],
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          gravity: 220,
          kind: 'pixel',
        });
      }
    };

    const spawnSnowPuff = (x: number, y: number) => {
      const sim = simRef.current;
      for (let i = 0; i < 10; i++) {
        const angle = -Math.PI * (0.08 + Math.random() * 0.84);
        const speed = 35 + Math.random() * 88;
        sim.particles.push({
          x: x + (Math.random() - 0.5) * 14,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() > 0.4 ? 4 : 3,
          color: i % 2 === 0 ? '#f4f7fb' : '#909cb0',
          life: 0,
          maxLife: 0.4 + Math.random() * 0.22,
          gravity: 165,
          kind: 'pixel',
        });
      }
    };

    const drawAurora = (c: CanvasRenderingContext2D, w: number, h: number, time: number) => {
      const bandTop = Math.round(h * 0.06);
      const bandHeight = Math.round(h * 0.24);
      const colW = 10;
      for (let x = 0; x < w; x += colW) {
        const wave1 = Math.sin(x * 0.0085 + time * 0.65);
        const wave2 = Math.cos(x * 0.015 - time * 0.42);
        const intensity = Math.max(0, (wave1 + wave2) * 0.5);
        if (intensity <= 0.12) continue;

        const yOff = Math.round(Math.sin(x * 0.006 + time * 0.5) * 18);
        const colH = Math.round(bandHeight * (0.35 + intensity * 0.65));
        const y0 = bandTop + yOff;

        c.fillStyle = `rgba(20, 102, 65, ${(intensity * 0.16).toFixed(3)})`;
        c.fillRect(x, y0, colW - 2, colH);
        c.fillStyle = `rgba(30, 230, 131, ${(intensity * 0.11).toFixed(3)})`;
        c.fillRect(x, y0 + Math.round(colH * 0.22), colW - 2, Math.round(colH * 0.28));
      }
    };

    const drawMountainsAndPines = (
      c: CanvasRenderingContext2D,
      w: number,
      groundY: number,
      mountainScroll: number,
      forestScroll: number
    ) => {
      // Far dark-slate jagged mountain ridge
      const farStep = 260;
      c.fillStyle = '#0c1018';
      c.beginPath();
      c.moveTo(0, groundY);
      for (let x = -farStep; x <= w + farStep; x += farStep) {
        const sx = x - mountainScroll;
        c.lineTo(sx, groundY - 95);
        c.lineTo(sx + 115, groundY - 196);
        c.lineTo(sx + 190, groundY - 140);
        c.lineTo(sx + 260, groundY - 105);
      }
      c.lineTo(w, groundY);
      c.closePath();
      c.fill();

      // Mid slate mountain peaks with crisp white snow crests
      const midStep = 220;
      const midOffset = (mountainScroll * 1.45) % midStep;
      for (let x = -midStep; x <= w + midStep; x += midStep) {
        const sx = Math.round(x - midOffset);
        const peakX = sx + 110;
        const peakY = groundY - 156;
        c.fillStyle = '#121824';
        c.beginPath();
        c.moveTo(sx - 10, groundY);
        c.lineTo(peakX, peakY);
        c.lineTo(sx + midStep + 10, groundY);
        c.closePath();
        c.fill();

        // Crisp white snow peak accent
        c.fillStyle = 'rgba(244, 247, 251, 0.22)';
        c.beginPath();
        c.moveTo(peakX, peakY);
        c.lineTo(peakX - 24, peakY + 34);
        c.lineTo(peakX - 6, peakY + 26);
        c.lineTo(peakX + 8, peakY + 36);
        c.lineTo(peakX + 20, peakY + 28);
        c.closePath();
        c.fill();
      }

      // Dark pine forest silhouette band along horizon
      const treeStep = 64;
      const treeOffset = forestScroll % treeStep;
      for (let x = -treeStep; x <= w + treeStep; x += treeStep) {
        const tx = Math.round(x - treeOffset);
        const th = 34 + (((Math.round(x / treeStep) * 19) % 3 + 3) % 3) * 10;
        c.fillStyle = '#0b2218';
        c.fillRect(tx + 10, groundY - th, 4, 8);
        c.fillRect(tx + 6, groundY - th + 8, 12, 10);
        c.fillRect(tx + 2, groundY - th + 18, 20, 12);
        c.fillRect(tx - 2, groundY - th + 30, 28, th);
        // Subtle snow frosting tip on pine
        c.fillStyle = 'rgba(244, 247, 251, 0.32)';
        c.fillRect(tx + 10, groundY - th, 4, 3);
      }
    };

    const drawSleighAndReindeer = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      time: number
    ) => {
      c.save();
      c.translate(Math.round(x), Math.round(y));

      // Subtle snow-white atmospheric aura behind sleigh
      const glow = c.createRadialGradient(18, 0, 4, 18, 0, 62);
      glow.addColorStop(0, 'rgba(244, 247, 251, 0.14)');
      glow.addColorStop(1, 'rgba(244, 247, 251, 0)');
      c.fillStyle = glow;
      c.beginPath();
      c.arc(18, 0, 62, 0, Math.PI * 2);
      c.fill();

      // Snow-white crisp runners
      c.fillStyle = '#f4f7fb';
      c.fillRect(-34, 14, 52, 3);
      c.fillRect(16, 9, 5, 6);
      c.fillRect(19, 5, 4, 5);
      c.fillRect(-22, 8, 3, 6);
      c.fillRect(4, 8, 3, 6);

      // Crimson sleigh hull
      c.fillStyle = '#7a121e';
      c.fillRect(-32, 0, 46, 10);
      c.fillStyle = '#d62839';
      c.fillRect(-30, -2, 42, 10);
      c.fillRect(-35, -9, 10, 9);
      c.fillRect(8, -7, 6, 7);
      // Snow-white trim
      c.fillStyle = '#f4f7fb';
      c.fillRect(-30, -2, 42, 2);
      c.fillRect(-30, 7, 42, 2);

      // Overflowing gift sack (dark slate sack + crimson/emerald/white presents)
      c.fillStyle = '#1d2433';
      c.fillRect(-28, -16, 15, 14);
      c.fillStyle = '#1ee683';
      c.fillRect(-26, -21, 7, 6);
      c.fillStyle = '#f4f7fb';
      c.fillRect(-24, -21, 2, 6);
      c.fillStyle = '#f23f50';
      c.fillRect(-18, -19, 6, 5);
      c.fillStyle = '#f4f7fb';
      c.fillRect(-16, -19, 2, 5);

      // Santa Claus pixel sprite (strictly crimson & snow-white)
      c.fillStyle = '#d62839';
      c.fillRect(-10, -13, 12, 11);
      c.fillStyle = '#f4f7fb';
      c.fillRect(-5, -13, 2, 11);
      c.fillStyle = '#f4f7fb';
      c.fillRect(-8, -21, 9, 8); // face/beard framing
      c.fillStyle = '#07090d';
      c.fillRect(-2, -19, 2, 2); // eye
      c.fillStyle = '#f4f7fb';
      c.fillRect(-9, -15, 11, 5); // beard
      c.fillStyle = '#d62839';
      c.fillRect(-9, -25, 10, 4); // Santa hat
      c.fillStyle = '#f4f7fb';
      c.fillRect(-10, -22, 12, 2); // hat brim
      c.fillRect(-12, -24, 3, 3); // pom-pom

      // Crisp snow-white reins
      c.strokeStyle = 'rgba(244, 247, 251, 0.78)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(10, -4);
      c.quadraticCurveTo(28, 5, 44, -6);
      c.stroke();

      // Prancing Red-Nosed Reindeer (Noir Slate + Snow Antlers + Crimson Nose!)
      const legSwing = Math.round(Math.sin(time * 13) * 3);
      const rx = 50;
      const ry = -2;

      // Legs
      c.fillStyle = '#1c2230';
      c.fillRect(rx - 10 + legSwing, ry + 6, 3, 10);
      c.fillRect(rx - 4 - legSwing, ry + 6, 3, 9);
      c.fillRect(rx + 4 - legSwing, ry + 6, 3, 10);
      c.fillRect(rx + 9 + legSwing, ry + 6, 3, 9);
      // White hooves
      c.fillStyle = '#f4f7fb';
      c.fillRect(rx - 10 + legSwing, ry + 14, 3, 2);
      c.fillRect(rx + 4 - legSwing, ry + 14, 3, 2);

      // Sleek charcoal reindeer body & head
      c.fillStyle = '#2b3446';
      c.fillRect(rx - 11, ry - 4, 23, 10);
      c.fillRect(rx + 8, ry - 13, 6, 10);
      c.fillRect(rx + 9, ry - 16, 12, 7);
      // Mist belly & snow tail
      c.fillStyle = '#909cb0';
      c.fillRect(rx - 7, ry + 2, 14, 3);
      c.fillStyle = '#f4f7fb';
      c.fillRect(rx - 14, ry - 4, 3, 3);

      // Crimson collar + Emerald bell
      c.fillStyle = '#d62839';
      c.fillRect(rx + 7, ry - 6, 8, 3);
      c.fillStyle = '#1ee683';
      c.fillRect(rx + 11, ry - 4, 3, 3);

      // Crisp Snow-White Pixel Antlers
      c.fillStyle = '#f4f7fb';
      c.fillRect(rx + 10, ry - 22, 2, 6);
      c.fillRect(rx + 8, ry - 24, 2, 3);
      c.fillRect(rx + 13, ry - 23, 2, 4);

      // Eye
      c.fillStyle = '#07090d';
      c.fillRect(rx + 15, ry - 14, 2, 2);

      // Glowing Rudolph Crimson Nose
      const nosePulse = 0.8 + Math.sin(time * 10) * 0.2;
      const noseGlow = c.createRadialGradient(rx + 22, ry - 12, 1, rx + 22, ry - 12, 14);
      noseGlow.addColorStop(0, `rgba(242, 63, 80, ${(0.95 * nosePulse).toFixed(3)})`);
      noseGlow.addColorStop(1, 'rgba(214, 40, 57, 0)');
      c.fillStyle = noseGlow;
      c.beginPath();
      c.arc(rx + 22, ry - 12, 14, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#f23f50';
      c.fillRect(rx + 20, ry - 14, 4, 4);
      c.fillStyle = '#f4f7fb';
      c.fillRect(rx + 21, ry - 13, 1, 1);

      c.restore();
    };

    const drawHouse = (
      c: CanvasRenderingContext2D,
      h: House,
      groundY: number,
      time: number
    ) => {
      const x = Math.round(h.x);
      const roofY = Math.round(groundY - h.bodyHeight);
      const chimneyX = Math.round(h.x + h.chimneyOffsetX);
      const chimneyTopY = Math.round(roofY - h.chimneyH);

      // Emerald beacon halo above VIP chimneys
      if (h.isVip) {
        const pulse = 0.65 + Math.sin(time * 6) * 0.25;
        const vipGlow = c.createRadialGradient(
          chimneyX + h.chimneyW / 2,
          chimneyTopY,
          4,
          chimneyX + h.chimneyW / 2,
          chimneyTopY,
          44
        );
        vipGlow.addColorStop(0, `rgba(30, 230, 131, ${(0.48 * pulse).toFixed(3)})`);
        vipGlow.addColorStop(1, 'rgba(20, 102, 65, 0)');
        c.fillStyle = vipGlow;
        c.beginPath();
        c.arc(chimneyX + h.chimneyW / 2, chimneyTopY, 44, 0, Math.PI * 2);
        c.fill();
      }

      // Chimney shaft: Standard Crimson-Brick vs Rare Emerald-Lit VIP
      c.fillStyle = h.isVip ? '#146641' : '#d62839';
      c.fillRect(chimneyX, chimneyTopY, h.chimneyW, h.chimneyH + 16);

      // Pixel shadow side on shaft
      c.fillStyle = h.isVip ? '#0a3824' : '#7a121e';
      c.fillRect(chimneyX + h.chimneyW - 8, chimneyTopY, 8, h.chimneyH + 16);

      // Brick mortar lines
      c.fillStyle = h.isVip ? '#1ee683' : '#07090d';
      for (let by = chimneyTopY + 8; by < chimneyTopY + h.chimneyH + 10; by += 8) {
        c.fillRect(chimneyX, by, h.chimneyW, 1);
      }

      // Chimney lip rim
      c.fillStyle = h.isVip ? '#1ee683' : '#f23f50';
      c.fillRect(chimneyX - 4, chimneyTopY - 4, h.chimneyW + 8, 8);
      c.fillStyle = '#07090d';
      c.fillRect(chimneyX + 2, chimneyTopY - 2, h.chimneyW - 4, 4);

      // Snow-white pixel frosting on rim corners
      c.fillStyle = '#f4f7fb';
      c.fillRect(chimneyX - 4, chimneyTopY - 6, 10, 3);
      c.fillRect(chimneyX + h.chimneyW - 6, chimneyTopY - 6, 10, 3);

      // VIP / Delivered indicator above chimney
      if (h.isVip && !h.delivered) {
        c.font = 'bold 11px "Silkscreen", monospace';
        c.textAlign = 'center';
        c.fillStyle = '#1ee683';
        c.fillText('VIP +50', chimneyX + h.chimneyW / 2, chimneyTopY - 14);
        c.textAlign = 'left';
      } else if (h.delivered) {
        c.font = 'bold 12px "Silkscreen", monospace';
        c.textAlign = 'center';
        c.fillStyle = '#1ee683';
        c.fillText('✓', chimneyX + h.chimneyW / 2, chimneyTopY - 12);
        c.textAlign = 'left';
      }

      // Cottage dark-slate body
      c.fillStyle = h.wallColor;
      c.fillRect(x, roofY, h.width, h.bodyHeight);

      // Crisp pixel outline
      c.strokeStyle = 'rgba(244, 247, 251, 0.14)';
      c.lineWidth = 1;
      c.strokeRect(x + 0.5, roofY + 0.5, h.width - 1, h.bodyHeight - 1);

      // Sloped gable roof
      c.fillStyle = h.roofColor;
      c.beginPath();
      c.moveTo(x - 10, roofY + 4);
      c.lineTo(x + h.width / 2, roofY - h.roofHeight);
      c.lineTo(x + h.width + 10, roofY + 4);
      c.closePath();
      c.fill();

      // Thick crisp Snow-White pixel snow cap along roof
      c.strokeStyle = '#f4f7fb';
      c.lineWidth = 6;
      c.lineCap = 'square';
      c.beginPath();
      c.moveTo(x - 8, roofY + 2);
      c.lineTo(x + h.width / 2, roofY - h.roofHeight + 2);
      c.lineTo(x + h.width + 8, roofY + 2);
      c.stroke();

      // Windows (light up snow-white or emerald when delivered!)
      const winCount = h.width > 168 ? 3 : 2;
      const winW = 22;
      const winH = 24;
      const spacing = (h.width - winCount * winW) / (winCount + 1);

      for (let i = 0; i < winCount; i++) {
        const wx = Math.round(x + spacing * (i + 1) + winW * i);
        const wy = Math.round(roofY + 20);

        if (h.delivered) {
          const wGlow = c.createRadialGradient(
            wx + winW / 2,
            wy + winH / 2,
            2,
            wx + winW / 2,
            wy + winH / 2,
            28 + h.litFlash * 16
          );
          wGlow.addColorStop(
            0,
            h.isVip ? 'rgba(30, 230, 131, 0.55)' : 'rgba(244, 247, 251, 0.45)'
          );
          wGlow.addColorStop(1, 'rgba(7, 9, 13, 0)');
          c.fillStyle = wGlow;
          c.beginPath();
          c.arc(wx + winW / 2, wy + winH / 2, 28 + h.litFlash * 16, 0, Math.PI * 2);
          c.fill();
        }

        c.fillStyle = '#07090d';
        c.fillRect(wx - 2, wy - 2, winW + 4, winH + 4);
        c.fillStyle = h.delivered ? (h.isVip ? '#1ee683' : '#f4f7fb') : '#1c2434';
        c.fillRect(wx, wy, winW, winH);
        // Cross panes
        c.fillStyle = '#07090d';
        c.fillRect(wx + winW / 2 - 1, wy, 2, winH);
        c.fillRect(wx, wy + winH / 2 - 1, winW, 2);
      }

      // Crisp dark door with snow-white / emerald handle
      const doorX = Math.round(x + h.width / 2 - 9);
      const doorY = groundY - 28;
      c.fillStyle = '#07090d';
      c.fillRect(doorX, doorY, 18, 28);
      c.fillStyle = h.delivered ? (h.isVip ? '#1ee683' : '#f4f7fb') : '#909cb0';
      c.fillRect(doorX + 13, doorY + 14, 3, 3);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const sim = simRef.current;
      const { w, h } = sizeRef.current;
      const groundY = h - GROUND_MARGIN;
      const sleighX = Math.max(120, Math.min(260, w * 0.2));
      const gravity = Math.max(540, h * 1.15);

      sim.elapsed += dt;
      const progressRatio = 1 - sim.timeLeft / ROUND_SECONDS;
      const scrollSpeed = phaseRef.current === 'playing' ? 165 + progressRatio * 42 : 48;

      sim.mountainScroll = (sim.mountainScroll + scrollSpeed * 0.2 * dt) % 260;
      sim.forestScroll = (sim.forestScroll + scrollSpeed * 0.45 * dt) % 64;

      // Altitude control (Up/Down or W/S) + gentle sky bob
      if (phaseRef.current === 'playing') {
        if (keysRef.current.up) {
          sim.sleighAltFrac = Math.max(0.13, sim.sleighAltFrac - 0.36 * dt);
        }
        if (keysRef.current.down) {
          sim.sleighAltFrac = Math.min(0.42, sim.sleighAltFrac + 0.36 * dt);
        }
      }
      const clampedBaseY = Math.min(groundY - 220, Math.max(66, h * sim.sleighAltFrac));
      sim.sleighY = clampedBaseY + Math.sin(sim.elapsed * 3.1) * 7;

      // Sleigh crisp stardust trail
      sim.sleighSparkTimer -= dt;
      if (sim.sleighSparkTimer <= 0) {
        sim.sleighSparkTimer = 0.075;
        sim.particles.push({
          x: sleighX - 32,
          y: sim.sleighY + 12 + (Math.random() - 0.5) * 6,
          vx: -scrollSpeed * 0.55,
          vy: (Math.random() - 0.5) * 14,
          size: Math.random() > 0.5 ? 3 : 2,
          color: Math.random() > 0.35 ? '#f4f7fb' : '#1ee683',
          life: 0,
          maxLife: 0.46,
          gravity: 6,
          kind: 'pixel',
        });
      }

      // Move houses & puff crisp white pixel smoke from chimneys
      for (let i = sim.houses.length - 1; i >= 0; i--) {
        const house = sim.houses[i];
        house.x -= scrollSpeed * dt;
        if (house.litFlash > 0) {
          house.litFlash = Math.max(0, house.litFlash - dt * 1.8);
        }

        const roofY = groundY - house.bodyHeight;
        house.smokeTimer -= dt;
        if (house.smokeTimer <= 0) {
          house.smokeTimer = house.isVip ? 0.26 : 0.4;
          sim.particles.push({
            x: house.x + house.chimneyOffsetX + house.chimneyW / 2 + (Math.random() - 0.5) * 8,
            y: roofY - house.chimneyH - 6,
            vx: -scrollSpeed * 0.34 - Math.random() * 14,
            vy: -26 - Math.random() * 16,
            size: house.isVip ? 7 : 8,
            color: house.isVip ? '#1ee683' : '#f4f7fb',
            life: 0,
            maxLife: 1.05,
            gravity: -6,
            kind: 'smoke',
          });
        }

        if (house.x + house.width < -80) {
          sim.houses.splice(i, 1);
        }
      }

      // Spawn oncoming houses off right edge
      let rightmostEdge = 0;
      for (const house of sim.houses) {
        if (house.x + house.width > rightmostEdge) {
          rightmostEdge = house.x + house.width;
        }
      }
      while (rightmostEdge < w + 280) {
        const gap = 60 + Math.round(Math.random() * 48);
        const nextHouse = createHouseAt(rightmostEdge + gap);
        sim.houses.push(nextHouse);
        rightmostEdge = nextHouse.x + nextHouse.width;
      }

      // Active gameplay updates
      if (phaseRef.current === 'playing') {
        sim.dropCooldown = Math.max(0, sim.dropCooldown - dt);
        sim.timeLeft -= dt;

        if (sim.timeLeft <= 0) {
          sim.timeLeft = 0;
          keysRef.current.up = false;
          keysRef.current.down = false;
          setAltPress(null);
          phaseRef.current = 'finished';
          setPhase('finished');
          syncHudNow();
          if (!finishedRef.current) {
            finishedRef.current = true;
            onFinishRef.current(sim.delivered, sim.score, sim.delivered >= UNLOCK_DELIVERED);
          }
        } else {
          for (let i = sim.presents.length - 1; i >= 0; i--) {
            const p = sim.presents[i];
            p.prevY = p.y;
            p.vy += gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rotation += p.vRot * dt;

            p.trailTimer -= dt;
            if (p.trailTimer <= 0) {
              p.trailTimer = 0.045;
              sim.particles.push({
                x: p.x,
                y: p.y,
                vx: -20,
                vy: -8,
                size: 2,
                color: '#f4f7fb',
                life: 0,
                maxLife: 0.24,
                gravity: 0,
                kind: 'pixel',
              });
            }

            let resolved = false;

            // Generous chimney rim landing detection
            for (const house of sim.houses) {
              const roofY = groundY - house.bodyHeight;
              const cLeft = house.x + house.chimneyOffsetX - 6;
              const cRight = house.x + house.chimneyOffsetX + house.chimneyW + 6;
              const cTop = roofY - house.chimneyH;

              if (
                p.x >= cLeft &&
                p.x <= cRight &&
                p.vy > 0 &&
                p.prevY <= cTop + 14 &&
                p.y >= cTop - 4
              ) {
                resolved = true;
                playSfxRef.current('gift_score');

                sim.delivered += 1;
                sim.streak += 1;
                if (sim.streak > sim.maxStreak) {
                  sim.maxStreak = sim.streak;
                }

                const basePts = house.isVip ? 50 : 20;
                const streakBonus = sim.streak >= 3 ? 5 : 0;
                const gained = basePts + streakBonus;
                sim.score += gained;

                house.delivered = true;
                house.litFlash = 1;

                const cx = house.x + house.chimneyOffsetX + house.chimneyW / 2;
                spawnChimneyCelebration(cx, cTop - 2, house.isVip);

                sim.popups.push({
                  x: cx,
                  y: cTop - 16,
                  text: `+${gained}`,
                  subtext: house.isVip
                    ? 'VIP CHIMNEY'
                    : sim.streak >= 3
                      ? `STREAK x${sim.streak}`
                      : undefined,
                  color: house.isVip ? '#1ee683' : '#f4f7fb',
                  life: 0,
                  maxLife: 0.85,
                });

                syncHudNow();
                break;
              }
            }

            if (!resolved) {
              // Roof / ground snow thud
              for (const house of sim.houses) {
                const roofY = groundY - house.bodyHeight;
                if (p.x >= house.x - 6 && p.x <= house.x + house.width + 6) {
                  const midX = house.x + house.width / 2;
                  const distFrac = Math.min(1, Math.abs(p.x - midX) / (house.width / 2 + 8));
                  const surfaceY = roofY - house.roofHeight * (1 - distFrac);
                  if (p.y >= surfaceY) {
                    resolved = true;
                    sim.streak = 0;
                    playSfxRef.current('snowball_hit');
                    spawnSnowPuff(p.x, surfaceY);
                    syncHudNow();
                    break;
                  }
                }
              }
            }

            if (!resolved && p.y >= groundY - 4) {
              resolved = true;
              sim.streak = 0;
              playSfxRef.current('snowball_hit');
              spawnSnowPuff(p.x, groundY - 4);
              syncHudNow();
            }

            if (resolved || p.x > w + 60) {
              sim.presents.splice(i, 1);
            }
          }

          sim.hudSyncAccum += dt;
          if (sim.hudSyncAccum >= 0.08) {
            sim.hudSyncAccum = 0;
            syncHudNow();
          }
        }
      }

      // Decay particles & popups
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const pt = sim.particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          sim.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
      }

      for (let i = sim.popups.length - 1; i >= 0; i--) {
        const pop = sim.popups[i];
        pop.life += dt;
        if (pop.life >= pop.maxLife) {
          sim.popups.splice(i, 1);
          continue;
        }
        pop.y -= 34 * dt;
      }

      // Predict whether a present dropped right now lands inside an undelivered chimney rim
      let lockedHouse: House | null = null;
      let lockedHitTime = 0;
      if (phaseRef.current === 'playing') {
        const dropX = sleighX - 10;
        const dropY = sim.sleighY + 14;
        const dropVx = Math.max(96, scrollSpeed * 0.56);
        const dropVy0 = 30;
        let bestCenterDist = Number.POSITIVE_INFINITY;

        for (const house of sim.houses) {
          if (house.delivered) continue;
          const currentCLeft = house.x + house.chimneyOffsetX;
          const currentCRight = currentCLeft + house.chimneyW;
          if (currentCRight < 0 || currentCLeft > w + 24) continue;

          const roofY = groundY - house.bodyHeight;
          const cTop = roofY - house.chimneyH;
          const dy = cTop - dropY;
          if (dy <= 0) continue;

          const disc = dropVy0 * dropVy0 + 2 * gravity * dy;
          const tHit = (-dropVy0 + Math.sqrt(disc)) / gravity;
          if (tHit <= 0) continue;

          const impactX = dropX + dropVx * tHit;
          const futureHouseX = house.x - scrollSpeed * tHit;
          const futureCLeft = futureHouseX + house.chimneyOffsetX - 6;
          const futureCRight = futureHouseX + house.chimneyOffsetX + house.chimneyW + 6;

          if (impactX >= futureCLeft && impactX <= futureCRight) {
            const centerDist = Math.abs(impactX - (futureCLeft + futureCRight) * 0.5);
            if (centerDist < bestCenterDist) {
              bestCenterDist = centerDist;
              lockedHouse = house;
              lockedHitTime = tHit;
            }
          }
        }
      }

      // ==================== RENDER FULLSCREEN TELESCOPE NIGHT SKY ====================
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Pure Noir Midnight Sky
      ctx.fillStyle = '#07090d';
      ctx.fillRect(0, 0, w, h);

      // Subtle Emerald Pixel Aurora Ribbons
      drawAurora(ctx, w, h, sim.elapsed);

      // Twinkling crisp pixel stars
      for (const s of sim.stars) {
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(sim.elapsed * s.speed + s.phase));
        ctx.fillStyle = `rgba(244, 247, 251, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(s.nx * w), Math.round(s.ny * h), s.size, s.size);
      }

      // Scrolling Dark-Slate Mountains & Pine Horizon
      drawMountainsAndPines(ctx, w, groundY, sim.mountainScroll, sim.forestScroll);

      // Chimney smoke puffs behind/around houses
      for (const pt of sim.particles) {
        if (pt.kind !== 'smoke') continue;
        const frac = pt.life / pt.maxLife;
        const alpha = Math.max(0, (1 - frac) * 0.45);
        const sz = Math.round(pt.size * (0.8 + frac * 1.1));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - sz / 2), Math.round(pt.y - sz / 2), sz, sz);
        ctx.restore();
      }

      // Village Houses & Chimneys
      for (const house of sim.houses) {
        drawHouse(ctx, house, groundY, sim.elapsed);
      }

      // Crisp stepped emerald/white pixel lock-on bracket around predicted chimney rim
      if (lockedHouse) {
        const roofY = Math.round(groundY - lockedHouse.bodyHeight);
        const cx = Math.round(lockedHouse.x + lockedHouse.chimneyOffsetX);
        const cy = Math.round(roofY - lockedHouse.chimneyH);
        const cw = lockedHouse.chimneyW;
        const stepPulse = Math.floor(sim.elapsed * 9) % 2 === 0 ? 0 : 2;
        const padX = 9 + stepPulse;
        const padTop = 9 + stepPulse;
        const padBot = 10 + Math.round(stepPulse * 0.5);

        const left = cx - padX;
        const right = cx + cw + padX;
        const top = cy - padTop;
        const bottom = cy + padBot;
        const arm = 10;

        ctx.save();
        // 1px midnight black outline under emerald corner brackets for crisp contrast
        ctx.fillStyle = '#07090d';
        ctx.fillRect(left - 1, top - 1, arm + 2, 4);
        ctx.fillRect(left - 1, top - 1, 4, arm + 2);
        ctx.fillRect(right - arm - 1, top - 1, arm + 2, 4);
        ctx.fillRect(right - 3, top - 1, 4, arm + 2);
        ctx.fillRect(left - 1, bottom - 3, arm + 2, 4);
        ctx.fillRect(left - 1, bottom - arm - 1, 4, arm + 2);
        ctx.fillRect(right - arm - 1, bottom - 3, arm + 2, 4);
        ctx.fillRect(right - 3, bottom - arm - 1, 4, arm + 2);

        // Stepped emerald corner brackets
        ctx.fillStyle = '#1ee683';
        ctx.fillRect(left, top, arm, 2);
        ctx.fillRect(left, top, 2, arm);
        ctx.fillRect(right - arm, top, arm, 2);
        ctx.fillRect(right - 2, top, 2, arm);
        ctx.fillRect(left, bottom - 2, arm, 2);
        ctx.fillRect(left, bottom - arm, 2, arm);
        ctx.fillRect(right - arm, bottom - 2, arm, 2);
        ctx.fillRect(right - 2, bottom - arm, 2, arm);

        // Crisp Snow-White inner corner pips
        ctx.fillStyle = '#f4f7fb';
        ctx.fillRect(left + 2, top + 2, 2, 2);
        ctx.fillRect(right - 4, top + 2, 2, 2);
        ctx.fillRect(left + 2, bottom - 4, 2, 2);
        ctx.fillRect(right - 4, bottom - 4, 2, 2);

        // Subtle emerald lock-on rim bar across chimney mouth
        ctx.fillStyle = 'rgba(30, 230, 131, 0.58)';
        ctx.fillRect(cx - 2, cy - 2, cw + 4, 2);

        // Crisp pixel [ LOCK ] tag cleanly positioned above rim (and above VIP +50 when VIP)
        const labelY = lockedHouse.isVip ? cy - 28 : top - 6;
        ctx.font = 'bold 10px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#07090d';
        ctx.fillText('[ LOCK ]', Math.round(cx + cw / 2) + 1, labelY + 1);
        ctx.fillStyle = stepPulse === 0 ? '#1ee683' : '#f4f7fb';
        ctx.fillText('[ LOCK ]', Math.round(cx + cw / 2), labelY);
        ctx.textAlign = 'left';
        ctx.restore();
      }

      // Crisp Snowy Ground Floor
      ctx.fillStyle = '#151a24';
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.fillStyle = '#f4f7fb';
      ctx.fillRect(0, groundY, w, 5);
      ctx.fillStyle = '#909cb0';
      ctx.fillRect(0, groundY + 5, w, 2);

      // Ballistic arc preview dots under sleigh while playing (turns emerald #1ee683 on lock-on)
      if (phaseRef.current === 'playing') {
        const previewVx = Math.max(96, scrollSpeed * 0.56);
        const dotCount = lockedHouse ? 6 : 5;
        const maxT = lockedHouse ? Math.min(lockedHitTime * 0.88, 0.72) : 0.55;
        for (let step = 1; step <= dotCount; step++) {
          const t = (step / dotCount) * maxT;
          const px = sleighX - 10 + previewVx * t;
          const py = sim.sleighY + 14 + 30 * t + 0.5 * gravity * t * t;
          if (py < groundY - 12) {
            if (lockedHouse) {
              const alpha = Math.max(0.48, 0.94 - step * 0.07);
              ctx.fillStyle = `rgba(30, 230, 131, ${alpha.toFixed(2)})`;
              ctx.fillRect(Math.round(px - 2), Math.round(py - 2), 4, 4);
              ctx.fillStyle = 'rgba(244, 247, 251, 0.88)';
              ctx.fillRect(Math.round(px - 1), Math.round(py - 1), 2, 2);
            } else {
              ctx.fillStyle = `rgba(244, 247, 251, ${(0.36 - step * 0.05).toFixed(2)})`;
              ctx.fillRect(Math.round(px - 1), Math.round(py - 1), 3, 3);
            }
          }
        }
      }

      // Falling Wrapped Pixel Presents
      for (const p of sim.presents) {
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.rotate(p.rotation);
        // Dark crisp border
        ctx.fillStyle = '#07090d';
        ctx.fillRect(-9, -9, 18, 18);
        // Gift box
        ctx.fillStyle = p.boxColor;
        ctx.fillRect(-7, -7, 14, 14);
        // Cross ribbon
        ctx.fillStyle = p.ribbonColor;
        ctx.fillRect(-2, -7, 4, 14);
        ctx.fillRect(-7, -2, 14, 4);
        // Pixel bow
        ctx.fillRect(-4, -10, 3, 3);
        ctx.fillRect(1, -10, 3, 3);
        ctx.restore();
      }

      // Santa's Crimson & White Pixel Sleigh + Red-Nosed Reindeer
      drawSleighAndReindeer(ctx, sleighX, sim.sleighY, sim.elapsed);

      // Pixel bursts & stardust
      for (const pt of sim.particles) {
        if (pt.kind !== 'pixel') continue;
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - pt.size / 2), Math.round(pt.y - pt.size / 2), pt.size, pt.size);
        ctx.restore();
      }

      // Floating Score Popups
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

      // Subtle Balcony Telescope Reticle Markings along edges
      const m = 18;
      const bracketLen = 18;
      ctx.fillStyle = lockedHouse ? 'rgba(30, 230, 131, 0.55)' : 'rgba(244, 247, 251, 0.28)';
      // Four crisp optical corner brackets
      ctx.fillRect(m, m, bracketLen, 2);
      ctx.fillRect(m, m, 2, bracketLen);
      ctx.fillRect(w - m - bracketLen, m, bracketLen, 2);
      ctx.fillRect(w - m - 2, m, 2, bracketLen);
      ctx.fillRect(m, h - m - 2, bracketLen, 2);
      ctx.fillRect(m, h - m - bracketLen, 2, bracketLen);
      ctx.fillRect(w - m - bracketLen, h - m - 2, bracketLen, 2);
      ctx.fillRect(w - m - 2, h - m - bracketLen, 2, bracketLen);

      // Subtle telescope altitude tick scale on left edge
      ctx.fillStyle = 'rgba(244, 247, 251, 0.18)';
      for (let ty = Math.round(h * 0.14); ty <= Math.round(h * 0.44); ty += 16) {
        ctx.fillRect(m + 2, ty, 6, 1);
      }
      ctx.fillStyle = lockedHouse ? '#1ee683' : '#f4f7fb';
      ctx.fillRect(m + 2, Math.round(sim.sleighY), 12, 2);

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [createHouseAt, seedVillage, syncHudNow]);

  const displayBest = Math.max(highScore, hud.score);
  const isNewRecord = hud.score > prevBest && hud.score > 0;
  const rank = getPilotRank(hud.delivered, hud.score);
  const unlockedNow = hud.delivered >= UNLOCK_DELIVERED;

  const flightHud = (
    <div className="ch-hud">
      <div className="ch-hud-item">
        <span className="ch-hud-label">TIME</span>
        <span
          className="ch-hud-val ch-hud-time"
          style={{
            color: phase === 'playing' && hud.timeLeft <= 8 ? '#f23f50' : '#f4f7fb',
          }}
        >
          {hud.timeLeft.toFixed(1)}s
        </span>
      </div>

      <span className="ch-hud-div" aria-hidden="true" />

      <div className="ch-hud-item">
        <span className="ch-hud-label">DELIVERED</span>
        <span className="ch-hud-val" style={{ color: unlockedNow ? '#1ee683' : '#f4f7fb' }}>
          {hud.delivered}/{UNLOCK_DELIVERED}
        </span>
      </div>

      <span className="ch-hud-div" aria-hidden="true" />

      <div className="ch-hud-item">
        <span className="ch-hud-label">SCORE</span>
        <span className="ch-hud-val" style={{ color: '#f4f7fb' }}>
          {hud.score}
        </span>
      </div>

      <span className="ch-hud-div ch-hud-secondary" aria-hidden="true" />

      <div className="ch-hud-item ch-hud-secondary">
        <span className="ch-hud-label">STREAK</span>
        <span className="ch-hud-val" style={{ color: hud.streak >= 3 ? '#1ee683' : '#909cb0' }}>
          x{hud.streak}
        </span>
      </div>

      <span className="ch-hud-div ch-hud-secondary" aria-hidden="true" />

      <div className="ch-hud-item ch-hud-secondary">
        <span className="ch-hud-label">BEST</span>
        <span className="ch-hud-val" style={{ color: displayBest > 0 ? '#1ee683' : '#f4f7fb' }}>
          {displayBest}
        </span>
      </div>
    </div>
  );

  return (
    <FullscreenShell
      title="望远镜 · 烟囱空投"
      subtitle="45 秒高空派送 · 送达 5 个烟囱解锁驯鹿铃铛挂饰"
      accent="white"
      onClose={onClose}
      rightSlot={flightHud}
    >
      <style>{`
        .ch-hud {
          display: flex;
          align-items: center;
          gap: 16px;
          font-family: var(--font-pixel);
        }
        .ch-hud-item {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }
        .ch-hud-label {
          font-size: 10px;
          color: var(--c-mist);
        }
        .ch-hud-val {
          font-size: 14px;
        }
        .ch-hud-time {
          min-width: 48px;
        }
        .ch-hud-div {
          width: 1px;
          height: 16px;
          background: var(--c-line);
          flex-shrink: 0;
        }
        .ch-overlay {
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
        .ch-record-banner {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border: 1px solid #1ee683;
          background: rgba(20, 102, 65, 0.28);
          color: #1ee683;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.16em;
        }
        .ch-touch-alt {
          display: none;
          position: absolute;
          right: 16px;
          bottom: 26px;
          z-index: 4;
          flex-direction: column;
          gap: 8px;
        }
        .ch-touch-alt-btn {
          min-width: 78px;
          padding: 10px 12px;
          border: 2px solid rgba(244, 247, 251, 0.56);
          background: rgba(7, 9, 13, 0.78);
          color: #f4f7fb;
          font-family: var(--font-pixel), var(--font-serif);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.08em;
          line-height: 1;
          cursor: pointer;
          user-select: none;
          -webkit-user-select: none;
          touch-action: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }
        .ch-touch-alt-btn.active {
          border-color: #1ee683;
          background: rgba(20, 102, 65, 0.56);
          color: #1ee683;
        }
        .ch-touch-hint {
          display: none;
        }
        .ch-brief-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          width: min(840px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .ch-brief-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 20px 14px;
          border-right: 1px solid var(--c-line);
        }
        .ch-brief-cell:last-child {
          border-right: none;
        }
        .ch-stats-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          width: min(760px, 90vw);
          border-top: 1px solid var(--c-line);
          border-bottom: 1px solid var(--c-line);
        }
        .ch-stat-cell {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 18px 12px;
          border-right: 1px solid var(--c-line);
        }
        .ch-stat-cell:last-child {
          border-right: none;
        }
        @media (max-width: 780px), (pointer: coarse) {
          .ch-touch-alt {
            display: flex;
          }
          .ch-desktop-legend {
            display: none !important;
          }
          .ch-touch-hint {
            display: inline-flex;
          }
        }
        @media (max-width: 780px) {
          .ch-hud {
            gap: 10px;
          }
          .ch-hud-secondary {
            display: none !important;
          }
          .ch-overlay {
            gap: 18px;
            padding: 18px 16px;
          }
          .ch-brief-row {
            grid-template-columns: 1fr;
          }
          .ch-brief-cell {
            border-right: none;
            border-bottom: 1px solid var(--c-line);
            padding: 12px 10px;
            gap: 6px;
          }
          .ch-brief-cell:last-child {
            border-bottom: none;
          }
          .ch-stats-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .ch-stat-cell {
            border-bottom: 1px solid var(--c-line);
            padding: 14px 10px;
          }
          .ch-stat-cell:nth-child(2n) {
            border-right: none;
          }
          .ch-stat-cell:nth-last-child(-n+2) {
            border-bottom: none;
          }
        }
        @media (max-width: 560px) {
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-topbar {
            padding: 0 10px;
            gap: 8px;
            overflow: hidden;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-topbar > div:first-child {
            gap: 8px !important;
            overflow: hidden;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-back-btn {
            gap: 4px;
            font-size: 11px;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-back-btn > span:first-child {
            font-size: 10px !important;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-title-block {
            gap: 5px;
            min-width: 0;
            overflow: hidden;
          }
          .fs-stage[aria-label="望远镜 · 烟囱空投"] .fs-title {
            font-size: 11.5px;
            letter-spacing: 0.04em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .ch-hud {
            gap: 6px;
          }
          .ch-hud-item {
            flex-direction: column;
            align-items: flex-end;
            gap: 1px;
            line-height: 1.05;
          }
          .ch-hud-label {
            font-size: 7.5px;
          }
          .ch-hud-val {
            font-size: 11.5px;
          }
          .ch-hud-time {
            min-width: 36px;
            text-align: right;
          }
          .ch-hud-div {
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
          onPointerDown={(e) => {
            if (phaseRef.current !== 'playing') return;
            e.preventDefault();
            dropPresent();
          }}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            cursor: phase === 'playing' ? 'crosshair' : 'default',
            touchAction: 'none',
          }}
        />

        {/* Subtle Dark Telescope Vignette Corners */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(ellipse 78% 76% at 50% 50%, transparent 56%, rgba(7, 9, 13, 0.72) 100%)',
          }}
        />

        {/* Minimal Unobtrusive Controls Legend During Flight (Desktop) */}
        {phase === 'playing' && (
          <div
            className="ch-desktop-legend"
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 28,
              bottom: 30,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              fontFamily: 'var(--font-pixel)',
              fontSize: 11,
              letterSpacing: '0.1em',
              color: 'rgba(244, 247, 251, 0.66)',
              textShadow: '0 2px 0 #07090d',
            }}
          >
            <span>CLICK / SPACE 空投礼物</span>
            <span style={{ opacity: 0.35 }}>|</span>
            <span>↑↓ / W S 调节飞行高度</span>
          </div>
        )}

        {/* Compact Mobile Touch Hint (Tap anywhere on canvas to drop) */}
        {phase === 'playing' && (
          <div
            className="ch-touch-hint"
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 22,
              bottom: 32,
              pointerEvents: 'none',
              fontFamily: 'var(--font-pixel)',
              fontSize: 10,
              letterSpacing: '0.08em',
              color: 'rgba(244, 247, 251, 0.7)',
              textShadow: '0 2px 0 #07090d',
            }}
          >
            点击画面空投 · 瞄准 [ LOCK ]
          </div>
        )}

        {/* Compact Frameless Right-Edge Pixel Altitude Controls for Touch / Narrow Screens */}
        {phase === 'playing' && (
          <div
            className="ch-touch-alt"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={`ch-touch-alt-btn${altPress === 'up' ? ' active' : ''}`}
              aria-label="升高雪橇"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                keysRef.current.up = true;
                keysRef.current.down = false;
                setAltPress('up');
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                keysRef.current.up = false;
                setAltPress((prev) => (prev === 'up' ? null : prev));
              }}
              onPointerCancel={(e) => {
                e.stopPropagation();
                keysRef.current.up = false;
                setAltPress((prev) => (prev === 'up' ? null : prev));
              }}
              onLostPointerCapture={() => {
                keysRef.current.up = false;
                setAltPress((prev) => (prev === 'up' ? null : prev));
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <span>▲</span>
              <span>升高</span>
            </button>
            <button
              type="button"
              className={`ch-touch-alt-btn${altPress === 'down' ? ' active' : ''}`}
              aria-label="降低雪橇"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                e.currentTarget.setPointerCapture(e.pointerId);
                keysRef.current.down = true;
                keysRef.current.up = false;
                setAltPress('down');
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                keysRef.current.down = false;
                setAltPress((prev) => (prev === 'down' ? null : prev));
              }}
              onPointerCancel={(e) => {
                e.stopPropagation();
                keysRef.current.down = false;
                setAltPress((prev) => (prev === 'down' ? null : prev));
              }}
              onLostPointerCapture={() => {
                keysRef.current.down = false;
                setAltPress((prev) => (prev === 'down' ? null : prev));
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <span>▼</span>
              <span>降低</span>
            </button>
          </div>
        )}

        {/* ==================== FULL-BLEED FRAMELESS START OVERLAY ==================== */}
        {phase === 'ready' && (
          <div
            className="ch-overlay"
            style={{ background: 'rgba(7, 9, 13, 0.84)' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 12,
                  letterSpacing: '0.26em',
                  color: '#f4f7fb',
                }}
              >
                BALCONY TELESCOPE // 45.0 SEC AIRDROP
              </span>
              <h3
                style={{
                  margin: 0,
                  fontSize: 'clamp(28px, 4.4vw, 48px)',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: '#f4f7fb',
                }}
              >
                望远镜 · 烟囱空投
              </h3>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: 'var(--c-mist)',
                  letterSpacing: '0.08em',
                }}
              >
                透过阳台望远镜指挥圣诞雪橇，顺着抛物线把礼物精准投入雪村烟囱
              </p>
            </div>

            <div className="ch-brief-row">
              <div className="ch-brief-cell">
                <span
                  aria-hidden="true"
                  style={{
                    width: 24,
                    height: 18,
                    background: '#d62839',
                    borderTop: '3px solid #f4f7fb',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f4f7fb', letterSpacing: '0.08em' }}>
                  绯红砖烟囱
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, color: '#f23f50' }}>
                  +20 PTS · 精准投入
                </span>
              </div>

              <div className="ch-brief-cell">
                <span
                  aria-hidden="true"
                  style={{
                    width: 26,
                    height: 18,
                    background: '#146641',
                    borderTop: '3px solid #1ee683',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f4f7fb', letterSpacing: '0.08em' }}>
                  翡翠 VIP 烟囱
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 12, color: '#1ee683' }}>
                  +50 PTS · 稀有高分
                </span>
              </div>

              <div className="ch-brief-cell">
                <span
                  aria-hidden="true"
                  style={{
                    width: 18,
                    height: 18,
                    border: '2px solid #1ee683',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 15, fontWeight: 700, color: '#f4f7fb', letterSpacing: '0.08em' }}>
                  锁定空投
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 11, color: '#1ee683' }}>
                  [ LOCK ] 亮起即投 · ↑↓ 调高
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="px-btn crimson"
                onClick={startRound}
                style={{ padding: '15px 54px', fontSize: 16, letterSpacing: '0.18em' }}
              >
                起飞派送
              </button>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  color: 'var(--c-mist)',
                }}
              >
                SPACE / ENTER 快速起飞
              </span>
            </div>
          </div>
        )}

        {/* ==================== FULL-BLEED FRAMELESS FINISH OVERLAY ==================== */}
        {phase === 'finished' && (
          <div
            className="ch-overlay"
            style={{ background: 'rgba(7, 9, 13, 0.9)' }}
          >
            {isNewRecord && (
              <div className="ch-record-banner">★ NEW RECORD · 刷新空投纪录 ★</div>
            )}

            <span
              style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: 12,
                letterSpacing: '0.24em',
                color: rank.color,
                borderBottom: `2px solid ${rank.color}`,
                paddingBottom: 6,
              }}
            >
              {rank.tag}
            </span>

            <h3
              style={{
                margin: 0,
                fontSize: 'clamp(28px, 4.4vw, 50px)',
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: rank.color,
              }}
            >
              {rank.title}
            </h3>

            <div className="ch-stats-row">
              <div className="ch-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  DELIVERED
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-pixel)',
                    fontSize: 28,
                    color: unlockedNow ? '#1ee683' : '#f4f7fb',
                  }}
                >
                  {hud.delivered}
                </span>
              </div>
              <div className="ch-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  SCORE
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 28, color: '#f4f7fb' }}>
                  {hud.score}
                </span>
              </div>
              <div className="ch-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  MAX STREAK
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 28, color: '#1ee683' }}>
                  {hud.maxStreak}
                </span>
              </div>
              <div className="ch-stat-cell">
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: 'var(--c-mist)' }}>
                  BEST SCORE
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
                ? '✓ 已成功送达 5 个以上烟囱 · 解锁圣诞树挂饰「驯鹿铃铛」'
                : `本趟送达 ${hud.delivered} 个烟囱 · 再送达 ${UNLOCK_DELIVERED - hud.delivered} 个即可解锁「驯鹿铃铛挂饰」`}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginTop: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }}>
                <button
                  type="button"
                  className="px-btn crimson"
                  onClick={startRound}
                  style={{ padding: '13px 40px', fontSize: 15 }}
                >
                  再飞一趟
                </button>
                <button
                  type="button"
                  className="px-btn ghost"
                  onClick={onClose}
                  style={{ padding: '13px 36px', fontSize: 15 }}
                >
                  回到阳台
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
                SPACE / ENTER 再飞一趟
              </span>
            </div>
          </div>
        )}
      </div>
    </FullscreenShell>
  );
};

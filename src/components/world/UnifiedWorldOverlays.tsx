import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import {
  FRIDGE_MEMORIES,
  SIAMESE_CAT_QUOTES,
  WHITE_DOG_QUOTES,
  ZHU_SHIXUAN_QUOTES,
} from '../../data/friends';
import type { BgmMode, FriendLetter, OrnamentId, SnowmanOutfit } from '../../types';
import { BalconyFireworksCanvas } from '../BalconyFireworksCanvas';
import { CollectibleTree } from '../CollectibleTree';
import { FrostedWindowCanvas } from '../FrostedWindowCanvas';
import { PixelSnowman } from '../PixelSnowman';
import { assetUrl } from '../../utils/assetUrl';
import {
  CUSTOM_MEMORIES_EVENT,
  CUSTOM_MEMORIES_STORAGE_KEY,
  loadCustomMemories,
} from '../../utils/customMemories';
import type { CustomPolaroidMemory } from '../../utils/customMemories';

const W = 2122;
const H = 270;

const box = (x: number, y: number, w: number, h: number): React.CSSProperties => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
});

export interface UnifiedWorldOverlaysProps {
  snowmanOutfit: SnowmanOutfit;
  letter: FriendLetter;
  letterRead: boolean;
  unlockedOrnaments: OrnamentId[];
  bgmMode: BgmMode;
  fireStoked: boolean;
  emeraldOverdrive: boolean;
  fireworksLaunched: number;
  onOpenMailbox: () => void;
  onOpenSnowmanStudio: () => void;
  onOpenSnowballFight: () => void;
  onStokeFire: () => void;
  onCycleBgm: () => void;
  onPetCat: () => void;
  onPetDog: () => void;
  onOpenTreeCollection: () => void;
  onOpenOven: () => void;
  onOpenFridge: (memoryId?: string) => void;
  onToggleEmerald: () => void;
  onOpenAimLab: () => void;
  onTriggerFlashbang: () => void;
  onOpenChimneyDrop: () => void;
  onLaunchFirework: () => void;
  onOpenPosterCard: () => void;
  onOpenLinkGenerator: () => void;
  playSfx: (s: SfxName) => void;
}

interface BurstSpec {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  delay: number;
  color: string;
  size: number;
}

const BGM_MODE_LABELS: Record<BgmMode, string> = {
  musicbox: '八音盒',
  jazz: '圣诞爵士',
  ambient: '纯环境音',
};

const FRIDGE_POLAROID_POSITIONS: ReadonlyArray<{ left: string; top: string }> = [
  { left: '8%', top: '6%' },
  { left: '54%', top: '7%' },
  { left: '7%', top: '42%' },
  { left: '53%', top: '40%' },
  { left: '12%', top: '69%' },
];

// Clean open spots on the white fridge door for user-uploaded pixel Polaroids
const FRIDGE_CUSTOM_POLAROID_SLOTS: ReadonlyArray<{
  left: string;
  top: string;
  width: string;
}> = [
  { left: '56%', top: '69%', width: '33%' },
  { left: '34%', top: '23%', width: '27%' },
];

const LAMP_SNOW_OFFSETS: ReadonlyArray<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  delay: number;
}> = [
  { x: 22, y: 16, dx: -16, dy: 58, delay: 0.0 },
  { x: 35, y: 12, dx: -8, dy: 66, delay: 0.06 },
  { x: 48, y: 14, dx: 4, dy: 62, delay: 0.12 },
  { x: 60, y: 13, dx: 12, dy: 68, delay: 0.04 },
  { x: 74, y: 18, dx: 18, dy: 56, delay: 0.16 },
  { x: 28, y: 24, dx: -12, dy: 54, delay: 0.2 },
  { x: 44, y: 22, dx: -4, dy: 64, delay: 0.08 },
  { x: 56, y: 20, dx: 10, dy: 60, delay: 0.14 },
  { x: 68, y: 24, dx: 15, dy: 52, delay: 0.24 },
  { x: 38, y: 28, dx: -14, dy: 50, delay: 0.18 },
  { x: 52, y: 26, dx: 6, dy: 58, delay: 0.26 },
  { x: 64, y: 16, dx: -6, dy: 70, delay: 0.1 },
];

const FIRE_EMBER_OFFSETS: ReadonlyArray<{
  x: number;
  dx: number;
  dy: number;
  delay: number;
  color: '#d62839' | '#f23f50' | '#f4f7fb';
  size: number;
}> = [
  { x: 28, dx: -10, dy: -46, delay: 0.0, color: '#f23f50', size: 4 },
  { x: 36, dx: 6, dy: -56, delay: 0.08, color: '#f4f7fb', size: 3 },
  { x: 44, dx: -6, dy: -62, delay: 0.14, color: '#d62839', size: 4 },
  { x: 50, dx: 10, dy: -52, delay: 0.04, color: '#f23f50', size: 3 },
  { x: 58, dx: -8, dy: -64, delay: 0.18, color: '#f4f7fb', size: 3 },
  { x: 66, dx: 12, dy: -48, delay: 0.1, color: '#d62839', size: 4 },
  { x: 32, dx: 4, dy: -54, delay: 0.24, color: '#f23f50', size: 3 },
  { x: 42, dx: -12, dy: -60, delay: 0.28, color: '#f4f7fb', size: 3 },
  { x: 52, dx: 2, dy: -68, delay: 0.12, color: '#f23f50', size: 4 },
  { x: 60, dx: 14, dy: -50, delay: 0.22, color: '#d62839', size: 3 },
  { x: 48, dx: -4, dy: -58, delay: 0.3, color: '#f4f7fb', size: 3 },
  { x: 70, dx: -6, dy: -44, delay: 0.16, color: '#f23f50', size: 3 },
];

const SPIKE_CONFETTI_VECTORS: ReadonlyArray<{
  dx: number;
  dy: number;
  color: '#d62839' | '#f23f50' | '#f4f7fb' | '#1ee683';
  size: number;
}> = [
  { dx: -36, dy: -34, color: '#f23f50', size: 4 },
  { dx: -22, dy: -46, color: '#f4f7fb', size: 3 },
  { dx: -6, dy: -50, color: '#1ee683', size: 4 },
  { dx: 10, dy: -48, color: '#d62839', size: 4 },
  { dx: 26, dy: -40, color: '#f4f7fb', size: 3 },
  { dx: 38, dy: -28, color: '#1ee683', size: 4 },
  { dx: -40, dy: -12, color: '#f4f7fb', size: 3 },
  { dx: 42, dy: -10, color: '#f23f50', size: 3 },
  { dx: -28, dy: -22, color: '#1ee683', size: 3 },
  { dx: 24, dy: -24, color: '#d62839', size: 4 },
  { dx: 0, dy: -38, color: '#f4f7fb', size: 4 },
  { dx: -14, dy: -30, color: '#f23f50', size: 3 },
];

const CREEPER_BLOCK_VECTORS: ReadonlyArray<{
  dx: number;
  dy: number;
  color: '#d62839' | '#146641' | '#1ee683' | '#f4f7fb';
  size: number;
}> = [
  { dx: -30, dy: -26, color: '#1ee683', size: 5 },
  { dx: -16, dy: -36, color: '#d62839', size: 4 },
  { dx: 0, dy: -40, color: '#f4f7fb', size: 5 },
  { dx: 16, dy: -34, color: '#146641', size: 5 },
  { dx: 30, dy: -22, color: '#d62839', size: 4 },
  { dx: -32, dy: -4, color: '#f4f7fb', size: 4 },
  { dx: 32, dy: -2, color: '#1ee683', size: 4 },
  { dx: -20, dy: 14, color: '#146641', size: 4 },
  { dx: 20, dy: 14, color: '#f4f7fb', size: 4 },
  { dx: 0, dy: -22, color: '#d62839', size: 5 },
];

const GLOBE_SWIRL_FLAKES: ReadonlyArray<{
  x: number;
  y: number;
  dx: number;
  dy: number;
  delay: number;
  size: number;
}> = [
  { x: 26, y: 42, dx: 10, dy: -16, delay: 0.0, size: 3 },
  { x: 42, y: 54, dx: -10, dy: -18, delay: 0.08, size: 2 },
  { x: 58, y: 46, dx: -8, dy: -14, delay: 0.14, size: 3 },
  { x: 70, y: 52, dx: -12, dy: -16, delay: 0.05, size: 2 },
  { x: 34, y: 28, dx: 12, dy: 12, delay: 0.18, size: 2 },
  { x: 52, y: 24, dx: -6, dy: 16, delay: 0.12, size: 3 },
  { x: 64, y: 30, dx: -10, dy: 14, delay: 0.22, size: 2 },
  { x: 46, y: 38, dx: 8, dy: -12, delay: 0.26, size: 3 },
];

const MARSHMALLOW_RIM_POSITIONS: ReadonlyArray<{ left: string; bottom: string }> = [
  { left: '24%', bottom: '68%' },
  { left: '42%', bottom: '70%' },
  { left: '58%', bottom: '68%' },
  { left: '33%', bottom: '78%' },
  { left: '50%', bottom: '80%' },
];

const FIREPLACE_SPARKLES: ReadonlyArray<{
  left: number;
  bottom: number;
  dx: number;
  dy: number;
  size: number;
  color: '#d62839' | '#f23f50' | '#f4f7fb';
  duration: number;
  delay: number;
  stokedOnly?: boolean;
}> = [
  { left: 26, bottom: 26, dx: -3, dy: -11, size: 3, color: '#f23f50', duration: 1.4, delay: -0.2 },
  { left: 42, bottom: 22, dx: 2, dy: -14, size: 2, color: '#f4f7fb', duration: 1.2, delay: -0.7 },
  { left: 54, bottom: 28, dx: -2, dy: -12, size: 3, color: '#d62839', duration: 1.6, delay: -1.1 },
  { left: 36, bottom: 36, dx: 3, dy: -13, size: 2, color: '#f23f50', duration: 1.35, delay: -0.45 },
  { left: 60, bottom: 24, dx: -1, dy: -10, size: 2, color: '#f4f7fb', duration: 1.5, delay: -0.9 },
  { left: 48, bottom: 38, dx: 2, dy: -11, size: 3, color: '#f23f50', duration: 1.25, delay: -0.1 },
  { left: 32, bottom: 20, dx: -4, dy: -15, size: 3, color: '#f4f7fb', duration: 0.95, delay: -0.3, stokedOnly: true },
  { left: 46, bottom: 24, dx: 4, dy: -17, size: 3, color: '#f23f50', duration: 0.85, delay: -0.6, stokedOnly: true },
  { left: 58, bottom: 30, dx: -3, dy: -16, size: 2, color: '#f4f7fb', duration: 0.9, delay: -0.15, stokedOnly: true },
  { left: 40, bottom: 32, dx: 1, dy: -18, size: 3, color: '#d62839', duration: 1.0, delay: -0.5, stokedOnly: true },
];

const CHIMNEY_SMOKE_PUFFS: ReadonlyArray<{
  left: number;
  dxMid: number;
  dxEnd: number;
  size: number;
  color: '#909cb0' | '#f4f7fb';
  duration: number;
  delay: number;
}> = [
  { left: 44, dxMid: 3, dxEnd: 8, size: 5, color: '#909cb0', duration: 3.8, delay: -0.4 },
  { left: 53, dxMid: -2, dxEnd: 5, size: 4, color: '#f4f7fb', duration: 4.2, delay: -1.5 },
  { left: 60, dxMid: 4, dxEnd: 11, size: 6, color: '#909cb0', duration: 4.6, delay: -2.4 },
  { left: 48, dxMid: 2, dxEnd: 7, size: 4, color: '#f4f7fb', duration: 3.6, delay: -3.1 },
  { left: 56, dxMid: 5, dxEnd: 10, size: 5, color: '#909cb0', duration: 4.4, delay: -0.9 },
];

const COCOA_STEAM_WISPS: ReadonlyArray<{
  left: number;
  duration: number;
  delay: number;
  mirror: boolean;
}> = [
  { left: 26, duration: 2.3, delay: -0.2, mirror: false },
  { left: 42, duration: 2.7, delay: -1.1, mirror: true },
  { left: 56, duration: 2.5, delay: -1.9, mirror: false },
];

const PC_OVERCLOCK_SPARKS: ReadonlyArray<{
  dx: number;
  dy: number;
  color: '#f23f50' | '#1ee683' | '#f4f7fb';
  size: number;
  delay: number;
}> = [
  { dx: -14, dy: -18, color: '#1ee683', size: 3, delay: 0 },
  { dx: -4, dy: -24, color: '#f4f7fb', size: 3, delay: 0.05 },
  { dx: 8, dy: -22, color: '#f23f50', size: 3, delay: 0.08 },
  { dx: 16, dy: -14, color: '#1ee683', size: 2, delay: 0.12 },
  { dx: -12, dy: -8, color: '#f4f7fb', size: 2, delay: 0.1 },
  { dx: 12, dy: -6, color: '#f23f50', size: 3, delay: 0.04 },
];

// Exact logical 2122x270 coordinates of painted Act 4 ceiling fairy-light bulbs
const GAMING_FAIRY_BULBS: ReadonlyArray<{
  x: number;
  y: number;
  color: '#f23f50' | '#f4f7fb' | '#1ee683';
  duration: number;
  delay: number;
}> = [
  { x: 1234, y: 96, color: '#f4f7fb', duration: 2.2, delay: -0.3 },
  { x: 1256, y: 90, color: '#f23f50', duration: 2.6, delay: -1.1 },
  { x: 1277, y: 97, color: '#1ee683', duration: 2.0, delay: -0.6 },
  { x: 1311, y: 92, color: '#1ee683', duration: 2.8, delay: -1.7 },
  { x: 1345, y: 96, color: '#f23f50', duration: 2.3, delay: -0.9 },
  { x: 1393, y: 90, color: '#f23f50', duration: 2.5, delay: -1.4 },
  { x: 1416, y: 97, color: '#1ee683', duration: 2.1, delay: -0.2 },
  { x: 1439, y: 96, color: '#f4f7fb', duration: 2.7, delay: -1.9 },
  { x: 1464, y: 93, color: '#f23f50', duration: 2.4, delay: -0.8 },
  { x: 1564, y: 94, color: '#1ee683', duration: 2.2, delay: -1.3 },
  { x: 1581, y: 91, color: '#f4f7fb', duration: 2.6, delay: -0.5 },
  { x: 1605, y: 86, color: '#f23f50', duration: 2.1, delay: -1.6 },
];

const OVERLAY_KEYFRAMES = `
@keyframes uwoSnowDrop {
  0% {
    opacity: 1;
    transform: translate(0px, 0px);
  }
  80% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    transform: translate(var(--uwo-dx), var(--uwo-dy));
  }
}

@keyframes uwoEmberRise {
  0% {
    opacity: 1;
    transform: translate(0px, 0px);
  }
  100% {
    opacity: 0;
    transform: translate(var(--uwo-dx), var(--uwo-dy));
  }
}

@keyframes uwoChimneySmoke {
  0% {
    opacity: 0;
    transform: translate(0px, 0px);
  }
  18% {
    opacity: 0.35;
  }
  58% {
    opacity: 0.24;
    transform: translate(var(--uwo-dx-mid), -14px);
  }
  100% {
    opacity: 0;
    transform: translate(var(--uwo-dx), -28px);
  }
}

@keyframes uwoFlameSparkle {
  0% {
    opacity: 0;
    transform: translate(0px, 0px);
  }
  25% {
    opacity: 0.95;
  }
  65% {
    opacity: 0.65;
  }
  100% {
    opacity: 0;
    transform: translate(var(--uwo-dx), var(--uwo-dy));
  }
}

@keyframes uwoHearthFlicker {
  0%, 100% {
    opacity: 0.45;
  }
  33% {
    opacity: 0.82;
  }
  66% {
    opacity: 0.6;
  }
}

@keyframes uwoCocoaSteam {
  0% {
    opacity: 0;
    transform: translate(0px, 2px);
  }
  25% {
    opacity: 0.64;
    transform: translate(-1px, -3px);
  }
  60% {
    opacity: 0.44;
    transform: translate(1px, -8px);
  }
  100% {
    opacity: 0;
    transform: translate(-1px, -13px);
  }
}

@keyframes uwoPcIdleLed {
  0%, 100% {
    opacity: 0.35;
  }
  50% {
    opacity: 0.95;
  }
}

@keyframes uwoPcRgbPulse {
  0% {
    opacity: 0.95;
    background-color: #f23f50;
    box-shadow: 0 0 6px #f23f50;
  }
  25% {
    opacity: 1;
    background-color: #1ee683;
    box-shadow: 0 0 8px #1ee683;
  }
  50% {
    opacity: 0.95;
    background-color: #f4f7fb;
    box-shadow: 0 0 8px #f4f7fb;
  }
  75% {
    opacity: 1;
    background-color: #d62839;
    box-shadow: 0 0 7px #d62839;
  }
  100% {
    opacity: 0;
    background-color: #1ee683;
    box-shadow: 0 0 4px #1ee683;
  }
}

@keyframes uwoFairyTwinkle {
  0%, 100% {
    opacity: 0.18;
    transform: translate(-50%, -50%) scale(0.85);
  }
  50% {
    opacity: 0.94;
    transform: translate(-50%, -50%) scale(1.1);
  }
}

@keyframes uwoDeskLampBreathe {
  0%, 100% {
    opacity: 0.42;
  }
  50% {
    opacity: 0.88;
  }
}

@keyframes uwoPixelBurst {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) translate(0px, 0px);
  }
  75% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) translate(var(--uwo-dx), var(--uwo-dy));
  }
}

@keyframes uwoFloatBadge {
  0% {
    opacity: 1;
    transform: translate(-50%, 0px);
  }
  100% {
    opacity: 0;
    transform: translate(calc(-50% + var(--uwo-dx, 0px)), -42px);
  }
}

@keyframes uwoMarshmallowPlop {
  0% {
    opacity: 0;
    transform: translate(-50%, -26px);
  }
  25% {
    opacity: 1;
  }
  80% {
    opacity: 1;
    transform: translate(-50%, 2px);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, 5px);
  }
}

@keyframes uwoSpikeArmed {
  0%, 100% {
    filter: drop-shadow(0 0 2px #f23f50);
  }
  50% {
    filter: drop-shadow(0 0 8px #f23f50) drop-shadow(0 0 14px #d62839);
  }
}

@keyframes uwoWobble {
  0%, 100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-7deg) translateY(-2px);
  }
  50% {
    transform: rotate(6deg) translateY(-1px);
  }
  75% {
    transform: rotate(-4deg);
  }
}

@keyframes uwoGlobeSwirl {
  0% {
    opacity: 0;
    transform: translate(0px, 0px);
  }
  20% {
    opacity: 1;
  }
  80% {
    opacity: 0.9;
  }
  100% {
    opacity: 0;
    transform: translate(var(--uwo-dx), var(--uwo-dy));
  }
}

@keyframes uwoSkyPromptFade {
  0%, 100% {
    opacity: 0.62;
  }
  50% {
    opacity: 0.95;
  }
}
`;

export const UnifiedWorldOverlays: React.FC<UnifiedWorldOverlaysProps> = ({
  snowmanOutfit,
  letter,
  letterRead,
  unlockedOrnaments,
  bgmMode,
  fireStoked,
  emeraldOverdrive,
  fireworksLaunched,
  onOpenMailbox,
  onOpenSnowmanStudio,
  onOpenSnowballFight,
  onStokeFire,
  onCycleBgm,
  onPetCat,
  onPetDog,
  onOpenTreeCollection,
  onOpenOven,
  onOpenFridge,
  onToggleEmerald,
  onOpenAimLab,
  onTriggerFlashbang,
  onOpenChimneyDrop,
  onLaunchFirework,
  onOpenPosterCard,
  onOpenLinkGenerator,
  playSfx,
}) => {
  // Centralized leak-free timeout manager (every timer cleaned on unmount)
  const timersRef = useRef<Set<number>>(new Set());
  const namedTimersRef = useRef<Record<string, number>>({});
  const burstIdRef = useRef(0);

  const scheduleTimer = useCallback((fn: () => void, ms: number): number => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const scheduleNamedTimer = useCallback(
    (key: string, fn: () => void, ms: number) => {
      const prev = namedTimersRef.current[key];
      if (prev !== undefined) {
        window.clearTimeout(prev);
        timersRef.current.delete(prev);
      }
      const id = scheduleTimer(() => {
        if (namedTimersRef.current[key] === id) {
          delete namedTimersRef.current[key];
        }
        fn();
      }, ms);
      namedTimersRef.current[key] = id;
    },
    [scheduleTimer]
  );

  useEffect(() => {
    const timers = timersRef.current;
    const namedTimers = namedTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      Object.keys(namedTimers).forEach((k) => {
        delete namedTimers[k];
      });
    };
  }, []);

  // Act 1: Streetlamp snow specks
  const [lampSnowKey, setLampSnowKey] = useState(0);
  const [lampSnowActive, setLampSnowActive] = useState(false);

  // Act 2: Fireplace embers + bubble
  const [fireBurstKey, setFireBurstKey] = useState(0);
  const [fireEmbersActive, setFireEmbersActive] = useState(false);
  const [fireBubble, setFireBubble] = useState(false);

  // Act 2: Siamese Cat & White Dog
  const [catQuoteIdx, setCatQuoteIdx] = useState(0);
  const [catBubble, setCatBubble] = useState<string | null>(null);
  const [catBouncing, setCatBouncing] = useState(false);
  const [catHeartsKey, setCatHeartsKey] = useState(0);
  const [catHeartsActive, setCatHeartsActive] = useState(false);

  const [dogQuoteIdx, setDogQuoteIdx] = useState(0);
  const [dogBubble, setDogBubble] = useState<string | null>(null);
  const [dogBouncing, setDogBouncing] = useState(false);
  const [dogSparksKey, setDogSparksKey] = useState(0);
  const [dogSparksActive, setDogSparksActive] = useState(false);

  // Act 2: Gramophone
  const [bgmBubbleActive, setBgmBubbleActive] = useState(false);
  const [bgmNotesKey, setBgmNotesKey] = useState(0);
  const [bgmNotesActive, setBgmNotesActive] = useState(false);

  // Act 3: Hot Cocoa marshmallows
  const [marshmallows, setMarshmallows] = useState(0);
  const [cocoaDropKey, setCocoaDropKey] = useState(0);
  const [cocoaDropping, setCocoaDropping] = useState(false);
  const [cocoaBubble, setCocoaBubble] = useState<string | null>(null);

  // Act 3: Live-synced custom uploaded pixel Polaroids on the kitchen fridge
  const [customMemories, setCustomMemories] = useState<CustomPolaroidMemory[]>(() =>
    loadCustomMemories()
  );

  useEffect(() => {
    const syncCustomMemories = () => {
      setCustomMemories(loadCustomMemories());
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === CUSTOM_MEMORIES_STORAGE_KEY) {
        syncCustomMemories();
      }
    };
    window.addEventListener(CUSTOM_MEMORIES_EVENT, syncCustomMemories);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(CUSTOM_MEMORIES_EVENT, syncCustomMemories);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const pinnedCustomMemories = customMemories.slice(-2).reverse();
  const overflowCustomCount = Math.max(0, customMemories.length - 2);

  // Act 4: Spike countdown + confetti
  const [spikePhase, setSpikePhase] = useState<'idle' | 'armed' | 'defused'>('idle');
  const [spikePulseSpeed, setSpikePulseSpeed] = useState<number>(0.36);
  const [spikeConfetti, setSpikeConfetti] = useState<BurstSpec[]>([]);
  const [spikeBubble, setSpikeBubble] = useState(false);

  // Act 4: Green Dragon Banner bubble
  const [dragonBubble, setDragonBubble] = useState<string | null>(null);

  // Act 4: Creeper / Goose / R.E.P.O. / PEAK
  const [creeperShaking, setCreeperShaking] = useState(false);
  const [creeperBlocks, setCreeperBlocks] = useState<BurstSpec[]>([]);
  const [creeperBubble, setCreeperBubble] = useState(false);

  const [gooseBouncing, setGooseBouncing] = useState(false);
  const [gooseBubble, setGooseBubble] = useState(false);

  const [repoWobbling, setRepoWobbling] = useState(false);
  const [repoCostKey, setRepoCostKey] = useState(0);
  const [repoCostActive, setRepoCostActive] = useState(false);
  const [repoBubble, setRepoBubble] = useState(false);

  const [peakFlutter, setPeakFlutter] = useState(false);
  const [peakBubble, setPeakBubble] = useState(false);

  // Act 4: Interactive PC Tower RGB liquid-cooling pulse
  const [pcPulsing, setPcPulsing] = useState(false);
  const [pcPulseKey, setPcPulseKey] = useState(0);
  const [pcBubble, setPcBubble] = useState(false);

  // Act 5: Roommate 朱世轩 (Fitness & Java, Attic Study)
  const [zhuQuoteIdx, setZhuQuoteIdx] = useState(0);
  const [zhuBubble, setZhuBubble] = useState<string | null>(null);
  const [zhuBouncing, setZhuBouncing] = useState(false);
  const [zhuSparksKey, setZhuSparksKey] = useState(0);
  const [zhuSparksActive, setZhuSparksActive] = useState(false);

  // Act 5: Snow Globe & Balcony Firework Crate salvo
  const [globeShaking, setGlobeShaking] = useState(false);
  const [globeSwirlKey, setGlobeSwirlKey] = useState(0);
  const [globeSwirling, setGlobeSwirling] = useState(false);
  const [globeBubble, setGlobeBubble] = useState(false);

  const [salvoCount, setSalvoCount] = useState(0);

  // ----- Event Handlers -----

  const handleLampClick = () => {
    playSfx('lamp_jingle');
    setLampSnowKey((k) => k + 1);
    setLampSnowActive(true);
    scheduleNamedTimer('lampSnow', () => setLampSnowActive(false), 1150);
  };

  const handleFireplaceClick = () => {
    playSfx('fire_stoke');
    onStokeFire();
    setFireBurstKey((k) => k + 1);
    setFireEmbersActive(true);
    setFireBubble(true);
    scheduleNamedTimer('fireEmbers', () => setFireEmbersActive(false), 1200);
    scheduleNamedTimer('fireBubble', () => setFireBubble(false), 2600);
  };

  const handlePetCat = () => {
    playSfx('cat_purr');
    onPetCat();
    const quote = SIAMESE_CAT_QUOTES[catQuoteIdx % SIAMESE_CAT_QUOTES.length];
    setCatQuoteIdx((i) => (i + 1) % SIAMESE_CAT_QUOTES.length);
    setCatBubble(quote);
    setCatBouncing(false);
    scheduleNamedTimer('catBounceStart', () => setCatBouncing(true), 10);
    scheduleNamedTimer('catBounceEnd', () => setCatBouncing(false), 580);
    setCatHeartsKey((k) => k + 1);
    setCatHeartsActive(true);
    scheduleNamedTimer('catHearts', () => setCatHeartsActive(false), 1100);
    scheduleNamedTimer('catBubble', () => setCatBubble(null), 3400);
  };

  const handlePetDog = () => {
    playSfx('dog_bark');
    onPetDog();
    const quote = WHITE_DOG_QUOTES[dogQuoteIdx % WHITE_DOG_QUOTES.length];
    setDogQuoteIdx((i) => (i + 1) % WHITE_DOG_QUOTES.length);
    setDogBubble(quote);
    setDogBouncing(false);
    scheduleNamedTimer('dogBounceStart', () => setDogBouncing(true), 10);
    scheduleNamedTimer('dogBounceEnd', () => setDogBouncing(false), 580);
    setDogSparksKey((k) => k + 1);
    setDogSparksActive(true);
    scheduleNamedTimer('dogSparks', () => setDogSparksActive(false), 1100);
    scheduleNamedTimer('dogBubble', () => setDogBubble(null), 3400);
  };

  const handleGramophoneClick = () => {
    playSfx('ui_click');
    onCycleBgm();
    setBgmBubbleActive(true);
    setBgmNotesKey((k) => k + 1);
    setBgmNotesActive(true);
    scheduleNamedTimer('bgmNotes', () => setBgmNotesActive(false), 1200);
    scheduleNamedTimer('bgmBubble', () => setBgmBubbleActive(false), 2400);
  };

  const handleCocoaClick = () => {
    playSfx('cocoa_plop');
    if (marshmallows < 5) {
      const nextCount = marshmallows + 1;
      setMarshmallows(nextCount);
      setCocoaDropKey((k) => k + 1);
      setCocoaDropping(true);
      scheduleNamedTimer('cocoaDrop', () => setCocoaDropping(false), 620);
      setCocoaBubble(
        nextCount >= 5 ? '棉花糖堆满啦！' : `扑通！第 ${nextCount} 颗棉花糖`
      );
    } else {
      setCocoaBubble('棉花糖堆满啦！');
    }
    scheduleNamedTimer('cocoaBubble', () => setCocoaBubble(null), 2400);
  };

  const handleSpikeClick = () => {
    if (spikePhase === 'armed') return;
    setSpikePhase('armed');
    setSpikePulseSpeed(0.34);
    setSpikeBubble(false);

    // Beat 1
    playSfx('spike_beep');

    // Beat 2 (faster)
    scheduleNamedTimer(
      'spikeBeat2',
      () => {
        setSpikePulseSpeed(0.22);
        playSfx('spike_beep');
      },
      340
    );

    // Beat 3 (fastest)
    scheduleNamedTimer(
      'spikeBeat3',
      () => {
        setSpikePulseSpeed(0.14);
        playSfx('spike_beep');
      },
      580
    );

    // Defuse confetti burst
    scheduleNamedTimer(
      'spikeDefuse',
      () => {
        playSfx('spike_confetti');
        setSpikePhase('defused');
        const batchId = ++burstIdRef.current;
        setSpikeConfetti(
          SPIKE_CONFETTI_VECTORS.map((vec, i) => ({
            id: batchId * 100 + i,
            startX: 50,
            startY: 36,
            dx: vec.dx,
            dy: vec.dy,
            delay: (i % 4) * 0.03,
            color: vec.color,
            size: vec.size,
          }))
        );
        setSpikeBubble(true);
        scheduleNamedTimer('spikeConfettiClear', () => setSpikeConfetti([]), 1000);
        scheduleNamedTimer(
          'spikeReset',
          () => {
            setSpikePhase('idle');
            setSpikeBubble(false);
          },
          3200
        );
      },
      780
    );
  };

  const handleDragonBannerClick = () => {
    playSfx('dragon_cheer');
    const message = emeraldOverdrive
      ? '恢复常规灯光'
      : '🎄 圣诞翡翠氛围灯效已开启！';
    onToggleEmerald();
    setDragonBubble(message);
    scheduleNamedTimer('dragonBubble', () => setDragonBubble(null), 2800);
  };

  const handleCreeperClick = () => {
    playSfx('creeper_hiss');
    setCreeperShaking(false);
    scheduleNamedTimer('creeperShakeStart', () => setCreeperShaking(true), 10);
    scheduleNamedTimer('creeperShakeEnd', () => setCreeperShaking(false), 450);

    const batchId = ++burstIdRef.current;
    setCreeperBlocks(
      CREEPER_BLOCK_VECTORS.map((vec, i) => ({
        id: batchId * 100 + i,
        startX: 50,
        startY: 45,
        dx: vec.dx,
        dy: vec.dy,
        delay: (i % 3) * 0.03,
        color: vec.color,
        size: vec.size,
      }))
    );
    setCreeperBubble(true);
    scheduleNamedTimer('creeperBlocksClear', () => setCreeperBlocks([]), 950);
    scheduleNamedTimer('creeperBubble', () => setCreeperBubble(false), 3000);
  };

  const handleGooseClick = () => {
    playSfx('meeting_bell');
    setGooseBouncing(false);
    scheduleNamedTimer('gooseBounceStart', () => setGooseBouncing(true), 10);
    scheduleNamedTimer('gooseBounceEnd', () => setGooseBouncing(false), 580);
    setGooseBubble(true);
    scheduleNamedTimer('gooseBubble', () => setGooseBubble(false), 3200);
  };

  const handleRepoClick = () => {
    playSfx('repo_beep');
    setRepoWobbling(false);
    scheduleNamedTimer('repoWobbleStart', () => setRepoWobbling(true), 10);
    scheduleNamedTimer('repoWobbleEnd', () => setRepoWobbling(false), 480);
    setRepoCostKey((k) => k + 1);
    setRepoCostActive(true);
    setRepoBubble(true);
    scheduleNamedTimer('repoCost', () => setRepoCostActive(false), 1050);
    scheduleNamedTimer('repoBubble', () => setRepoBubble(false), 3000);
  };

  const handlePeakFlagClick = () => {
    playSfx('peak_wind');
    setPeakFlutter(false);
    scheduleNamedTimer('peakFlutterStart', () => setPeakFlutter(true), 10);
    scheduleNamedTimer('peakFlutterEnd', () => setPeakFlutter(false), 440);
    setPeakBubble(true);
    scheduleNamedTimer('peakBubble', () => setPeakBubble(false), 3000);
  };

  const handlePcTowerClick = () => {
    playSfx('ui_click');
    setPcPulseKey((k) => k + 1);
    setPcPulsing(true);
    setPcBubble(true);
    scheduleNamedTimer('pcPulse', () => setPcPulsing(false), 1350);
    scheduleNamedTimer('pcBubble', () => setPcBubble(false), 3000);
  };

  const handleZhuClick = () => {
    playSfx('globe_chime');
    const quote = ZHU_SHIXUAN_QUOTES[zhuQuoteIdx % ZHU_SHIXUAN_QUOTES.length];
    setZhuQuoteIdx((i) => (i + 1) % ZHU_SHIXUAN_QUOTES.length);
    setZhuBubble(quote);
    setZhuBouncing(false);
    scheduleNamedTimer('zhuBounceStart', () => setZhuBouncing(true), 10);
    scheduleNamedTimer('zhuBounceEnd', () => setZhuBouncing(false), 580);
    setZhuSparksKey((k) => k + 1);
    setZhuSparksActive(true);
    scheduleNamedTimer('zhuSparks', () => setZhuSparksActive(false), 1100);
    scheduleNamedTimer('zhuBubble', () => setZhuBubble(null), 4000);
  };

  const handleSnowGlobeClick = () => {
    playSfx('globe_chime');
    setGlobeShaking(false);
    scheduleNamedTimer('globeShakeStart', () => setGlobeShaking(true), 10);
    scheduleNamedTimer('globeShakeEnd', () => setGlobeShaking(false), 450);
    setGlobeSwirlKey((k) => k + 1);
    setGlobeSwirling(true);
    setGlobeBubble(true);
    scheduleNamedTimer('globeSwirl', () => setGlobeSwirling(false), 1400);
    scheduleNamedTimer('globeBubble', () => setGlobeBubble(false), 2800);
  };

  const handleFireworkCrateClick = () => {
    playSfx('firework_launch');
    setSalvoCount((c) => c + 1);
  };

  return (
    <>
      <style>{OVERLAY_KEYFRAMES}</style>

      {/* =====================================================================
          ACT 1: OUTDOORS (x: 0..480)
         ===================================================================== */}

      {/* 1. Streetlamp (shake snow specks) */}
      <button
        type="button"
        className="world-hotspot"
        style={box(132, 128, 28, 82)}
        onClick={handleLampClick}
        aria-label="路灯 · 抖落积雪"
      >
        {lampSnowActive && (
          <span
            key={lampSnowKey}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {LAMP_SNOW_OFFSETS.map((p, idx) => {
              const vars = {
                '--uwo-dx': `${p.dx}px`,
                '--uwo-dy': `${p.dy}px`,
              } as React.CSSProperties;
              return (
                <span
                  key={idx}
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: `${p.x}%`,
                    top: `${p.y}%`,
                    width: '3px',
                    height: '3px',
                    backgroundColor: '#f4f7fb',
                    boxShadow: '0 0 0 1px rgba(7, 9, 13, 0.5)',
                    animation: `uwoSnowDrop 0.9s steps(10, end) ${p.delay}s forwards`,
                  }}
                />
              );
            })}
          </span>
        )}
        <span className="world-hint">路灯 · 抖落积雪</span>
      </button>

      {/* 2. Snowball Pile */}
      <button
        type="button"
        className="world-hotspot"
        style={box(185, 187, 29, 24)}
        onClick={() => {
          playSfx('ui_click');
          onOpenSnowballFight();
        }}
        aria-label="雪球堆 · 全屏打雪仗"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <img
          src={assetUrl('assets/v3/snowballs.png')}
          alt="雪球堆"
          className="pixel-art"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        <span className="world-hint">雪球堆 · 全屏打雪仗</span>
      </button>

      {/* 3. Live Customizable Snowman */}
      <button
        type="button"
        className="world-hotspot"
        style={box(224, 150, 46, 62)}
        onClick={() => {
          playSfx('ui_click');
          onOpenSnowmanStudio();
        }}
        aria-label="大雪人 · 全屏换装（永久保留）"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <PixelSnowman outfit={snowmanOutfit} size="100%" />
        <span className="world-hint">大雪人 · 全屏换装（永久保留）</span>
      </button>

      {/* 4. Red Mailbox */}
      <button
        type="button"
        className="world-hotspot"
        style={box(312, 173, 30, 38)}
        onClick={() => {
          playSfx('paper_open');
          onOpenMailbox();
        }}
        aria-label={`信箱 · 致 ${letter.name} 的圣诞信`}
      >
        {!letterRead && (
          <span
            className="px-marker red"
            style={{ top: '2%', right: '8%' }}
            aria-hidden="true"
          />
        )}
        <span className="world-hint">信箱 · 致 {letter.name} 的圣诞信</span>
      </button>

      {/* 5. Cabin Front Door (gentle hover guidance) */}
      <div
        className="world-hotspot"
        role="note"
        tabIndex={0}
        aria-label="继续向右滑动进屋"
        style={{ ...box(432, 140, 38, 62), cursor: 'e-resize' }}
      >
        <span className="world-hint">继续向右滑动进屋 →</span>
      </div>

      {/* =====================================================================
          ACT 2: LIVING ROOM (x: 494..861)
         ===================================================================== */}

      {/* 6a. Fireplace Glow Overlay */}
      <div
        className="fire-glow-overlay"
        aria-hidden="true"
        style={{
          ...box(494, 65, 160, 160),
          opacity: fireStoked ? 0.9 : 0.35,
        }}
      />

      {/* 6a-2. Brick Fireplace Live Hearth Flicker */}
      <div
        aria-hidden="true"
        style={{
          ...box(534, 158, 42, 34),
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 15,
          overflow: 'visible',
        }}
      >
        {/* Subtle stepped hearth core shimmer */}
        <span
          style={{
            position: 'absolute',
            left: '26%',
            bottom: '16%',
            width: '40%',
            height: '44%',
            background: fireStoked
              ? 'radial-gradient(circle, rgba(244, 247, 251, 0.36) 0%, rgba(242, 63, 80, 0.34) 55%, transparent 80%)'
              : 'radial-gradient(circle, rgba(242, 63, 80, 0.22) 0%, rgba(214, 40, 57, 0.14) 55%, transparent 80%)',
            mixBlendMode: 'screen',
            animation: `uwoHearthFlicker ${fireStoked ? '0.62s' : '1.25s'} steps(3, end) infinite`,
          }}
        />
        {FIREPLACE_SPARKLES.filter((sp) => !sp.stokedOnly || fireStoked).map((sp, idx) => {
          const vars = {
            '--uwo-dx': `${sp.dx}px`,
            '--uwo-dy': `${sp.dy}px`,
          } as React.CSSProperties;
          const speed = fireStoked ? sp.duration * 0.68 : sp.duration;
          return (
            <span
              key={idx}
              style={{
                ...vars,
                position: 'absolute',
                left: `${sp.left}%`,
                bottom: `${sp.bottom}%`,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                backgroundColor: sp.color,
                opacity: fireStoked ? 0.95 : 0.56,
                boxShadow: fireStoked ? `0 0 3px ${sp.color}` : undefined,
                animation: `uwoFlameSparkle ${speed.toFixed(2)}s steps(6, end) ${sp.delay}s infinite`,
              }}
            />
          );
        })}
      </div>

      {/* 6b. Clickable Brick Fireplace */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(518, 134, 80, 68), zIndex: fireBubble ? 36 : 16 }}
        onClick={handleFireplaceClick}
        aria-label="壁炉 · 点击添柴"
      >
        {fireEmbersActive && (
          <span
            key={fireBurstKey}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {FIRE_EMBER_OFFSETS.map((em, idx) => {
              const vars = {
                '--uwo-dx': `${em.dx}px`,
                '--uwo-dy': `${em.dy}px`,
              } as React.CSSProperties;
              return (
                <span
                  key={idx}
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: `${em.x}%`,
                    bottom: '22%',
                    width: `${em.size}px`,
                    height: `${em.size}px`,
                    backgroundColor: em.color,
                    boxShadow: '0 0 0 1px #07090d',
                    animation: `uwoEmberRise 0.9s steps(8, end) ${em.delay}s forwards`,
                  }}
                />
              );
            })}
          </span>
        )}
        {fireBubble && <span className="px-bubble">添了柴火，壁炉更旺了！</span>}
        {!fireBubble && <span className="world-hint">壁炉 · 点击添柴</span>}
      </button>

      {/* 7. Frosted Winter Window */}
      <div
        style={{
          ...box(628, 112, 100, 55),
          position: 'absolute',
          zIndex: 14,
          overflow: 'hidden',
        }}
      >
        <FrostedWindowCanvas onWipeSound={() => playSfx('glass_wipe')} />
      </div>

      {/* 8. 客厅暹罗猫 */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(630, 168, 33, 44), zIndex: catBubble ? 38 : 18 }}
        onClick={handlePetCat}
        aria-label="暹罗猫 · 点击撸猫"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <img
          src={assetUrl('assets/v3/siamese_cat.png')}
          alt="暹罗猫"
          className={`pixel-art ${catBouncing ? 'anim-happy-bounce' : 'anim-breathe'}`}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        {catHeartsActive && (
          <span
            key={catHeartsKey}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {[
              { left: '30%', dx: '-10px', delay: '0s' },
              { left: '52%', dx: '4px', delay: '0.12s' },
              { left: '70%', dx: '12px', delay: '0.24s' },
            ].map((h, i) => {
              const vars = { '--uwo-dx': h.dx } as React.CSSProperties;
              return (
                <svg
                  key={i}
                  viewBox="0 0 7 6"
                  width="11"
                  height="9"
                  shapeRendering="crispEdges"
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: h.left,
                    top: '4%',
                    animation: `uwoFloatBadge 0.95s steps(8, end) ${h.delay} forwards`,
                  }}
                >
                  <rect x="1" y="0" width="2" height="1" fill="#f23f50" />
                  <rect x="4" y="0" width="2" height="1" fill="#f23f50" />
                  <rect x="0" y="1" width="7" height="2" fill="#d62839" />
                  <rect x="1" y="1" width="1" height="1" fill="#f4f7fb" />
                  <rect x="1" y="3" width="5" height="1" fill="#d62839" />
                  <rect x="2" y="4" width="3" height="1" fill="#d62839" />
                  <rect x="3" y="5" width="1" height="1" fill="#d62839" />
                </svg>
              );
            })}
          </span>
        )}
        {catBubble && (
          <span className="px-bubble" style={{ left: '-25%', maxWidth: '200px' }}>
            {catBubble}
          </span>
        )}
        {!catBubble && <span className="world-hint">暹罗猫 · 点击撸猫</span>}
      </button>

      {/* 9. 客厅小白狗 */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(684, 168, 40, 44), zIndex: dogBubble ? 38 : 18 }}
        onClick={handlePetDog}
        aria-label="小白狗 · 点击撸狗"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <img
          src={assetUrl('assets/v3/white_dog.png')}
          alt="小白狗"
          className={`pixel-art ${dogBouncing ? 'anim-happy-bounce' : 'anim-breathe'}`}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        {dogSparksActive && (
          <span
            key={dogSparksKey}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {[
              { left: '26%', dx: '-12px', delay: '0s', color: '#1ee683' },
              { left: '50%', dx: '2px', delay: '0.1s', color: '#f4f7fb' },
              { left: '74%', dx: '12px', delay: '0.2s', color: '#1ee683' },
            ].map((sp, i) => {
              const vars = { '--uwo-dx': sp.dx } as React.CSSProperties;
              return (
                <svg
                  key={i}
                  viewBox="0 0 5 5"
                  width="9"
                  height="9"
                  shapeRendering="crispEdges"
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: sp.left,
                    top: '4%',
                    animation: `uwoFloatBadge 0.95s steps(8, end) ${sp.delay} forwards`,
                  }}
                >
                  <rect x="2" y="0" width="1" height="5" fill={sp.color} />
                  <rect x="0" y="2" width="5" height="1" fill={sp.color} />
                  <rect x="2" y="2" width="1" height="1" fill="#f4f7fb" />
                </svg>
              );
            })}
          </span>
        )}
        {dogBubble && (
          <span className="px-bubble emerald" style={{ left: '125%', maxWidth: '206px' }}>
            {dogBubble}
          </span>
        )}
        {!dogBubble && <span className="world-hint green">小白狗 · 点击撸狗</span>}
      </button>

      {/* 10. Vintage Gramophone */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(750, 134, 34, 66), zIndex: bgmBubbleActive ? 38 : 16 }}
        onClick={handleGramophoneClick}
        aria-label="留声机 · 切换背景音乐"
      >
        {bgmNotesActive && (
          <span
            key={bgmNotesKey}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {[
              { char: '♪', left: '34%', dx: '-10px', delay: '0s', color: '#f4f7fb' },
              { char: '♫', left: '58%', dx: '10px', delay: '0.15s', color: '#f23f50' },
              { char: '♪', left: '46%', dx: '-2px', delay: '0.3s', color: '#f4f7fb' },
            ].map((n, i) => {
              const vars = { '--uwo-dx': n.dx } as React.CSSProperties;
              return (
                <span
                  key={i}
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: n.left,
                    top: '8%',
                    color: n.color,
                    fontFamily: 'var(--font-pixel)',
                    fontSize: '14px',
                    fontWeight: 700,
                    textShadow: '1px 1px 0 #07090d',
                    animation: `uwoFloatBadge 1s steps(8, end) ${n.delay} forwards`,
                  }}
                >
                  {n.char}
                </span>
              );
            })}
          </span>
        )}
        {bgmBubbleActive && (
          <span className="px-bubble">♪ 背景音乐：{BGM_MODE_LABELS[bgmMode]}</span>
        )}
        {!bgmBubbleActive && <span className="world-hint">留声机 · 切换背景音乐</span>}
      </button>

      {/* 11. Grand Collectible Christmas Tree */}
      <div
        style={{
          ...box(788, 96, 63, 118),
          position: 'absolute',
          zIndex: 20,
        }}
      >
        <CollectibleTree
          unlockedOrnaments={unlockedOrnaments}
          onOpenCollectionModal={onOpenTreeCollection}
          playSfx={playSfx}
        />
      </div>

      {/* =====================================================================
          ACT 3: KITCHEN (x: 875..1211)
         ===================================================================== */}

      {/* 11b. Brick Chimney Rising 16-Bit Pixel Smoke */}
      <div
        aria-hidden="true"
        style={{
          ...box(896, 0, 40, 24),
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 11,
          overflow: 'visible',
        }}
      >
        {CHIMNEY_SMOKE_PUFFS.map((puff, idx) => {
          const vars = {
            '--uwo-dx-mid': `${puff.dxMid}px`,
            '--uwo-dx': `${puff.dxEnd}px`,
          } as React.CSSProperties;
          return (
            <span
              key={idx}
              style={{
                ...vars,
                position: 'absolute',
                left: `${puff.left}%`,
                top: '52%',
                width: `${puff.size}px`,
                height: `${puff.size}px`,
                backgroundColor: puff.color,
                animation: `uwoChimneySmoke ${puff.duration}s steps(10, end) ${puff.delay}s infinite`,
              }}
            />
          );
        })}
      </div>

      {/* 12. Glowing Baking Oven */}
      <button
        type="button"
        className="world-hotspot"
        style={box(882, 115, 64, 88)}
        onClick={() => {
          playSfx('ui_click');
          onOpenOven();
        }}
        aria-label="柴火烤箱 · 姜饼人烘焙坊"
      >
        <span
          className="px-marker red"
          style={{ top: '12%', right: '14%' }}
          aria-hidden="true"
        />
        <span className="world-hint">柴火烤箱 · 姜饼人烘焙坊</span>
      </button>

      {/* 13a. Hot Cocoa Rising Pixel Steam */}
      <div
        aria-hidden="true"
        style={{
          ...box(952, 132, 22, 18),
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 16,
          overflow: 'visible',
        }}
      >
        {COCOA_STEAM_WISPS.map((wisp, idx) => (
          <svg
            key={idx}
            viewBox="0 0 3 6"
            width="4"
            height="8"
            shapeRendering="crispEdges"
            style={{
              position: 'absolute',
              left: `${wisp.left}%`,
              bottom: '6%',
              animation: `uwoCocoaSteam ${wisp.duration}s steps(8, end) ${wisp.delay}s infinite`,
            }}
          >
            <rect x="1" y="0" width="1" height="2" fill="#f4f7fb" />
            <rect x={wisp.mirror ? 2 : 0} y="2" width="1" height="2" fill="#f4f7fb" />
            <rect x="1" y="4" width="1" height="2" fill="#f4f7fb" />
          </svg>
        ))}
      </div>

      {/* 13. Steaming Hot Cocoa Mug */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(952, 148, 22, 24), zIndex: cocoaBubble ? 38 : 17 }}
        onClick={handleCocoaClick}
        aria-label="热可可 · 丢棉花糖"
      >
        {/* Piled white pixel marshmallows sitting cleanly on mug rim */}
        {MARSHMALLOW_RIM_POSITIONS.slice(0, marshmallows).map((pos, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: pos.left,
              bottom: pos.bottom,
              width: '4px',
              height: '4px',
              backgroundColor: '#f4f7fb',
              border: '1px solid #07090d',
              pointerEvents: 'none',
            }}
          />
        ))}
        {/* Falling crisp white pixel marshmallow animation */}
        {cocoaDropping && (
          <span
            key={cocoaDropKey}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '48%',
              top: '16%',
              width: '5px',
              height: '5px',
              backgroundColor: '#f4f7fb',
              border: '1px solid #07090d',
              pointerEvents: 'none',
              animation: 'uwoMarshmallowPlop 0.56s steps(6, end) forwards',
            }}
          />
        )}
        {cocoaBubble && <span className="px-bubble">{cocoaBubble}</span>}
        {!cocoaBubble && <span className="world-hint">热可可 · 丢棉花糖</span>}
      </button>

      {/* 14. Snow-White Vintage Fridge with 5 Mini 16-bit Polaroids */}
      <div
        role="region"
        aria-label="复古冰箱回忆照片墙"
        style={{
          ...box(1104, 114, 50, 86),
          position: 'absolute',
          zIndex: 18,
        }}
      >
        {FRIDGE_MEMORIES.slice(0, FRIDGE_POLAROID_POSITIONS.length).map((mem, idx) => {
          const pos = FRIDGE_POLAROID_POSITIONS[idx];
          return (
            <button
              key={mem.id}
              type="button"
              className="world-hotspot"
              onClick={() => {
                playSfx('ui_click');
                onOpenFridge(mem.id);
              }}
              aria-label={`回忆 · ${mem.title}`}
              style={{
                left: pos.left,
                top: pos.top,
                width: '36%',
              }}
            >
              <span
                style={{
                  position: 'relative',
                  display: 'block',
                  width: '100%',
                  backgroundColor: '#f4f7fb',
                  border: '1px solid #07090d',
                  padding: '2px 2px 5px 2px',
                  boxShadow: '2px 2px 0 rgba(7, 9, 13, 0.55)',
                  transform: `rotate(${mem.tilt}deg)`,
                }}
              >
                {/* Tiny crisp square pixel magnet */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '5px',
                    height: '5px',
                    backgroundColor: mem.magnetColor,
                    border: '1px solid #07090d',
                    pointerEvents: 'none',
                  }}
                />
                <img
                  src={mem.image}
                  alt={mem.title}
                  className="pixel-art"
                  style={{
                    width: '100%',
                    aspectRatio: '4 / 3',
                    objectFit: 'cover',
                    display: 'block',
                    pointerEvents: 'none',
                  }}
                />
              </span>
              <span className="world-hint">回忆 · {mem.title}</span>
            </button>
          );
        })}

        {pinnedCustomMemories.map((mem, idx) => {
          const slot = FRIDGE_CUSTOM_POLAROID_SLOTS[idx];
          if (!slot) return null;
          return (
            <button
              key={mem.id}
              type="button"
              className="world-hotspot"
              onClick={() => {
                playSfx('ui_click');
                onOpenFridge(mem.id);
              }}
              aria-label={`自定义回忆 · ${mem.title}`}
              style={{
                left: slot.left,
                top: slot.top,
                width: slot.width,
              }}
            >
              <span
                style={{
                  position: 'relative',
                  display: 'block',
                  width: '100%',
                  backgroundColor: '#f4f7fb',
                  border: '1px solid #07090d',
                  padding: '2px 2px 4px 2px',
                  boxShadow: '2px 2px 0 rgba(7, 9, 13, 0.55)',
                  transform: `rotate(${mem.tilt}deg)`,
                }}
              >
                {/* Tiny crisp square pixel magnet */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '-3px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '4px',
                    height: '4px',
                    backgroundColor: mem.magnetColor,
                    border: '1px solid #07090d',
                    pointerEvents: 'none',
                  }}
                />
                <img
                  src={mem.image}
                  alt={mem.title}
                  className="pixel-art"
                  style={{
                    width: '100%',
                    aspectRatio: '4 / 3',
                    objectFit: 'cover',
                    display: 'block',
                    pointerEvents: 'none',
                  }}
                />
                {/* Tiny emerald pixel corner mark distinguishing uploaded custom Polaroids */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    right: '2px',
                    bottom: '1px',
                    width: '3px',
                    height: '2px',
                    backgroundColor: '#1ee683',
                    pointerEvents: 'none',
                  }}
                />
              </span>
              <span className="world-hint green">自定义 · {mem.title}</span>
            </button>
          );
        })}

        {overflowCustomCount > 0 && (
          <button
            type="button"
            className="world-hotspot"
            onClick={() => {
              playSfx('ui_click');
              onOpenFridge(customMemories[customMemories.length - 1].id);
            }}
            aria-label={`还有 ${overflowCustomCount} 张自定义像素回忆`}
            style={{
              left: '60%',
              top: '91%',
              padding: '1px 4px',
              backgroundColor: '#07090d',
              border: '1px solid #1ee683',
              boxShadow: '1px 1px 0 rgba(7, 9, 13, 0.72)',
              color: '#1ee683',
              fontFamily: 'var(--font-pixel)',
              fontSize: 'clamp(7px, 0.95vh, 9px)',
              fontWeight: 700,
              lineHeight: 1.15,
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            +{overflowCustomCount}
            <span className="world-hint green">
              自定义像素回忆 · 共 {customMemories.length} 张
            </span>
          </button>
        )}
      </div>

      {/* =====================================================================
          ACT 4: GAMING ROOM (x: 1225..1607)
         ===================================================================== */}

      {/* 15. Emerald Overdrive Overlay */}
      {emeraldOverdrive && (
        <div
          className="emerald-overdrive-overlay"
          style={box(1225, 62, 382, 166)}
          aria-hidden="true"
        />
      )}

      {/* 15b. Ceiling Fairy-Light Twinkle (exact painted bulb coordinates) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 11,
        }}
      >
        {GAMING_FAIRY_BULBS.map((bulb, idx) => {
          const bulbColor =
            emeraldOverdrive && bulb.color === '#f23f50' && idx % 2 === 0
              ? '#1ee683'
              : bulb.color;
          const speed = emeraldOverdrive ? bulb.duration * 0.72 : bulb.duration;
          return (
            <span
              key={idx}
              style={{
                position: 'absolute',
                left: `${(bulb.x / W) * 100}%`,
                top: `${(bulb.y / H) * 100}%`,
                width: '3px',
                height: '3px',
                backgroundColor: bulbColor,
                boxShadow: `0 0 4px ${bulbColor}`,
                animation: `uwoFairyTwinkle ${speed.toFixed(2)}s steps(3, end) ${bulb.delay}s infinite`,
              }}
            />
          );
        })}
      </div>

      {/* 15c. Interactive PC Tower under left desk (verified on panorama_1x.png: x=1300..1317, y=185..213) */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1300, 185, 17, 28), zIndex: pcBubble ? 38 : 19 }}
        onClick={handlePcTowerClick}
        aria-label="电竞主机 · 点击查看液冷超频状态"
      >
        {/* Subtle idle standby power LED pixel */}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '26%',
            top: '24%',
            width: '3px',
            height: '2px',
            backgroundColor: emeraldOverdrive ? '#1ee683' : '#f23f50',
            pointerEvents: 'none',
            animation: 'uwoPcIdleLed 2.1s steps(2, end) infinite',
          }}
        />
        {/* Crisp pixel RGB pulse strip & fan LEDs when clicked */}
        {pcPulsing && (
          <span
            key={pcPulseKey}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              overflow: 'visible',
            }}
          >
            {/* Front bezel vertical RGB light strip */}
            <span
              style={{
                position: 'absolute',
                left: '14%',
                top: '14%',
                width: '2px',
                height: '72%',
                animation: 'uwoPcRgbPulse 1.3s steps(4, end) forwards',
              }}
            />
            {/* Upper & lower liquid-cooling fan pixel glow */}
            <span
              style={{
                position: 'absolute',
                left: '34%',
                top: '30%',
                width: '4px',
                height: '4px',
                animation: 'uwoPcRgbPulse 1.3s steps(4, end) 0.1s forwards',
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: '34%',
                top: '58%',
                width: '4px',
                height: '4px',
                animation: 'uwoPcRgbPulse 1.3s steps(4, end) 0.2s forwards',
              }}
            />
            {PC_OVERCLOCK_SPARKS.map((sp, idx) => {
              const vars = {
                '--uwo-dx': `${sp.dx}px`,
                '--uwo-dy': `${sp.dy}px`,
              } as React.CSSProperties;
              return (
                <span
                  key={idx}
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: '44%',
                    top: '22%',
                    width: `${sp.size}px`,
                    height: `${sp.size}px`,
                    backgroundColor: sp.color,
                    boxShadow: '0 0 0 1px #07090d',
                    animation: `uwoPixelBurst 0.75s steps(6, end) ${sp.delay}s forwards`,
                  }}
                />
              );
            })}
          </span>
        )}
        {pcBubble && (
          <span className={emeraldOverdrive ? 'px-bubble emerald' : 'px-bubble'}>
            ❄ 液冷超频运行中 · 圣诞开黑稳锁 999 FPS！
          </span>
        )}
        {!pcBubble && <span className="world-hint green">电竞主机 · 液冷超频</span>}
      </button>

      {/* 16a. Left Monitor (Valorant Aim Lab) */}
      <button
        type="button"
        className="world-hotspot"
        style={box(1244, 138, 48, 34)}
        onClick={() => {
          playSfx('ui_click');
          onOpenAimLab();
        }}
        aria-label="圣诞像素练枪 · 无畏契约机位"
      >
        <span
          className="px-marker red"
          style={{ top: '6%', right: '6%' }}
          aria-hidden="true"
        />
        <span className="world-hint">圣诞像素练枪 · 无畏契约机位</span>
      </button>

      {/* 16b. Right Monitor (CS2 Aim Lab) */}
      <button
        type="button"
        className="world-hotspot"
        style={box(1340, 138, 48, 34)}
        onClick={() => {
          playSfx('ui_click');
          onOpenAimLab();
        }}
        aria-label="圣诞像素练枪 · CS2 机位"
      >
        <span
          className="px-marker green"
          style={{ top: '6%', right: '6%' }}
          aria-hidden="true"
        />
        <span className="world-hint green">圣诞像素练枪 · CS2 机位</span>
      </button>

      {/* 17. Valorant Spike */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1303, 154, 14, 21), zIndex: spikeBubble ? 38 : 19 }}
        onClick={handleSpikeClick}
        aria-label="爆能器 · 点击拆包"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <img
          src={assetUrl('assets/v3/spike.png')}
          alt="爆能器"
          className="pixel-art"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
            animation:
              spikePhase === 'armed'
                ? `uwoSpikeArmed ${spikePulseSpeed}s steps(2, end) infinite`
                : undefined,
          }}
        />
        {spikeConfetti.length > 0 && (
          <span
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {spikeConfetti.map((c) => {
              const vars = {
                '--uwo-dx': `${c.dx}px`,
                '--uwo-dy': `${c.dy}px`,
              } as React.CSSProperties;
              return (
                <span
                  key={c.id}
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: `${c.startX}%`,
                    top: `${c.startY}%`,
                    width: `${c.size}px`,
                    height: `${c.size}px`,
                    backgroundColor: c.color,
                    boxShadow: '0 0 0 1px #07090d',
                    animation: `uwoPixelBurst 0.85s steps(8, end) ${c.delay}s forwards`,
                  }}
                />
              );
            })}
          </span>
        )}
        {spikeBubble && (
          <span className="px-bubble">⚡ 0.01 秒极限拆包成功！残局绝杀！</span>
        )}
        {!spikeBubble && <span className="world-hint">爆能器 · 点击拆包</span>}
      </button>

      {/* 18. Built-in Festive Christmas Pine Wall Tapestry */}
      <button
        type="button"
        className="world-hotspot"
        style={{
          ...box(1352, 84, 28, 46),
          zIndex: dragonBubble ? 38 : 17,
        }}
        onClick={handleDragonBannerClick}
        aria-label="圣诞挂旗 · 切换氛围灯效"
      >
        {emeraldOverdrive && (
          <span
            className="px-marker green"
            style={{ top: '4%', right: '8%' }}
            aria-hidden="true"
          />
        )}
        {dragonBubble && <span className="px-bubble emerald">{dragonBubble}</span>}
        {!dragonBubble && (
          <span className="world-hint green">圣诞挂旗 · 切换氛围灯效</span>
        )}
      </button>

      {/* 19. CS2 Flashbang */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1408, 155, 11, 20), zIndex: 19 }}
        onClick={onTriggerFlashbang}
        aria-label="闪光弹 · 千万别点"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <img
          src={assetUrl('assets/v3/flashbang.png')}
          alt="闪光弹"
          className="pixel-art"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        <span className="world-hint">闪光弹 · 千万别点</span>
      </button>

      {/* 20. Minecraft Festive Creeper */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1483, 81, 18, 23), zIndex: creeperBubble ? 38 : 18 }}
        onClick={handleCreeperClick}
        aria-label="圣诞苦力怕"
      >
        <img
          src={assetUrl('assets/v3/creeper.png')}
          alt="圣诞苦力怕"
          className={`pixel-art ${creeperShaking ? 'anim-shake' : ''}`}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        {creeperBlocks.length > 0 && (
          <span
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
          >
            {creeperBlocks.map((blk) => {
              const vars = {
                '--uwo-dx': `${blk.dx}px`,
                '--uwo-dy': `${blk.dy}px`,
              } as React.CSSProperties;
              return (
                <span
                  key={blk.id}
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: `${blk.startX}%`,
                    top: `${blk.startY}%`,
                    width: `${blk.size}px`,
                    height: `${blk.size}px`,
                    backgroundColor: blk.color,
                    border: '1px solid #07090d',
                    animation: `uwoPixelBurst 0.8s steps(7, end) ${blk.delay}s forwards`,
                  }}
                />
              );
            })}
          </span>
        )}
        {creeperBubble && (
          <span className="px-bubble">Sssss... 砰！炸出一堆圣诞礼盒！</span>
        )}
        {!creeperBubble && <span className="world-hint">圣诞苦力怕</span>}
      </button>

      {/* 21. Goose Goose Duck Duo */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1514, 81, 36, 23), zIndex: gooseBubble ? 38 : 18 }}
        onClick={handleGooseClick}
        aria-label="鹅鸭杀手办"
      >
        <img
          src={assetUrl('assets/v3/goose_duck.png')}
          alt="鹅鸭杀手办"
          className={`pixel-art ${gooseBouncing ? 'anim-happy-bounce' : ''}`}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        {gooseBubble && (
          <span className="px-bubble">🔔 紧急会议：红鸭子刚才钻客厅烟囱了！</span>
        )}
        {!gooseBubble && <span className="world-hint">鹅鸭杀手办</span>}
      </button>

      {/* 22. R.E.P.O. Bot with Vase */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1432, 178, 18, 36), zIndex: repoBubble ? 38 : 19 }}
        onClick={handleRepoClick}
        aria-label="R.E.P.O. 护宝机器人"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <img
          src={assetUrl('assets/v3/repo_bot.png')}
          alt="R.E.P.O. 护宝机器人"
          className="pixel-art"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
            animation: repoWobbling ? 'uwoWobble 0.45s steps(4, end)' : undefined,
          }}
        />
        {repoCostActive && (
          <span
            key={repoCostKey}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              top: '-6px',
              padding: '2px 5px',
              backgroundColor: '#07090d',
              border: '1px solid #d62839',
              color: '#f23f50',
              fontFamily: 'var(--font-pixel)',
              fontSize: '11px',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              animation: 'uwoFloatBadge 0.95s steps(8, end) forwards',
            }}
          >
            -$500
          </span>
        )}
        {repoBubble && (
          <span className="px-bubble">轻点碰！这个青花瓷花瓶值 $5000！</span>
        )}
        {!repoBubble && <span className="world-hint">R.E.P.O. 护宝机器人</span>}
      </button>

      {/* 23. PEAK Summit Flag */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1562, 96, 28, 28), zIndex: peakBubble ? 38 : 18 }}
        onClick={handlePeakFlagClick}
        aria-label="PEAK 登顶旗"
      >
        <img
          src={assetUrl('assets/v3/peak_flag.png')}
          alt="PEAK 登顶旗"
          className="pixel-art"
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
            animation: peakFlutter ? 'uwoWobble 0.4s steps(4, end)' : undefined,
          }}
        />
        {peakBubble && (
          <span className="px-bubble">⛰️ PEAK 极光登顶！拉紧绳子别松手！</span>
        )}
        {!peakBubble && <span className="world-hint">PEAK 登顶旗</span>}
      </button>

      {/* =====================================================================
          ACT 5: ATTIC STUDY & BALCONY (x: 1621..2122)
         ===================================================================== */}

      {/* 23b. Attic Desk Lamp Gentle Breathing Emerald Banker Glow (verified on panorama_1x.png) */}
      <div
        aria-hidden="true"
        style={{
          ...box(1720, 127, 38, 32),
          position: 'absolute',
          pointerEvents: 'none',
          zIndex: 11,
          overflow: 'visible',
        }}
      >
        {/* Emerald-green banker shade subtle stepped breathing halo */}
        <span
          style={{
            position: 'absolute',
            left: '22%',
            top: '6%',
            width: '56%',
            height: '38%',
            background:
              'radial-gradient(ellipse at center, rgba(30, 230, 131, 0.34) 0%, rgba(20, 102, 65, 0.16) 58%, transparent 82%)',
            mixBlendMode: 'screen',
            animation: 'uwoDeskLampBreathe 3.2s steps(4, end) infinite',
          }}
        />
        {/* Soft warm-white desk cone shimmer beneath shade */}
        <span
          style={{
            position: 'absolute',
            left: '4%',
            top: '34%',
            width: '92%',
            height: '64%',
            background:
              'radial-gradient(ellipse at 50% 18%, rgba(244, 247, 251, 0.24) 0%, rgba(30, 230, 131, 0.12) 52%, transparent 80%)',
            mixBlendMode: 'screen',
            animation: 'uwoDeskLampBreathe 3.2s steps(4, end) -0.8s infinite',
          }}
        />
        {/* Tiny crisp 2px pixel highlight glint on green glass shade */}
        <span
          style={{
            position: 'absolute',
            left: '44%',
            top: '20%',
            width: '2px',
            height: '2px',
            backgroundColor: '#f4f7fb',
            boxShadow: '0 0 3px #1ee683',
            animation: 'uwoDeskLampBreathe 2.4s steps(3, end) infinite',
          }}
        />
      </div>

      {/* 23c. Roommate 朱世轩 (Fitness 💪 & Java ☕, freshly finished 考研, Attic Study) */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1660, 139, 38, 69), zIndex: zhuBubble ? 38 : 20 }}
        onClick={handleZhuClick}
        aria-label="室友 · 朱世轩（健身 & Java）"
      >
        <span
          className="sprite-shadow"
          style={{ width: '68%', left: '16%', bottom: '-1%' }}
          aria-hidden="true"
        />
        <img
          src={assetUrl('assets/v3/friend_zhushixuan.png')}
          alt="室友朱世轩"
          className={`pixel-art ${zhuBouncing ? 'anim-happy-bounce' : ''}`}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        {/* Subtle rising 16-bit Java coffee steam wisps above his white mug */}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '58%',
            top: '44%',
            width: '2px',
            height: '4px',
            backgroundColor: '#f4f7fb',
            pointerEvents: 'none',
            animation: 'uwoCocoaSteam 2.4s steps(5, end) -0.3s infinite',
          }}
        />
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '64%',
            top: '46%',
            width: '2px',
            height: '3px',
            backgroundColor: '#f23f50',
            pointerEvents: 'none',
            animation: 'uwoCocoaSteam 2.8s steps(5, end) -1.4s infinite',
          }}
        />
        {/* Crisp click sparks & floating pixel Java/Fitness tag */}
        {zhuSparksActive && (
          <span
            key={zhuSparksKey}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              overflow: 'visible',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: '52%',
                top: '-6px',
                padding: '2px 5px',
                backgroundColor: '#07090d',
                border: '1px solid #f23f50',
                color: '#f4f7fb',
                fontFamily: 'var(--font-pixel)',
                fontSize: '10px',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                animation: 'uwoFloatBadge 0.95s steps(8, end) forwards',
              }}
            >
              JAVA +1
            </span>
            <span
              style={
                {
                  '--uwo-dx': '-18px',
                  '--uwo-dy': '-22px',
                  position: 'absolute',
                  left: '26%',
                  top: '38%',
                  width: '4px',
                  height: '4px',
                  backgroundColor: '#1ee683',
                  border: '1px solid #07090d',
                  animation: 'uwoPixelBurst 0.8s steps(7, end) forwards',
                } as React.CSSProperties
              }
            />
            <span
              style={
                {
                  '--uwo-dx': '20px',
                  '--uwo-dy': '-20px',
                  position: 'absolute',
                  left: '72%',
                  top: '44%',
                  width: '4px',
                  height: '4px',
                  backgroundColor: '#f23f50',
                  border: '1px solid #07090d',
                  animation: 'uwoPixelBurst 0.85s steps(7, end) 0.06s forwards',
                } as React.CSSProperties
              }
            />
            <span
              style={
                {
                  '--uwo-dx': '0px',
                  '--uwo-dy': '-28px',
                  position: 'absolute',
                  left: '50%',
                  top: '18%',
                  width: '3px',
                  height: '3px',
                  backgroundColor: '#f4f7fb',
                  border: '1px solid #07090d',
                  animation: 'uwoPixelBurst 0.78s steps(7, end) 0.04s forwards',
                } as React.CSSProperties
              }
            />
          </span>
        )}
        {zhuBubble && (
          <span className="px-bubble" style={{ left: '78%' }}>
            {zhuBubble}
          </span>
        )}
        {!zhuBubble && <span className="world-hint">室友 · 朱世轩（健身 & Java）</span>}
      </button>

      {/* 24. Christmas Snow Globe */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1757, 145, 19, 22), zIndex: globeBubble ? 38 : 18 }}
        onClick={handleSnowGlobeClick}
        aria-label="圣诞水晶球 · 点击摇晃"
      >
        <span className="sprite-shadow" aria-hidden="true" />
        <img
          src={assetUrl('assets/v3/snow_globe.png')}
          alt="圣诞水晶球"
          className={`pixel-art ${globeShaking ? 'anim-shake' : ''}`}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
            display: 'block',
          }}
        />
        {globeSwirling && (
          <span
            key={globeSwirlKey}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '6% 12% 28% 12%',
              pointerEvents: 'none',
              overflow: 'hidden',
            }}
          >
            {GLOBE_SWIRL_FLAKES.map((fl, idx) => {
              const vars = {
                '--uwo-dx': `${fl.dx}px`,
                '--uwo-dy': `${fl.dy}px`,
              } as React.CSSProperties;
              return (
                <span
                  key={idx}
                  style={{
                    ...vars,
                    position: 'absolute',
                    left: `${fl.x}%`,
                    top: `${fl.y}%`,
                    width: `${fl.size}px`,
                    height: `${fl.size}px`,
                    backgroundColor: '#f4f7fb',
                    animation: `uwoGlobeSwirl 1.15s steps(8, end) ${fl.delay}s forwards`,
                  }}
                />
              );
            })}
          </span>
        )}
        {globeBubble && (
          <span className="px-bubble">摇晃水晶球，冬夜魔法已点亮</span>
        )}
        {!globeBubble && <span className="world-hint">圣诞水晶球 · 点击摇晃</span>}
      </button>

      {/* 25. Balcony Night Sky Fireworks */}
      <div
        style={{
          ...box(1825, 0, 297, 205),
          position: 'absolute',
          zIndex: 12,
          overflow: 'hidden',
        }}
      >
        <BalconyFireworksCanvas
          friendWish={letter.finaleWish}
          fireworksLaunched={fireworksLaunched}
          launchTrigger={salvoCount}
          onLaunchFirework={onLaunchFirework}
        />
        {fireworksLaunched === 0 && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '14%',
              left: '50%',
              transform: 'translateX(-50%)',
              pointerEvents: 'none',
              zIndex: 15,
              color: '#f4f7fb',
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(12px, 1.55vh, 16px)',
              fontWeight: 600,
              letterSpacing: '0.14em',
              whiteSpace: 'nowrap',
              textShadow: '0 2px 0 #07090d, 0 0 10px rgba(7, 9, 13, 0.95)',
              animation: 'uwoSkyPromptFade 2.6s ease-in-out infinite',
            }}
          >
            点击夜空或烟花箱，点燃圣诞烟花
          </div>
        )}
      </div>

      {/* 26. Red-and-Green Firework Crate */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1906, 164, 46, 38), zIndex: 20 }}
        onClick={handleFireworkCrateClick}
        aria-label="烟花箱 · 连发圣诞烟花"
      >
        <span
          className="px-marker red"
          style={{ top: '4%', right: '10%' }}
          aria-hidden="true"
        />
        <span className="world-hint">烟花箱 · 连发圣诞烟花</span>
      </button>

      {/* 27. Brass Telescope */}
      <button
        type="button"
        className="world-hotspot"
        style={{ ...box(1958, 122, 54, 78), zIndex: 20 }}
        onClick={() => {
          playSfx('ui_click');
          onOpenChimneyDrop();
        }}
        aria-label="望远镜 · 全屏烟囱空投"
      >
        <span
          className="px-marker"
          style={{ top: '8%', right: '16%' }}
          aria-hidden="true"
        />
        <span className="world-hint">望远镜 · 全屏烟囱空投</span>
      </button>

      {/* 28. Minimal Frameless Finale Actions in Pure Black Void Below Balcony */}
      <div
        style={{
          ...box(1930, 236, 180, 26),
          position: 'absolute',
          zIndex: 25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '10px',
        }}
      >
        <button
          type="button"
          className="px-btn crimson"
          onClick={() => {
            playSfx('ui_click');
            onOpenPosterCard();
          }}
          style={{
            padding: 'clamp(4px, 0.7vh, 7px) clamp(10px, 1.5vh, 16px)',
            fontSize: 'clamp(11px, 1.45vh, 13px)',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
          }}
        >
          纪念明信片
        </button>
        <button
          type="button"
          className="px-btn"
          onClick={() => {
            playSfx('ui_click');
            onOpenLinkGenerator();
          }}
          style={{
            padding: 'clamp(4px, 0.7vh, 7px) clamp(10px, 1.5vh, 16px)',
            fontSize: 'clamp(11px, 1.45vh, 13px)',
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
          }}
        >
          定制好友链接
        </button>
      </div>
    </>
  );
};

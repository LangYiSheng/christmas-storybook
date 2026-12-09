import { useMemo, useState } from 'react';
import type { CSSProperties, FC } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { DEFAULT_SNOWMAN_OUTFIT } from '../../data/friends';
import type {
  SnowmanAccessory,
  SnowmanArms,
  SnowmanEyes,
  SnowmanHat,
  SnowmanNose,
  SnowmanOutfit,
  SnowmanScarf,
} from '../../types';
import { PixelSnowman } from '../PixelSnowman';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface SnowmanStudioModalProps {
  outfit: SnowmanOutfit;
  onSave: (outfit: SnowmanOutfit) => void;
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

interface OptionItem<T extends string> {
  value: T;
  label: string;
  swatch?: [string, string];
  tone?: 'crimson' | 'emerald';
}

interface SnowmanPreset {
  id: string;
  label: string;
  swatch: [string, string];
  tone: 'crimson' | 'emerald';
  outfit: SnowmanOutfit;
}

const OUTFIT_PRESETS: readonly SnowmanPreset[] = [
  {
    id: 'classic_xmas',
    label: '经典红白圣诞',
    swatch: ['#d62839', '#f4f7fb'],
    tone: 'crimson',
    outfit: {
      hat: 'santa',
      scarf: 'red_stripe',
      eyes: 'happy',
      nose: 'carrot',
      arms: 'mittens',
      accessory: 'bowtie',
    },
  },
  {
    id: 'winter_headset',
    label: '冬夜潮人耳机',
    swatch: ['#f23f50', '#1ee683'],
    tone: 'crimson',
    outfit: {
      hat: 'none',
      scarf: 'valorant_pink',
      eyes: 'sunglasses',
      nose: 'chili',
      arms: 'mittens',
      accessory: 'headset',
    },
  },
  {
    id: 'emerald_king',
    label: '星光翡翠雪王',
    swatch: ['#1ee683', '#146641'],
    tone: 'emerald',
    outfit: {
      hat: 'crown',
      scarf: 'emerald_dragon',
      eyes: 'starry',
      nose: 'pinecone',
      arms: 'wand',
      accessory: 'medal',
    },
  },
];

interface SparkleParticleSpec {
  id: number;
  left: number;
  top: number;
  tx: number;
  ty: number;
  color: '#f4f7fb' | '#1ee683' | '#f23f50' | '#d62839';
  shape: 'cross' | 'pixel';
  size: number;
  delayMs: number;
  presetOnly?: boolean;
}

const SPARKLE_BURST_SPECS: readonly SparkleParticleSpec[] = [
  { id: 1, left: 18, top: 14, tx: -34, ty: -28, color: '#f4f7fb', shape: 'cross', size: 14, delayMs: 0 },
  { id: 2, left: 50, top: 5, tx: 0, ty: -38, color: '#1ee683', shape: 'cross', size: 15, delayMs: 20 },
  { id: 3, left: 82, top: 14, tx: 34, ty: -28, color: '#f23f50', shape: 'cross', size: 14, delayMs: 10 },
  { id: 4, left: 10, top: 32, tx: -42, ty: -10, color: '#1ee683', shape: 'pixel', size: 6, delayMs: 30 },
  { id: 5, left: 90, top: 32, tx: 42, ty: -10, color: '#f4f7fb', shape: 'pixel', size: 6, delayMs: 25 },
  { id: 6, left: 8, top: 52, tx: -46, ty: 4, color: '#f23f50', shape: 'cross', size: 12, delayMs: 15 },
  { id: 7, left: 92, top: 52, tx: 46, ty: 4, color: '#1ee683', shape: 'cross', size: 12, delayMs: 35 },
  { id: 8, left: 15, top: 74, tx: -34, ty: 22, color: '#f4f7fb', shape: 'pixel', size: 6, delayMs: 20 },
  { id: 9, left: 85, top: 74, tx: 34, ty: 22, color: '#d62839', shape: 'pixel', size: 6, delayMs: 40 },
  { id: 10, left: 32, top: 18, tx: -22, ty: -34, color: '#d62839', shape: 'pixel', size: 5, delayMs: 10 },
  { id: 11, left: 68, top: 18, tx: 22, ty: -34, color: '#1ee683', shape: 'pixel', size: 5, delayMs: 30 },
  { id: 12, left: 22, top: 44, tx: -38, ty: -4, color: '#f4f7fb', shape: 'cross', size: 11, delayMs: 45, presetOnly: true },
  { id: 13, left: 78, top: 44, tx: 38, ty: -4, color: '#f23f50', shape: 'cross', size: 11, delayMs: 45, presetOnly: true },
  { id: 14, left: 50, top: 82, tx: 0, ty: 26, color: '#1ee683', shape: 'cross', size: 12, delayMs: 50, presetOnly: true },
];

const HAT_OPTIONS: readonly OptionItem<SnowmanHat>[] = [
  { value: 'none', label: '无' },
  { value: 'santa', label: '圣诞帽' },
  { value: 'tophat', label: '复古礼帽' },
  { value: 'beanie', label: '圣诞毛线帽' },
  { value: 'dragon_cap', label: '翡翠针织帽', tone: 'emerald' },
  { value: 'crown', label: '圣诞王冠' },
];

const SCARF_OPTIONS: readonly OptionItem<SnowmanScarf>[] = [
  { value: 'none', label: '无' },
  { value: 'red_stripe', label: '圣诞红条纹', swatch: ['#d62839', '#f4f7fb'] },
  { value: 'emerald_dragon', label: '圣诞翡翠绿', swatch: ['#1ee683', '#0b1812'], tone: 'emerald' },
  { value: 'gold_knit', label: '红绿针织', swatch: ['#146641', '#d62839'] },
  { value: 'ice_blue', label: '冰雪蓝', swatch: ['#7cc6f5', '#f4f7fb'] },
  { value: 'valorant_pink', label: '霓虹红黑', swatch: ['#ff4655', '#10141c'] },
];

const EYES_OPTIONS: readonly OptionItem<SnowmanEyes>[] = [
  { value: 'coal', label: '黑煤球' },
  { value: 'happy', label: '眯眼笑' },
  { value: 'side_eye', label: '傲娇斜眼', tone: 'emerald' },
  { value: 'sunglasses', label: '绿光墨镜', tone: 'emerald' },
  { value: 'starry', label: '星星眼' },
];

const NOSE_OPTIONS: readonly OptionItem<SnowmanNose>[] = [
  { value: 'carrot', label: '胡萝卜' },
  { value: 'button', label: '红纽扣' },
  { value: 'pinecone', label: '松果绿', tone: 'emerald' },
  { value: 'chili', label: '小辣椒' },
];

const ARMS_OPTIONS: readonly OptionItem<SnowmanArms>[] = [
  { value: 'twigs', label: '树枝' },
  { value: 'mittens', label: '红手套' },
  { value: 'broom', label: '松枝扫把', tone: 'emerald' },
  { value: 'wand', label: '拐杖糖魔杖' },
];

const ACCESSORY_OPTIONS: readonly OptionItem<SnowmanAccessory>[] = [
  { value: 'none', label: '无' },
  { value: 'buttons', label: '煤球扣' },
  { value: 'bowtie', label: '红白领结' },
  { value: 'medal', label: '圣诞徽章', tone: 'emerald' },
  { value: 'headset', label: '电竞耳机', tone: 'emerald' },
];

interface SnowFlakeSpec {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

const STAGE_SNOWFLAKES: readonly SnowFlakeSpec[] = [
  { id: 1, left: 4, size: 4, duration: 7.4, delay: -1.2, opacity: 0.78 },
  { id: 2, left: 10, size: 3, duration: 9.2, delay: -4.1, opacity: 0.52 },
  { id: 3, left: 16, size: 5, duration: 6.5, delay: -0.7, opacity: 0.85 },
  { id: 4, left: 23, size: 3, duration: 10.1, delay: -6.4, opacity: 0.48 },
  { id: 5, left: 29, size: 4, duration: 7.8, delay: -2.9, opacity: 0.72 },
  { id: 6, left: 36, size: 6, duration: 6.1, delay: -1.8, opacity: 0.88 },
  { id: 7, left: 42, size: 3, duration: 8.9, delay: -5.3, opacity: 0.56 },
  { id: 8, left: 49, size: 4, duration: 7.1, delay: -0.4, opacity: 0.78 },
  { id: 9, left: 55, size: 5, duration: 6.4, delay: -3.5, opacity: 0.84 },
  { id: 10, left: 62, size: 3, duration: 9.6, delay: -2.6, opacity: 0.5 },
  { id: 11, left: 68, size: 4, duration: 7.5, delay: -4.8, opacity: 0.74 },
  { id: 12, left: 75, size: 5, duration: 6.7, delay: -1.5, opacity: 0.82 },
  { id: 13, left: 82, size: 4, duration: 8.2, delay: -6.1, opacity: 0.64 },
  { id: 14, left: 88, size: 3, duration: 9.4, delay: -3.1, opacity: 0.54 },
  { id: 15, left: 94, size: 5, duration: 6.9, delay: -0.9, opacity: 0.8 },
  { id: 16, left: 19, size: 4, duration: 8.6, delay: -5.7, opacity: 0.62 },
  { id: 17, left: 46, size: 3, duration: 9.8, delay: -7.2, opacity: 0.46 },
  { id: 18, left: 71, size: 6, duration: 6.3, delay: -2.2, opacity: 0.86 },
  { id: 19, left: 33, size: 4, duration: 7.9, delay: -4.4, opacity: 0.68 },
  { id: 20, left: 85, size: 4, duration: 7.2, delay: -1.9, opacity: 0.75 },
];

interface StarSpec {
  left: number;
  top: number;
  size: number;
  delay: number;
  ice?: boolean;
}

const STAGE_STARS: readonly StarSpec[] = [
  { left: 7, top: 9, size: 3, delay: 0.2 },
  { left: 15, top: 18, size: 2, delay: 1.5, ice: true },
  { left: 24, top: 7, size: 3, delay: 0.9 },
  { left: 32, top: 22, size: 2, delay: 2.2, ice: true },
  { left: 41, top: 11, size: 3, delay: 0.5 },
  { left: 52, top: 16, size: 2, delay: 1.8 },
  { left: 63, top: 8, size: 3, delay: 1.1, ice: true },
  { left: 74, top: 19, size: 2, delay: 2.5 },
  { left: 83, top: 12, size: 3, delay: 0.7 },
  { left: 91, top: 24, size: 2, delay: 1.9, ice: true },
  { left: 12, top: 32, size: 2, delay: 2.8 },
  { left: 28, top: 34, size: 2, delay: 0.4, ice: true },
  { left: 68, top: 31, size: 2, delay: 1.3 },
  { left: 88, top: 37, size: 3, delay: 2.1 },
  { left: 48, top: 28, size: 2, delay: 1.6, ice: true },
];

function pickRandom<T extends string>(arr: readonly OptionItem<T>[]): T {
  return arr[Math.floor(Math.random() * arr.length)].value;
}

function getOutfitEditorialCaption(outfit: SnowmanOutfit): {
  text: string;
  code: string;
  dot: 'emerald' | 'crimson';
} {
  if (
    outfit.eyes === 'side_eye' &&
    (outfit.hat === 'dragon_cap' || outfit.scarf === 'emerald_dragon')
  ) {
    return {
      text: '傲娇翡翠特装 · 冬夜焦点',
      code: 'EMERALD // WINTER',
      dot: 'emerald',
    };
  }
  if (outfit.scarf === 'valorant_pink' && outfit.accessory === 'headset') {
    return {
      text: '霓虹雪地五排形态',
      code: 'SQUAD // FIVE-STACK',
      dot: 'crimson',
    };
  }
  if (outfit.hat === 'crown' && outfit.arms === 'wand') {
    const isEmeraldRoyal = outfit.scarf === 'emerald_dragon' || outfit.accessory === 'medal';
    return {
      text: isEmeraldRoyal ? '星光翡翠圣诞雪王' : '冬夜星光圣诞雪王',
      code: isEmeraldRoyal ? 'EMERALD // ROYAL' : 'ROYAL // WINTER',
      dot: isEmeraldRoyal ? 'emerald' : 'crimson',
    };
  }
  if (outfit.eyes === 'sunglasses' && outfit.accessory === 'medal') {
    return {
      text: '雪地 MVP 战术雪人',
      code: 'MVP // NIGHT WATCH',
      dot: 'emerald',
    };
  }
  if (outfit.hat === 'santa' && outfit.scarf === 'red_stripe') {
    return {
      text: '经典红白圣诞雪地精灵',
      code: 'CLASSIC // NOIR XMAS',
      dot: 'crimson',
    };
  }
  if (
    outfit.hat === 'dragon_cap' ||
    outfit.scarf === 'emerald_dragon' ||
    outfit.accessory === 'medal'
  ) {
    return {
      text: '松绿冬夜限定特装',
      code: 'PINE // EDITION',
      dot: 'emerald',
    };
  }
  if (outfit.accessory === 'headset') {
    return {
      text: '语音频道雪人已就绪',
      code: 'COMMS // ONLINE',
      dot: 'emerald',
    };
  }
  if (outfit.eyes === 'side_eye') {
    return {
      text: '傲娇斜眼凝视雪夜中',
      code: 'SIDE-EYE // ACTIVE',
      dot: 'emerald',
    };
  }
  if (outfit.nose === 'chili') {
    return {
      text: '红椒抗寒 · 冬日火力拉满',
      code: 'SPICY // FROST',
      dot: 'crimson',
    };
  }
  return {
    text: '冬夜限定手工雪人',
    code: 'BESPOKE // WINTER',
    dot: 'crimson',
  };
}

function isSameOutfit(a: SnowmanOutfit, b: SnowmanOutfit): boolean {
  return (
    a.hat === b.hat &&
    a.scarf === b.scarf &&
    a.eyes === b.eyes &&
    a.nose === b.nose &&
    a.arms === b.arms &&
    a.accessory === b.accessory
  );
}

export const SnowmanStudioModal: FC<SnowmanStudioModalProps> = ({
  outfit,
  onSave,
  onClose,
  playSfx,
}) => {
  const [draft, setDraft] = useState<SnowmanOutfit>(() => ({ ...outfit }));
  const [popTick, setPopTick] = useState(0);
  const [burstKind, setBurstKind] = useState<'part' | 'preset'>('part');

  const caption = useMemo(() => getOutfitEditorialCaption(draft), [draft]);
  const hasUnsavedChanges = useMemo(() => !isSameOutfit(draft, outfit), [draft, outfit]);

  const updateField = <K extends keyof SnowmanOutfit>(key: K, value: SnowmanOutfit[K]) => {
    setDraft((prev) => {
      if (prev[key] === value) return prev;
      return { ...prev, [key]: value };
    });
    setBurstKind('part');
    setPopTick((t) => t + 1);
    playSfx('ui_click');
  };

  const handleApplyPreset = (preset: SnowmanPreset) => {
    setDraft({ ...preset.outfit });
    setBurstKind('preset');
    setPopTick((t) => t + 1);
    playSfx('globe_chime');
  };

  const handleRandomize = () => {
    let next: SnowmanOutfit;
    let attempts = 0;
    do {
      next = {
        hat: pickRandom(HAT_OPTIONS),
        scarf: pickRandom(SCARF_OPTIONS),
        eyes: pickRandom(EYES_OPTIONS),
        nose: pickRandom(NOSE_OPTIONS),
        arms: pickRandom(ARMS_OPTIONS),
        accessory: pickRandom(ACCESSORY_OPTIONS),
      };
      attempts += 1;
    } while (isSameOutfit(next, draft) && attempts < 6);
    setDraft(next);
    setBurstKind('preset');
    setPopTick((t) => t + 1);
    playSfx('ui_click');
  };

  const handleReset = () => {
    setDraft({ ...DEFAULT_SNOWMAN_OUTFIT });
    setBurstKind('part');
    setPopTick((t) => t + 1);
    playSfx('ui_click');
  };

  const handleSave = () => {
    onSave(draft);
    playSfx('ornament_unlock');
    onClose();
  };

  const renderCategoryRow = <K extends keyof SnowmanOutfit>(
    index: string,
    key: K,
    title: string,
    options: readonly OptionItem<SnowmanOutfit[K]>[]
  ) => {
    const activeOpt = options.find((opt) => opt.value === draft[key]);
    const activeTone = activeOpt?.tone ?? 'crimson';

    return (
      <section className="sm-row" key={key} aria-label={title}>
        <div className="sm-row-head">
          <div className="sm-row-label">
            <span className="sm-row-idx">{index}</span>
            <span className="sm-row-title">{title}</span>
          </div>
          {activeOpt && (
            <span
              className="sm-row-current"
              style={{
                color: activeTone === 'emerald' ? '#1ee683' : '#f4f7fb',
              }}
            >
              {activeOpt.label}
            </span>
          )}
        </div>

        <div className="sm-options">
          {options.map((opt) => {
            const active = draft[key] === opt.value;
            const isEmerald = opt.tone === 'emerald';
            const activeClass = active
              ? isEmerald
                ? ' active-emerald'
                : ' active-crimson'
              : '';

            return (
              <button
                key={opt.value}
                type="button"
                className={`sm-toggle${activeClass}`}
                aria-pressed={active}
                onClick={() => updateField(key, opt.value)}
              >
                {opt.swatch && (
                  <span
                    className="sm-swatch"
                    aria-hidden="true"
                    style={{
                      background: `linear-gradient(135deg, ${opt.swatch[0]} 0%, ${opt.swatch[0]} 52%, ${opt.swatch[1]} 52%, ${opt.swatch[1]} 100%)`,
                      borderColor:
                        active && isEmerald ? '#07090d' : 'rgba(244, 247, 251, 0.55)',
                    }}
                  />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    );
  };

  const rightSlot = (
    <div className="sm-top-actions">
      <button type="button" className="px-btn ghost sm-top-btn" onClick={handleReset}>
        恢复默认
      </button>
      <button type="button" className="px-btn crimson sm-top-btn sm-top-cta" onClick={handleSave}>
        保存并立在雪地里
      </button>
    </div>
  );

  return (
    <FullscreenShell
      title="雪人换装工坊"
      subtitle="换装将永久保留在屋外雪地里"
      accent="red"
      onClose={onClose}
      rightSlot={rightSlot}
    >
      <style>{`
        .sm-top-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .sm-top-btn {
          padding: 6px 14px;
          font-size: 13px;
          letter-spacing: 0.08em;
          border-width: 1.5px;
          border-radius: 0;
        }
        .sm-top-cta {
          padding: 6px 18px;
        }

        .sm-fullscreen {
          flex: 1;
          min-height: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: row;
          background: #07090d;
          overflow: hidden;
        }

        /* Left 52% Full-Bleed Snowy Starry Winter Stage */
        .sm-stage {
          position: relative;
          flex: 1;
          min-width: 0;
          height: 100%;
          background: #07090d;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
        }
        .sm-stage-telemetry {
          position: absolute;
          top: 22px;
          left: 28px;
          z-index: 4;
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-pixel);
          font-size: 11px;
          letter-spacing: 0.14em;
          color: rgba(244, 247, 251, 0.45);
          pointer-events: none;
        }
        .sm-stage-star {
          position: absolute;
          pointer-events: none;
          animation: smStarTwinkle 3.2s steps(2, end) infinite;
        }
        .sm-stage-moon {
          position: absolute;
          top: 34px;
          right: 40px;
          width: 36px;
          height: 36px;
          pointer-events: none;
          z-index: 1;
        }
        .sm-stage-flake {
          position: absolute;
          top: -12px;
          background: #f4f7fb;
          pointer-events: none;
          z-index: 2;
          animation-name: smSnowFall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .sm-stage-pines {
          position: absolute;
          left: 0;
          right: 0;
          bottom: max(132px, calc(50% - 148px));
          width: 100%;
          height: 112px;
          pointer-events: none;
          z-index: 1;
        }
        .sm-stage-snowhill {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          height: max(145px, calc(50% - 136px));
          pointer-events: none;
          z-index: 1;
        }
        .sm-stage-hero {
          position: relative;
          z-index: 3;
          flex: 1;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .sm-snowman-anchor {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 18px;
        }
        .sm-snowman-pop {
          position: relative;
          z-index: 2;
          filter: drop-shadow(0 10px 0 rgba(7, 9, 13, 0.14));
          animation: smSnowmanPop 0.24s steps(4, end);
        }
        .sm-snowman-shadow {
          width: 192px;
          height: 12px;
          margin-top: -8px;
          background: rgba(7, 9, 13, 0.2);
          z-index: 1;
          pointer-events: none;
        }
        .sm-caption-wrap {
          position: relative;
          z-index: 4;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          text-align: center;
        }
        .sm-caption-line {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: #07090d;
          font-family: var(--font-serif);
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.16em;
        }
        .sm-caption-dot {
          width: 8px;
          height: 8px;
          display: inline-block;
          flex-shrink: 0;
          box-shadow: 0 0 0 1.5px #07090d;
        }
        .sm-caption-meta {
          font-family: var(--font-pixel);
          font-size: 10.5px;
          letter-spacing: 0.12em;
          color: rgba(7, 9, 13, 0.62);
        }

        /* Right 48% Editorial Controls Column */
        .sm-controls {
          width: min(560px, 48vw);
          flex-shrink: 0;
          height: 100%;
          background: #07090d;
          border-left: 1px solid rgba(244, 247, 251, 0.14);
          display: flex;
          flex-direction: column;
          overflow-y: auto;
        }
        .sm-row {
          padding: 15px 28px 16px;
          border-bottom: 1px solid rgba(244, 247, 251, 0.14);
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
          justify-content: center;
        }
        .sm-row:last-child {
          border-bottom: none;
        }
        .sm-row-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
        }
        .sm-row-label {
          display: inline-flex;
          align-items: baseline;
          gap: 10px;
        }
        .sm-row-idx {
          font-family: var(--font-pixel);
          font-size: 11px;
          color: #909cb0;
          letter-spacing: 0.08em;
        }
        .sm-row-title {
          font-family: var(--font-serif);
          font-size: 14px;
          font-weight: 700;
          color: #f4f7fb;
          letter-spacing: 0.16em;
        }
        .sm-row-current {
          font-family: var(--font-serif);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          opacity: 0.85;
        }
        .sm-options {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .sm-toggle {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 12px;
          border: 1.5px solid rgba(244, 247, 251, 0.22);
          border-radius: 0;
          background: transparent;
          color: rgba(244, 247, 251, 0.86);
          font-family: var(--font-serif);
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
        }
        .sm-toggle:hover {
          border-color: rgba(244, 247, 251, 0.72);
          background: rgba(244, 247, 251, 0.08);
          color: #f4f7fb;
        }
        .sm-toggle:active {
          transform: translateY(1px);
        }
        .sm-toggle.active-crimson {
          background: #d62839;
          border-color: #d62839;
          color: #f4f7fb;
        }
        .sm-toggle.active-crimson:hover {
          background: #f23f50;
          border-color: #f23f50;
          color: #f4f7fb;
        }
        .sm-toggle.active-emerald {
          background: #1ee683;
          border-color: #1ee683;
          color: #07090d;
          font-weight: 700;
        }
        .sm-toggle.active-emerald:hover {
          background: #1ee683;
          border-color: #f4f7fb;
          color: #07090d;
        }
        .sm-swatch {
          width: 9px;
          height: 9px;
          border-radius: 0;
          border: 1px solid rgba(244, 247, 251, 0.55);
          flex-shrink: 0;
          display: inline-block;
        }
        .sm-preset-bar {
          padding: 14px 28px 15px;
          border-bottom: 1px solid rgba(244, 247, 251, 0.22);
          background: #10141c;
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: none;
        }
        .sm-preset-hint {
          font-family: var(--font-pixel);
          font-size: 10px;
          letter-spacing: 0.12em;
          color: #909cb0;
        }
        .sm-preset-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
        }
        .sm-preset-sep {
          width: 1px;
          height: 22px;
          background: rgba(244, 247, 251, 0.18);
          margin: 0 2px;
          flex-shrink: 0;
        }
        .sm-shuffle-btn {
          border-color: rgba(244, 247, 251, 0.44);
          color: #f4f7fb;
          margin-left: auto;
        }
        .sm-shuffle-btn:hover {
          border-color: #1ee683;
          background: rgba(30, 230, 131, 0.14);
          color: #1ee683;
        }

        /* Crisp 16-bit Pixel Sparkle Burst around Snowman Preview */
        .sm-sparkle-layer {
          position: absolute;
          inset: -14px;
          z-index: 6;
          pointer-events: none;
        }
        .sm-sparkle {
          position: absolute;
          transform: translate(-50%, -50%);
          animation: smPixelSparkle 0.46s steps(6, end) forwards;
          will-change: transform, opacity;
        }
        .sm-sparkle-pixel {
          display: block;
          box-shadow: 0 0 0 1px #07090d;
        }

        @keyframes smSnowFall {
          0% {
            transform: translate3d(0, -16px, 0);
          }
          50% {
            transform: translate3d(12px, 50vh, 0);
          }
          100% {
            transform: translate3d(-6px, 102vh, 0);
          }
        }
        @keyframes smStarTwinkle {
          0%, 100% { opacity: 0.28; }
          50% { opacity: 1; }
        }
        @keyframes smSnowmanPop {
          0% { transform: scale(0.95) translateY(3px); }
          50% { transform: scale(1.03) translateY(-3px); }
          100% { transform: scale(1) translateY(0); }
        }
        @keyframes smPixelSparkle {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) translate3d(0, 0, 0) scale(0.5);
          }
          22% {
            opacity: 1;
            transform: translate(-50%, -50%)
              translate3d(calc(var(--tx) * 0.35), calc(var(--ty) * 0.35), 0)
              scale(1.15);
          }
          68% {
            opacity: 0.95;
            transform: translate(-50%, -50%)
              translate3d(calc(var(--tx) * 0.85), calc(var(--ty) * 0.85), 0)
              scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) translate3d(var(--tx), var(--ty), 0) scale(0.4);
          }
        }

        @media (max-width: 900px) {
          .sm-fullscreen {
            flex-direction: column;
            overflow-y: auto;
          }
          .sm-stage {
            flex: none;
            min-height: 500px;
          }
          .sm-controls {
            width: 100%;
            height: auto;
            border-left: none;
            border-top: 1px solid rgba(244, 247, 251, 0.14);
            overflow-y: visible;
          }
          .sm-preset-bar,
          .sm-row {
            padding: 14px 18px;
          }
          .sm-preset-sep {
            display: none;
          }
          .sm-shuffle-btn {
            margin-left: 0;
          }
          .sm-top-btn {
            padding: 5px 10px;
            font-size: 12px;
          }
        }
      `}</style>

      <div className="sm-fullscreen">
        {/* Left 52% Vast Midnight Snowy Winter Stage */}
        <div className="sm-stage" aria-label="雪人换装实时舞台">
          <div className="sm-stage-telemetry" aria-hidden="true">
            <span
              style={{
                width: 6,
                height: 6,
                background: caption.dot === 'emerald' ? '#1ee683' : '#d62839',
                display: 'inline-block',
              }}
            />
            <span>{caption.code}</span>
          </div>

          {/* Twinkling 16-bit square stars */}
          {STAGE_STARS.map((star, idx) => (
            <span
              key={idx}
              className="sm-stage-star"
              aria-hidden="true"
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: star.size,
                height: star.size,
                background: star.ice ? '#b8cde4' : '#f4f7fb',
                animationDelay: `${star.delay}s`,
              }}
            />
          ))}

          {/* Crisp 16-bit pixel crescent moon (Snow White only) */}
          <svg
            className="sm-stage-moon pixel-art"
            viewBox="0 0 12 12"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            <rect x="3" y="1" width="6" height="10" fill="#f4f7fb" />
            <rect x="2" y="2" width="8" height="8" fill="#f4f7fb" />
            <rect x="1" y="3" width="10" height="6" fill="#f4f7fb" />
            <rect x="5" y="1" width="6" height="8" fill="#07090d" />
            <rect x="6" y="0" width="5" height="9" fill="#07090d" />
            <rect x="4" y="2" width="2" height="5" fill="#07090d" />
          </svg>

          {/* Falling 16-bit square snowflakes */}
          {STAGE_SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="sm-stage-flake"
              aria-hidden="true"
              style={{
                left: `${flake.left}%`,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity,
                animationDuration: `${flake.duration}s`,
                animationDelay: `${flake.delay}s`,
              }}
            />
          ))}

          {/* Crisp 16-bit snowy pine silhouettes along horizon */}
          <svg
            className="sm-stage-pines pixel-art"
            viewBox="0 0 160 40"
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {/* Left pine cluster */}
            <rect x="14" y="4" width="2" height="4" fill="#eef5fc" />
            <rect x="12" y="8" width="6" height="4" fill="#146641" />
            <rect x="10" y="12" width="10" height="2" fill="#eef5fc" />
            <rect x="9" y="14" width="12" height="6" fill="#0e3a26" />
            <rect x="7" y="20" width="16" height="2" fill="#b8cde4" />
            <rect x="6" y="22" width="18" height="18" fill="#0a291b" />

            <rect x="33" y="14" width="2" height="3" fill="#eef5fc" />
            <rect x="31" y="17" width="6" height="4" fill="#146641" />
            <rect x="29" y="21" width="10" height="2" fill="#eef5fc" />
            <rect x="28" y="23" width="12" height="17" fill="#0e3a26" />

            {/* Right pine cluster */}
            <rect x="132" y="7" width="2" height="4" fill="#eef5fc" />
            <rect x="130" y="11" width="6" height="4" fill="#146641" />
            <rect x="128" y="15" width="10" height="2" fill="#eef5fc" />
            <rect x="126" y="17" width="14" height="6" fill="#0e3a26" />
            <rect x="124" y="23" width="18" height="2" fill="#b8cde4" />
            <rect x="123" y="25" width="20" height="15" fill="#0a291b" />

            <rect x="148" y="15" width="2" height="3" fill="#eef5fc" />
            <rect x="146" y="18" width="6" height="4" fill="#146641" />
            <rect x="144" y="22" width="10" height="2" fill="#eef5fc" />
            <rect x="143" y="24" width="12" height="16" fill="#0e3a26" />
          </svg>

          {/* Crisp stepped snow ground hill (#ffffff crest + #eef5fc main snow + #b8cde4 lower drift) */}
          <svg
            className="sm-stage-snowhill pixel-art"
            viewBox="0 0 160 60"
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            <rect x="44" y="0" width="72" height="2" fill="#ffffff" />
            <rect x="24" y="2" width="112" height="2" fill="#ffffff" />
            <rect x="10" y="4" width="140" height="2" fill="#ffffff" />
            <rect x="0" y="6" width="160" height="2" fill="#ffffff" />

            <rect x="44" y="2" width="72" height="6" fill="#eef5fc" />
            <rect x="24" y="4" width="112" height="6" fill="#eef5fc" />
            <rect x="10" y="6" width="140" height="6" fill="#eef5fc" />
            <rect x="0" y="8" width="160" height="28" fill="#eef5fc" />

            <rect x="0" y="34" width="42" height="26" fill="#b8cde4" />
            <rect x="42" y="37" width="76" height="23" fill="#b8cde4" />
            <rect x="118" y="34" width="42" height="26" fill="#b8cde4" />
            <rect x="0" y="48" width="160" height="12" fill="#9fb9d6" />
          </svg>

          {/* Hero Snowman + Minimal Frameless Editorial Caption */}
          <div className="sm-stage-hero">
            <div className="sm-snowman-anchor">
              {popTick > 0 && (
                <div key={`sparkle-${popTick}`} className="sm-sparkle-layer" aria-hidden="true">
                  {SPARKLE_BURST_SPECS.filter(
                    (spark) => burstKind === 'preset' || !spark.presetOnly
                  ).map((spark) => {
                    const sparkStyle = {
                      left: `${spark.left}%`,
                      top: `${spark.top}%`,
                      animationDelay: `${spark.delayMs}ms`,
                      '--tx': `${spark.tx}px`,
                      '--ty': `${spark.ty}px`,
                    } as CSSProperties;

                    return (
                      <span key={spark.id} className="sm-sparkle" style={sparkStyle}>
                        {spark.shape === 'cross' ? (
                          <svg
                            width={spark.size}
                            height={spark.size}
                            viewBox="0 0 5 5"
                            className="pixel-art"
                            shapeRendering="crispEdges"
                            style={{ display: 'block' }}
                          >
                            <rect x="2" y="0" width="1" height="5" fill={spark.color} />
                            <rect x="0" y="2" width="5" height="1" fill={spark.color} />
                            <rect x="2" y="2" width="1" height="1" fill="#f4f7fb" />
                          </svg>
                        ) : (
                          <span
                            className="sm-sparkle-pixel"
                            style={{
                              width: spark.size,
                              height: spark.size,
                              background: spark.color,
                            }}
                          />
                        )}
                      </span>
                    );
                  })}
                </div>
              )}

              <div key={popTick} className="sm-snowman-pop">
                <PixelSnowman outfit={draft} size={290} />
              </div>
              <div className="sm-snowman-shadow" aria-hidden="true" />
            </div>

            <div className="sm-caption-wrap">
              <div className="sm-caption-line">
                <span
                  className="sm-caption-dot"
                  aria-hidden="true"
                  style={{
                    background: caption.dot === 'emerald' ? '#1ee683' : '#d62839',
                  }}
                />
                <span>{caption.text}</span>
              </div>
              <div className="sm-caption-meta">
                {hasUnsavedChanges
                  ? 'UNSAVED CHANGES · 点击右上角保存立在雪地'
                  : 'READY · 保存后解锁迷你雪人挂饰'}
              </div>
            </div>
          </div>
        </div>

        {/* Right 48% Editorial Controls Column */}
        <div className="sm-controls" aria-label="雪人装扮选项">
          {/* Sleek Hairline Row: 3 Universal One-Click Presets + Randomize */}
          <section className="sm-preset-bar" aria-label="一键套装预设">
            <div className="sm-row-head">
              <div className="sm-row-label">
                <span className="sm-row-idx">00</span>
                <span className="sm-row-title">一键套装</span>
              </div>
              <span className="sm-preset-hint">PRESETS // ONE-CLICK</span>
            </div>
            <div className="sm-preset-row">
              {OUTFIT_PRESETS.map((preset) => {
                const active = isSameOutfit(draft, preset.outfit);
                const isEmerald = preset.tone === 'emerald';
                const activeClass = active
                  ? isEmerald
                    ? ' active-emerald'
                    : ' active-crimson'
                  : '';

                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`sm-toggle${activeClass}`}
                    aria-pressed={active}
                    onClick={() => handleApplyPreset(preset)}
                  >
                    <span
                      className="sm-swatch"
                      aria-hidden="true"
                      style={{
                        background: `linear-gradient(135deg, ${preset.swatch[0]} 0%, ${preset.swatch[0]} 52%, ${preset.swatch[1]} 52%, ${preset.swatch[1]} 100%)`,
                        borderColor:
                          active && isEmerald ? '#07090d' : 'rgba(244, 247, 251, 0.55)',
                      }}
                    />
                    <span>{preset.label}</span>
                  </button>
                );
              })}

              <span className="sm-preset-sep" aria-hidden="true" />

              <button
                type="button"
                className="sm-toggle sm-shuffle-btn"
                onClick={handleRandomize}
              >
                随机整活
              </button>
            </div>
          </section>

          {renderCategoryRow('01', 'hat', '帽子', HAT_OPTIONS)}
          {renderCategoryRow('02', 'scarf', '围巾', SCARF_OPTIONS)}
          {renderCategoryRow('03', 'eyes', '眼睛', EYES_OPTIONS)}
          {renderCategoryRow('04', 'nose', '鼻子', NOSE_OPTIONS)}
          {renderCategoryRow('05', 'arms', '手臂', ARMS_OPTIONS)}
          {renderCategoryRow('06', 'accessory', '配饰', ACCESSORY_OPTIONS)}
        </div>
      </div>
    </FullscreenShell>
  );
};

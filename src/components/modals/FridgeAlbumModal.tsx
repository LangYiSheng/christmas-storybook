import { useCallback, useEffect, useState } from 'react';
import type { FC } from 'react';
import type { SfxName } from '../../audio/spatialAudio';
import { FRIDGE_MEMORIES } from '../../data/friends';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface FridgeAlbumModalProps {
  initialMemoryId?: string;
  onClose: () => void;
  playSfx: (s: SfxName) => void;
}

function findMemoryIndex(memoryId?: string): number {
  if (!memoryId) return 0;
  const idx = FRIDGE_MEMORIES.findIndex((m) => m.id === memoryId);
  return idx >= 0 ? idx : 0;
}

export const FridgeAlbumModal: FC<FridgeAlbumModalProps> = ({
  initialMemoryId,
  onClose,
  playSfx,
}) => {
  const [prevMemoryId, setPrevMemoryId] = useState(initialMemoryId);
  const [activeIndex, setActiveIndex] = useState<number>(() => findMemoryIndex(initialMemoryId));
  if (initialMemoryId !== prevMemoryId) {
    setPrevMemoryId(initialMemoryId);
    setActiveIndex(findMemoryIndex(initialMemoryId));
  }

  const [tipOpen, setTipOpen] = useState(false);

  const total = FRIDGE_MEMORIES.length;
  const current = FRIDGE_MEMORIES[activeIndex] ?? FRIDGE_MEMORIES[0];

  const handlePrev = useCallback(() => {
    playSfx('paper_open');
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [playSfx, total]);

  const handleNext = useCallback(() => {
    playSfx('paper_open');
    setActiveIndex((prev) => (prev + 1) % total);
  }, [playSfx, total]);

  const handleSelect = (idx: number) => {
    if (idx === activeIndex) return;
    playSfx('paper_open');
    setActiveIndex(idx);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrev, handleNext]);

  if (!current) return null;

  const indexCounter = (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        gap: 6,
        fontFamily: 'var(--font-pixel)',
        letterSpacing: '0.14em',
      }}
    >
      <span style={{ fontSize: 15, color: '#1ee683', fontWeight: 700 }}>
        {String(activeIndex + 1).padStart(2, '0')}
      </span>
      <span style={{ fontSize: 11, color: '#909cb0' }}>
        / {String(total).padStart(2, '0')}
      </span>
    </div>
  );

  return (
    <FullscreenShell
      title="冰箱像素回忆展"
      subtitle="一起开黑、互坑和过节的 16-bit 名场面"
      accent="green"
      onClose={onClose}
      rightSlot={indexCounter}
    >
      <style>{`
        .darkroom-stage {
          flex: 1;
          min-height: 100%;
          width: 100%;
          background: #07090d;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(24px, 5vh, 52px) clamp(16px, 4vw, 48px);
        }
        .darkroom-layout {
          width: 100%;
          max-width: 1200px;
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.85fr);
          gap: clamp(28px, 4.5vw, 68px);
          align-items: center;
        }
        .darkroom-art-rail {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: clamp(10px, 2.2vw, 28px);
        }
        .darkroom-arrow {
          width: clamp(44px, 5vw, 64px);
          height: clamp(88px, 16vh, 140px);
          background: transparent;
          border: none;
          border-top: 1px solid rgba(244, 247, 251, 0.16);
          border-bottom: 1px solid rgba(244, 247, 251, 0.16);
          color: rgba(244, 247, 251, 0.72);
          font-family: var(--font-pixel);
          font-size: 20px;
          cursor: pointer;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
        }
        .darkroom-arrow:hover {
          color: #f4f7fb;
          border-color: #1ee683;
          background: rgba(244, 247, 251, 0.04);
        }
        .darkroom-arrow:active {
          color: #1ee683;
        }
        .darkroom-num-btn {
          background: transparent;
          border: none;
          border-top: 2px solid transparent;
          padding: 10px 4px 6px;
          cursor: pointer;
          font-family: var(--font-pixel);
          font-size: 13px;
          letter-spacing: 0.14em;
          transition: color 0.14s ease, border-color 0.14s ease;
        }
        .darkroom-num-btn:hover {
          color: #f4f7fb !important;
        }
        @media (max-width: 920px) {
          .darkroom-layout {
            grid-template-columns: minmax(0, 1fr);
            gap: 30px;
          }
          .darkroom-arrow {
            width: 40px;
            height: 76px;
            font-size: 17px;
          }
        }
      `}</style>

      <div className="darkroom-stage">
        <div className="darkroom-layout">
          {/* LEFT / CENTER: Darkroom Artwork Flanked by Minimalist Arrows */}
          <div className="darkroom-art-rail">
            <button
              type="button"
              className="darkroom-arrow"
              onClick={handlePrev}
              aria-label="上一张像素回忆"
            >
              ←
            </button>

            <figure
              key={current.id}
              style={{
                position: 'relative',
                margin: 0,
                padding: 10,
                background: '#f4f7fb',
                borderRadius: 0,
                width: 'min(420px, 56vh, 66vw)',
                maxWidth: '100%',
                boxShadow: '0 26px 72px rgba(0, 0, 0, 0.85)',
              }}
            >
              {/* Tiny Square Pixel Magnet Dot Pinned at Top Center */}
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: -7,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 14,
                  height: 14,
                  background: current.magnetColor,
                  border: '2px solid #07090d',
                  display: 'block',
                  zIndex: 4,
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: 2,
                    left: 2,
                    width: 3,
                    height: 3,
                    background: '#f4f7fb',
                    opacity: 0.85,
                  }}
                />
              </span>

              {/* Crisp 1:1 16-bit Pixel Artwork */}
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1 / 1',
                  background: '#07090d',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={current.image}
                  alt={current.title}
                  className="pixel-art"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </div>
            </figure>

            <button
              type="button"
              className="darkroom-arrow"
              onClick={handleNext}
              aria-label="下一张像素回忆"
            >
              →
            </button>
          </div>

          {/* RIGHT / BELOW: Minimalist Editorial Metadata, Caption & Selector Strip */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {/* Date & Game Tag Line */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                fontFamily: 'var(--font-pixel)',
                fontSize: 11,
                letterSpacing: '0.14em',
              }}
            >
              <span style={{ color: '#1ee683' }}>{current.date}</span>
              <span style={{ color: 'rgba(244, 247, 251, 0.28)' }}>//</span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  color: '#f23f50',
                  fontFamily: 'var(--font-serif)',
                  fontWeight: 700,
                  fontSize: 12.5,
                  letterSpacing: '0.08em',
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    background: '#d62839',
                    display: 'inline-block',
                  }}
                />
                {current.tag}
              </span>
            </div>

            {/* Bold Snow-White Exhibition Title */}
            <h3
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(24px, 3vw, 32px)',
                fontWeight: 700,
                lineHeight: 1.3,
                color: '#f4f7fb',
                letterSpacing: '0.06em',
              }}
            >
              {current.title}
            </h3>

            {/* Razor-Sharp Crimson / Pine Accent Rule */}
            <div aria-hidden="true" style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ width: 32, height: 2, background: '#d62839' }} />
              <span style={{ width: 20, height: 2, background: '#1ee683' }} />
              <span style={{ flex: 1, height: 1, background: 'rgba(244, 247, 251, 0.14)' }} />
            </div>

            {/* Airy Serif Exhibition Caption */}
            <p
              style={{
                margin: 0,
                fontFamily: 'var(--font-serif)',
                fontSize: 15.5,
                lineHeight: 1.95,
                color: 'rgba(244, 247, 251, 0.84)',
                letterSpacing: '0.02em',
              }}
            >
              {current.caption}
            </p>

            {/* Horizontal Numbered Selector Strip (01 02 03 04) */}
            <div
              role="tablist"
              aria-label="选择像素回忆编号"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                paddingTop: 10,
                borderTop: '1px solid rgba(244, 247, 251, 0.14)',
              }}
            >
              {FRIDGE_MEMORIES.map((mem, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={mem.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    title={mem.title}
                    className="darkroom-num-btn"
                    onClick={() => handleSelect(idx)}
                    style={{
                      color: selected ? '#1ee683' : 'rgba(244, 247, 251, 0.4)',
                      borderTopColor: selected ? '#1ee683' : 'transparent',
                      fontWeight: selected ? 700 : 400,
                    }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}

              <span
                style={{
                  marginLeft: 'auto',
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 10,
                  letterSpacing: '0.12em',
                  color: '#909cb0',
                }}
              >
                ← / → 切换
              </span>
            </div>

            {/* Tiny Collapsible Line: Add Real Friend Photos via pixelize_photo.py */}
            <div
              style={{
                borderTop: '1px solid rgba(244, 247, 251, 0.12)',
                paddingTop: 12,
              }}
            >
              <button
                type="button"
                aria-expanded={tipOpen}
                onClick={() => {
                  playSfx('ui_click');
                  setTipOpen((prev) => !prev);
                }}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  color: '#909cb0',
                  fontFamily: 'var(--font-serif)',
                  fontSize: 12,
                  letterSpacing: '0.04em',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>
                  替换真实好友合照？运行{' '}
                  <code style={{ color: '#f4f7fb', fontFamily: 'ui-monospace, Menlo, monospace' }}>
                    python3 scripts/pixelize_photo.py
                  </code>
                </span>
                <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 10, color: '#1ee683' }}>
                  {tipOpen ? 'HIDE ▲' : 'HOW ▼'}
                </span>
              </button>

              {tipOpen && (
                <div
                  style={{
                    marginTop: 12,
                    paddingLeft: 12,
                    borderLeft: '2px solid #146641',
                    fontSize: 12,
                    lineHeight: 1.75,
                    color: '#909cb0',
                  }}
                >
                  <div>1. 在项目根目录执行像素化脚本，将真实照片转为 16-bit 像素画：</div>
                  <pre
                    style={{
                      margin: '6px 0 8px',
                      padding: '8px 10px',
                      background: '#10141c',
                      borderLeft: '2px solid #1ee683',
                      color: '#1ee683',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                      fontSize: 11.5,
                      overflowX: 'auto',
                      userSelect: 'text',
                      WebkitUserSelect: 'text',
                    }}
                  >
                    python3 scripts/pixelize_photo.py photo.jpg public/assets/v3/mem_custom.png
                  </pre>
                  <div>
                    2. 在 <code style={{ color: '#f4f7fb' }}>src/data/friends.ts</code> 的{' '}
                    <code style={{ color: '#f4f7fb' }}>FRIDGE_MEMORIES</code> 中更新{' '}
                    <code style={{ color: '#1ee683' }}>image</code>、标题与文案即可。
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </FullscreenShell>
  );
};

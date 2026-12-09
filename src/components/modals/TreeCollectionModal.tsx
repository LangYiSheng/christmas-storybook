import type { FC } from 'react';
import { ORNAMENTS } from '../../data/friends';
import type { OrnamentId } from '../../types';
import { PixelOrnamentGlyph } from '../CollectibleTree';
import { FullscreenShell } from '../fullscreen/FullscreenShell';

interface TreeCollectionModalProps {
  unlockedOrnaments: OrnamentId[];
  onClose: () => void;
  onJumpToAct: (act: number) => void;
  onOpenPosterCard: () => void;
}

const ACT_LABELS: Record<number, string> = {
  1: 'ACT 01 · 室外雪地',
  2: 'ACT 02 · 温暖客厅',
  3: 'ACT 03 · 香气厨房',
  4: 'ACT 04 · 圣诞电竞房',
  5: 'ACT 05 · 观星阳台',
};

const ORNAMENT_BADGE_ACCENT: Record<OrnamentId, string> = {
  snowman: '#f4f7fb',
  snowflake: '#f4f7fb',
  cat_dog: '#d62839',
  gingerbread: '#d62839',
  gamepad: '#1ee683',
  reindeer_bell: '#1ee683',
  firework_star: '#d62839',
};

const ORNAMENT_BADGE_BG: Record<OrnamentId, '#07090d' | '#d62839' | '#146641' | '#f4f7fb'> = {
  snowman: '#07090d',
  snowflake: '#146641',
  cat_dog: '#d62839',
  gingerbread: '#d62839',
  gamepad: '#146641',
  reindeer_bell: '#f4f7fb',
  firework_star: '#d62839',
};

export const TreeCollectionModal: FC<TreeCollectionModalProps> = ({
  unlockedOrnaments,
  onClose,
  onJumpToAct,
  onOpenPosterCard,
}) => {
  const unlockedCount = unlockedOrnaments.length;
  const totalCount = ORNAMENTS.length;
  const allCollected = unlockedCount === totalCount;
  const progressPct = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  const posterBtn = (
    <button
      type="button"
      className="px-btn crimson"
      style={{ padding: '6px 14px', fontSize: 12.5, letterSpacing: '0.08em' }}
      onClick={() => {
        onClose();
        onOpenPosterCard();
      }}
    >
      生成纪念明信片 →
    </button>
  );

  return (
    <FullscreenShell
      title="大圣诞树 · 全屋收集录"
      subtitle={
        allCollected
          ? '全部 7 枚限定挂饰已点亮 · 圣诞树顶星完全激活'
          : `已点亮 ${unlockedCount} / ${totalCount} 枚挂饰 · 探索各个房间解锁全套圣诞记忆`
      }
      accent="green"
      onClose={onClose}
      rightSlot={posterBtn}
    >
      <style>{`
        .tree-index-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          column-gap: clamp(32px, 5vw, 68px);
        }
        .tree-explore-link {
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(244, 247, 251, 0.32);
          padding: 2px 0;
          color: #f4f7fb;
          font-family: var(--font-serif);
          font-size: 12.5px;
          font-weight: 600;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: color 0.14s ease, border-color 0.14s ease;
        }
        .tree-explore-link:hover {
          color: #1ee683;
          border-bottom-color: #1ee683;
        }
        @media (max-width: 840px) {
          .tree-index-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>

      {/* Thin Full-Width Crimson-to-Emerald Pixel Progress Bar Along Top */}
      <div
        role="progressbar"
        aria-valuenow={unlockedCount}
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-label="圣诞树挂饰收集进度"
        style={{
          width: '100%',
          height: 3,
          background: 'rgba(244, 247, 251, 0.1)',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: 'linear-gradient(90deg, #d62839 0%, #146641 55%, #1ee683 100%)',
            transition: 'width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </div>

      {/* Main Editorial Index Canvas */}
      <div
        style={{
          flex: 1,
          width: '100%',
          background: '#07090d',
          color: '#f4f7fb',
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            width: '100%',
            margin: '0 auto',
            padding: 'clamp(28px, 5vh, 52px) clamp(20px, 4vw, 48px) 60px',
          }}
        >
          {/* Minimalist Editorial Index Masthead */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              paddingBottom: 22,
              borderBottom: '1px solid rgba(244, 247, 251, 0.24)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 'clamp(30px, 4vw, 42px)',
                  fontWeight: 700,
                  lineHeight: 1,
                  color: allCollected ? '#1ee683' : '#f4f7fb',
                  letterSpacing: '0.06em',
                }}
              >
                {String(unlockedCount).padStart(2, '0')}
                <span style={{ color: 'rgba(244, 247, 251, 0.32)', fontSize: '0.62em' }}>
                  {' '}
                  / {String(totalCount).padStart(2, '0')}
                </span>
              </span>
              <span
                style={{
                  fontFamily: 'var(--font-pixel)',
                  fontSize: 11,
                  letterSpacing: '0.16em',
                  color: allCollected ? '#1ee683' : '#d62839',
                }}
              >
                {allCollected ? 'COLLECTION COMPLETE' : 'ORNAMENT ARCHIVE'}
              </span>
            </div>

            <span
              style={{
                fontSize: 12.5,
                color: '#909cb0',
                letterSpacing: '0.04em',
              }}
            >
              {allCollected
                ? '全部 7 枚限定挂饰已挂满客厅大圣诞树，快去导出高清纪念明信片。'
                : '挂饰解锁进度自动保存在本地浏览器，刷新长卷不会丢失。'}
            </span>
          </div>

          {/* Crisp Full-Width Emerald-and-Crimson Celebration Ribbon When All 7 Collected */}
          {allCollected && (
            <div
              role="status"
              style={{
                marginTop: 22,
                marginBottom: 8,
                width: '100%',
                padding: '16px 20px',
                borderRadius: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 14,
                background:
                  'linear-gradient(90deg, rgba(20, 102, 65, 0.34) 0%, #10141c 52%, rgba(214, 40, 57, 0.28) 100%)',
                borderTop: '2px solid #1ee683',
                borderBottom: '2px solid #d62839',
                borderLeft: '6px solid #1ee683',
                borderRight: '6px solid #d62839',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-pixel), var(--font-serif)',
                  fontSize: 'clamp(12px, 1.45vw, 14px)',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  lineHeight: 1.55,
                  color: '#f4f7fb',
                }}
              >
                <span style={{ color: '#1ee683' }}>★</span>{' '}
                ALL 7 ORNAMENTS COLLECTED · 客厅大圣诞树顶星已完全点亮{' '}
                <span style={{ color: '#f23f50' }}>★</span>
              </span>

              <button
                type="button"
                className="px-btn emerald"
                style={{
                  padding: '8px 18px',
                  fontSize: 13,
                  letterSpacing: '0.1em',
                  flexShrink: 0,
                }}
                onClick={() => {
                  onClose();
                  onOpenPosterCard();
                }}
              >
                生成纪念明信片 →
              </button>
            </div>
          )}

          {/* Clean 2-Column Hairline-Divided List of All 7 Ornaments */}
          <div className="tree-index-grid">
            {ORNAMENTS.map((orn, index) => {
              const unlocked = unlockedOrnaments.includes(orn.id);
              const badgeAccent = ORNAMENT_BADGE_ACCENT[orn.id];
              const badgeBg = ORNAMENT_BADGE_BG[orn.id];
              const unlockedBorderColor =
                badgeBg === '#d62839'
                  ? '#f23f50'
                  : badgeBg === '#146641' || badgeBg === '#f4f7fb'
                    ? '#1ee683'
                    : '#f4f7fb';
              const cornerNotchColor = badgeBg === '#d62839' ? '#f4f7fb' : badgeAccent;

              return (
                <div
                  key={orn.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 18,
                    padding: '24px 0',
                    borderBottom: '1px solid rgba(244, 247, 251, 0.14)',
                  }}
                >
                  {/* Square Crisp 16-Bit Pixel Badge */}
                  <div
                    style={{
                      position: 'relative',
                      width: 50,
                      height: 50,
                      borderRadius: 0,
                      flexShrink: 0,
                      display: 'grid',
                      placeItems: 'center',
                      background: unlocked ? badgeBg : '#0c1017',
                      border: unlocked
                        ? `2px solid ${unlockedBorderColor}`
                        : '1px dashed rgba(244, 247, 251, 0.26)',
                      boxShadow: unlocked
                        ? badgeBg === '#07090d'
                          ? 'inset 0 0 0 1px rgba(244, 247, 251, 0.22)'
                          : 'inset 0 0 0 2px #07090d'
                        : 'none',
                    }}
                  >
                    {unlocked && (
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          top: -2,
                          right: -2,
                          width: 7,
                          height: 7,
                          background: cornerNotchColor,
                        }}
                      />
                    )}
                    <span
                      className="pixel-art"
                      style={{
                        width: 30,
                        height: 30,
                        display: 'block',
                        filter: unlocked
                          ? 'none'
                          : orn.id === 'reindeer_bell'
                            ? 'grayscale(1) invert(0.85) opacity(0.32)'
                            : 'grayscale(1) opacity(0.32)',
                      }}
                    >
                      <PixelOrnamentGlyph id={orn.id} />
                    </span>
                  </div>

                  {/* Ornament Details */}
                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-pixel)',
                            fontSize: 10.5,
                            letterSpacing: '0.12em',
                            color: unlocked ? badgeAccent : 'rgba(244, 247, 251, 0.32)',
                          }}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <h3
                          style={{
                            margin: 0,
                            fontFamily: 'var(--font-serif)',
                            fontSize: 16.5,
                            fontWeight: 700,
                            letterSpacing: '0.05em',
                            color: unlocked ? '#f4f7fb' : 'rgba(244, 247, 251, 0.45)',
                          }}
                        >
                          {orn.name}
                        </h3>
                      </div>

                      <span
                        style={{
                          fontFamily: 'var(--font-pixel)',
                          fontSize: 10,
                          letterSpacing: '0.12em',
                          color: unlocked ? '#1ee683' : '#909cb0',
                        }}
                      >
                        {unlocked ? '● UNLOCKED' : ACT_LABELS[orn.sourceAct]}
                      </span>
                    </div>

                    <p
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-serif)',
                        fontSize: 13.5,
                        lineHeight: 1.75,
                        color: unlocked ? 'rgba(244, 247, 251, 0.84)' : '#909cb0',
                      }}
                    >
                      {unlocked ? `「${orn.blessing}」` : `探索线索：${orn.hint}`}
                    </p>

                    {!unlocked && (
                      <div style={{ marginTop: 2 }}>
                        <button
                          type="button"
                          className="tree-explore-link"
                          onClick={() => {
                            onClose();
                            onJumpToAct(orn.sourceAct);
                          }}
                        >
                          前往探索 →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Minimalist Editorial Footer Action Row */}
          <div
            style={{
              marginTop: 36,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontFamily: 'var(--font-pixel)',
                fontSize: 11,
                letterSpacing: '0.14em',
                color: '#909cb0',
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  background: allCollected ? '#1ee683' : '#d62839',
                  display: 'inline-block',
                }}
              />
              <span>
                {allCollected
                  ? 'TREE STAR ACTIVATED · READY FOR POSTER EXPORT'
                  : 'EXPLORE ALL 5 ROOMS TO COMPLETE THE ARCHIVE'}
              </span>
            </div>

            <button
              type="button"
              className="px-btn emerald"
              onClick={() => {
                onClose();
                onOpenPosterCard();
              }}
            >
              打开圣诞雪夜纪念明信片 →
            </button>
          </div>
        </div>
      </div>
    </FullscreenShell>
  );
};

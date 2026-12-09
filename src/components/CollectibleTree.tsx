import React, { useState } from 'react';
import type { SfxName } from '../audio/spatialAudio';
import { ORNAMENTS } from '../data/friends';
import type { OrnamentId } from '../types';
import { assetUrl } from '../utils/assetUrl';

export interface CollectibleTreeProps {
  unlockedOrnaments: OrnamentId[];
  onOpenCollectionModal: () => void;
  playSfx: (s: SfxName) => void;
}

interface PixelTreeLight {
  x: number;
  y: number;
  color: '#f23f50' | '#f4f7fb' | '#1ee683';
  delay: number;
  duration: number;
}

/** Crisp 3x3 pixel fairy lights mapped inside the conical boughs of /assets/v3/christmas_tree.png */
const TREE_PIXEL_LIGHTS: readonly PixelTreeLight[] = [
  { x: 47, y: 17, color: '#f4f7fb', delay: 0.1, duration: 1.8 },
  { x: 54, y: 21, color: '#f23f50', delay: 0.6, duration: 2.2 },
  { x: 42, y: 25, color: '#1ee683', delay: 1.1, duration: 2.0 },
  { x: 58, y: 32, color: '#f4f7fb', delay: 0.3, duration: 1.9 },
  { x: 40, y: 36, color: '#f23f50', delay: 0.9, duration: 2.3 },
  { x: 51, y: 39, color: '#1ee683', delay: 1.4, duration: 1.7 },
  { x: 65, y: 40, color: '#f23f50', delay: 0.5, duration: 2.1 },
  { x: 29, y: 50, color: '#f4f7fb', delay: 1.2, duration: 2.0 },
  { x: 45, y: 51, color: '#f23f50', delay: 0.2, duration: 1.8 },
  { x: 60, y: 53, color: '#1ee683', delay: 0.8, duration: 2.2 },
  { x: 71, y: 56, color: '#f4f7fb', delay: 1.5, duration: 1.9 },
  { x: 22, y: 65, color: '#1ee683', delay: 0.4, duration: 2.1 },
  { x: 39, y: 67, color: '#f4f7fb', delay: 1.0, duration: 1.8 },
  { x: 58, y: 69, color: '#f23f50', delay: 0.7, duration: 2.3 },
  { x: 77, y: 71, color: '#1ee683', delay: 1.3, duration: 2.0 },
  { x: 27, y: 77, color: '#f23f50', delay: 0.3, duration: 2.2 },
  { x: 65, y: 78, color: '#f4f7fb', delay: 1.1, duration: 1.9 },
];

interface StarSparkle {
  dx: number;
  dy: number;
  color: '#f4f7fb' | '#f23f50' | '#1ee683';
  size: number;
  delay: number;
}

const STAR_SPARKLES: readonly StarSparkle[] = [
  { dx: -22, dy: -18, color: '#f4f7fb', size: 4, delay: 0.0 },
  { dx: 0, dy: -26, color: '#f23f50', size: 3, delay: 0.25 },
  { dx: 22, dy: -18, color: '#1ee683', size: 4, delay: 0.5 },
  { dx: 26, dy: 2, color: '#f4f7fb', size: 3, delay: 0.75 },
  { dx: 18, dy: 18, color: '#f23f50', size: 3, delay: 1.0 },
  { dx: -18, dy: 18, color: '#1ee683', size: 3, delay: 0.4 },
  { dx: -26, dy: 2, color: '#f4f7fb', size: 3, delay: 0.9 },
  { dx: 11, dy: -24, color: '#f4f7fb', size: 3, delay: 1.2 },
  { dx: -11, dy: -24, color: '#f23f50', size: 3, delay: 0.65 },
];

/** Crisp 9x9 authentic 16-bit pixel-art ornament glyphs (Zero OS emojis on tree!) */
export const PixelOrnamentGlyph: React.FC<{ id: OrnamentId }> = ({ id }) => {
  switch (id) {
    case 'snowman':
      return (
        <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
          {/* Crimson top hat */}
          <rect x="3" y="0" width="3" height="2" fill="#d62839" />
          <rect x="2" y="2" width="5" height="1" fill="#07090d" />
          {/* Snowman head */}
          <rect x="2" y="3" width="5" height="3" fill="#f4f7fb" />
          <rect x="3" y="4" width="1" height="1" fill="#07090d" />
          <rect x="5" y="4" width="1" height="1" fill="#07090d" />
          <rect x="4" y="5" width="2" height="1" fill="#f23f50" />
          {/* Emerald scarf & body */}
          <rect x="2" y="6" width="5" height="1" fill="#1ee683" />
          <rect x="1" y="7" width="7" height="2" fill="#f4f7fb" />
          <rect x="4" y="7" width="1" height="1" fill="#07090d" />
        </svg>
      );
    case 'snowflake':
      return (
        <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="0" width="1" height="9" fill="#f4f7fb" />
          <rect x="0" y="4" width="9" height="1" fill="#f4f7fb" />
          <rect x="2" y="2" width="1" height="1" fill="#1ee683" />
          <rect x="6" y="2" width="1" height="1" fill="#1ee683" />
          <rect x="2" y="6" width="1" height="1" fill="#1ee683" />
          <rect x="6" y="6" width="1" height="1" fill="#1ee683" />
          <rect x="3" y="3" width="3" height="3" fill="#f4f7fb" />
          <rect x="4" y="4" width="1" height="1" fill="#1ee683" />
        </svg>
      );
    case 'cat_dog':
      return (
        <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
          {/* Crisp snow-white heart-paw charm on crimson bauble */}
          <rect x="1" y="1" width="2" height="2" fill="#f4f7fb" />
          <rect x="6" y="1" width="2" height="2" fill="#f4f7fb" />
          <rect x="3" y="0" width="1" height="2" fill="#1ee683" />
          <rect x="5" y="0" width="1" height="2" fill="#1ee683" />
          <rect x="2" y="4" width="5" height="3" fill="#f4f7fb" />
          <rect x="3" y="3" width="3" height="1" fill="#f4f7fb" />
          <rect x="3" y="7" width="3" height="1" fill="#f4f7fb" />
          <rect x="4" y="5" width="1" height="1" fill="#d62839" />
        </svg>
      );
    case 'gingerbread':
      return (
        <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
          {/* Crisp cookie silhouette with white icing */}
          <rect x="3" y="0" width="3" height="3" fill="#f4f7fb" />
          <rect x="3" y="1" width="1" height="1" fill="#07090d" />
          <rect x="5" y="1" width="1" height="1" fill="#07090d" />
          <rect x="1" y="3" width="7" height="2" fill="#f4f7fb" />
          <rect x="3" y="5" width="3" height="2" fill="#f4f7fb" />
          <rect x="2" y="7" width="2" height="2" fill="#f4f7fb" />
          <rect x="5" y="7" width="2" height="2" fill="#f4f7fb" />
          <rect x="4" y="4" width="1" height="1" fill="#1ee683" />
          <rect x="4" y="6" width="1" height="1" fill="#d62839" />
        </svg>
      );
    case 'gamepad':
      return (
        <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="1" y="2" width="7" height="4" fill="#f4f7fb" />
          <rect x="0" y="3" width="9" height="3" fill="#f4f7fb" />
          <rect x="1" y="6" width="2" height="1" fill="#f4f7fb" />
          <rect x="6" y="6" width="2" height="1" fill="#f4f7fb" />
          {/* D-pad */}
          <rect x="2" y="3" width="1" height="3" fill="#07090d" />
          <rect x="1" y="4" width="3" height="1" fill="#07090d" />
          {/* Crimson & Emerald action buttons */}
          <rect x="6" y="3" width="1" height="1" fill="#1ee683" />
          <rect x="7" y="4" width="1" height="1" fill="#f23f50" />
        </svg>
      );
    case 'reindeer_bell':
      return (
        <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="0" width="3" height="1" fill="#d62839" />
          <rect x="2" y="1" width="5" height="1" fill="#d62839" />
          <rect x="3" y="2" width="3" height="2" fill="#07090d" />
          <rect x="2" y="4" width="5" height="2" fill="#07090d" />
          <rect x="1" y="6" width="7" height="1" fill="#07090d" />
          <rect x="3" y="3" width="1" height="2" fill="#f4f7fb" />
          <rect x="4" y="7" width="1" height="2" fill="#d62839" />
        </svg>
      );
    case 'firework_star':
      return (
        <svg viewBox="0 0 9 9" width="100%" height="100%" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="0" width="1" height="9" fill="#f4f7fb" />
          <rect x="0" y="4" width="9" height="1" fill="#f4f7fb" />
          <rect x="1" y="1" width="2" height="2" fill="#1ee683" />
          <rect x="6" y="1" width="2" height="2" fill="#f4f7fb" />
          <rect x="1" y="6" width="2" height="2" fill="#f4f7fb" />
          <rect x="6" y="6" width="2" height="2" fill="#1ee683" />
          <rect x="3" y="3" width="3" height="3" fill="#ffffff" />
        </svg>
      );
  }
};

/** Strict Noir-Christmas solid badge fill per ornament (Noir Black / Crimson / Pine Green / Snow White) */
const ORNAMENT_BADGE_BG: Record<OrnamentId, '#07090d' | '#d62839' | '#146641' | '#f4f7fb'> = {
  snowman: '#07090d',
  snowflake: '#146641',
  cat_dog: '#d62839',
  gingerbread: '#d62839',
  gamepad: '#146641',
  reindeer_bell: '#f4f7fb',
  firework_star: '#d62839',
};

const TREE_KEYFRAMES = `
@keyframes ctPixelLightTwinkle {
  0%, 100% {
    opacity: 0.25;
  }
  50% {
    opacity: 1;
  }
}

@keyframes ctStarBurst {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) translate(0px, 0px);
  }
  20% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) translate(var(--ct-dx), var(--ct-dy));
  }
}

@keyframes ctStarPulse {
  0%, 100% {
    opacity: 0.75;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.18);
  }
}
`;

export const CollectibleTree: React.FC<CollectibleTreeProps> = ({
  unlockedOrnaments,
  onOpenCollectionModal,
  playSfx,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const allCollected = unlockedOrnaments.length === ORNAMENTS.length;

  const triggerOpen = () => {
    playSfx(allCollected ? 'ornament_unlock' : 'ui_click');
    onOpenCollectionModal();
  };

  const handleInnerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerOpen();
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        userSelect: 'none',
      }}
    >
      <style>{TREE_KEYFRAMES}</style>

      {/* Ground shadow under tree barrel */}
      <div
        className="sprite-shadow"
        style={{
          left: '26%',
          right: '26%',
          bottom: '-1%',
          height: '4px',
        }}
        aria-hidden="true"
      />

      {/* Base clickable tree hotspot covering the whole tree */}
      <button
        type="button"
        className="world-hotspot"
        onClick={triggerOpen}
        onMouseEnter={() => setHoveredKey('tree')}
        onMouseLeave={() => setHoveredKey((prev) => (prev === 'tree' ? null : prev))}
        onFocus={() => setHoveredKey('tree')}
        onBlur={() => setHoveredKey((prev) => (prev === 'tree' ? null : prev))}
        aria-label={`圣诞树挂饰收集墙（已收集 ${unlockedOrnaments.length} / ${ORNAMENTS.length}）`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          zIndex: 5,
        }}
      >
        {hoveredKey === 'tree' && (
          <span
            className={allCollected ? 'world-hint green' : 'world-hint'}
            style={{
              opacity: 1,
              transform: 'translateX(-50%) translateY(0)',
            }}
          >
            圣诞树 · 挂饰收集墙（{unlockedOrnaments.length}/{ORNAMENTS.length}）
          </span>
        )}
      </button>

      {/* Authentic 16-bit v3 Christmas Tree Sprite */}
      <img
        src={assetUrl('assets/v3/christmas_tree.png')}
        alt="客厅可收集大圣诞树"
        className="pixel-art"
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
          display: 'block',
          zIndex: 6,
          filter: allCollected
            ? 'drop-shadow(0 0 6px rgba(30, 230, 131, 0.45)) drop-shadow(0 0 10px rgba(242, 63, 80, 0.35))'
            : undefined,
        }}
      />

      {/* Crisp 3px x 3px twinkling red / white / emerald pixel lights */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 10,
        }}
      >
        {TREE_PIXEL_LIGHTS.map((light, idx) => (
          <span
            key={idx}
            style={{
              position: 'absolute',
              left: `${light.x}%`,
              top: `${light.y}%`,
              width: '3px',
              height: '3px',
              backgroundColor: light.color,
              boxShadow: allCollected
                ? `0 0 0 1px #07090d, 0 0 6px ${light.color}`
                : '0 0 0 1px rgba(7, 9, 13, 0.75)',
              transform: 'translate(-50%, -50%)',
              animation: `ctPixelLightTwinkle ${light.duration}s steps(2, end) ${light.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Top Star at left: 49%, top: 5% */}
      <button
        type="button"
        onClick={handleInnerClick}
        onMouseEnter={() => setHoveredKey('star')}
        onMouseLeave={() => setHoveredKey((prev) => (prev === 'star' ? null : prev))}
        onFocus={() => setHoveredKey('star')}
        onBlur={() => setHoveredKey((prev) => (prev === 'star' ? null : prev))}
        aria-label={
          allCollected
            ? '树顶圣诞星已全部点亮，点击打开挂饰收集墙'
            : `树顶圣诞星（已集齐 ${unlockedOrnaments.length}/${ORNAMENTS.length}）`
        }
        style={{
          position: 'absolute',
          left: '49%',
          top: '5%',
          transform: 'translate(-50%, -50%)',
          width: '22%',
          height: '11%',
          minWidth: '20px',
          minHeight: '20px',
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          zIndex: hoveredKey === 'star' ? 40 : 18,
          outline: 'none',
        }}
      >
        {allCollected && (
          <>
            {/* Crisp white / crimson / emerald pixel glint frame on star */}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: '14px',
                height: '14px',
                border: '2px solid #f4f7fb',
                boxShadow: '0 0 0 2px #d62839, 0 0 10px #1ee683',
                animation: 'ctStarPulse 1.4s steps(2, end) infinite',
                pointerEvents: 'none',
              }}
            />
            {/* Animated white, crimson, and emerald pixel sparkles */}
            {STAR_SPARKLES.map((spark, idx) => {
              const cssVars = {
                '--ct-dx': `${spark.dx}px`,
                '--ct-dy': `${spark.dy}px`,
              } as React.CSSProperties;
              return (
                <span
                  key={idx}
                  aria-hidden="true"
                  style={{
                    ...cssVars,
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: `${spark.size}px`,
                    height: `${spark.size}px`,
                    backgroundColor: spark.color,
                    boxShadow: '0 0 0 1px #07090d',
                    animation: `ctStarBurst 1.5s steps(6, end) ${spark.delay}s infinite`,
                    pointerEvents: 'none',
                  }}
                />
              );
            })}
          </>
        )}

        {/* Frameless black-with-crimson/emerald-stripe star tooltip */}
        {hoveredKey === 'star' && (
          <span
            role="tooltip"
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 'calc(100% + 8px)',
              transform: 'translateX(-50%)',
              padding: '4px 9px',
              background: '#07090d',
              borderLeft: allCollected ? '3px solid #1ee683' : '3px solid #d62839',
              color: '#f4f7fb',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.05em',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              zIndex: 60,
            }}
          >
            {allCollected
              ? '全 7 枚挂饰集齐 · 树顶星辉点亮'
              : `树顶星 · 收集 ${unlockedOrnaments.length}/${ORNAMENTS.length} 枚解锁`}
          </span>
        )}
      </button>

      {/* All 7 Collectible Ornaments at treeX% / treeY% */}
      {ORNAMENTS.map((orn) => {
        const unlocked = unlockedOrnaments.includes(orn.id);
        const isHovered = hoveredKey === orn.id;
        const badgeBg = ORNAMENT_BADGE_BG[orn.id];
        const isEmerald = badgeBg === '#146641';

        return (
          <button
            key={orn.id}
            type="button"
            onClick={handleInnerClick}
            onMouseEnter={() => setHoveredKey(orn.id)}
            onMouseLeave={() => setHoveredKey((prev) => (prev === orn.id ? null : prev))}
            onFocus={() => setHoveredKey(orn.id)}
            onBlur={() => setHoveredKey((prev) => (prev === orn.id ? null : prev))}
            aria-label={unlocked ? `${orn.name}：${orn.blessing}` : `未收集：${orn.hint}`}
            style={{
              position: 'absolute',
              left: `${orn.treeX}%`,
              top: `${orn.treeY}%`,
              transform: isHovered
                ? 'translate(-50%, -50%) scale(1.16)'
                : 'translate(-50%, -50%)',
              width: unlocked ? 'clamp(20px, 2.7vh, 26px)' : '18px',
              height: unlocked ? 'clamp(20px, 2.7vh, 26px)' : '18px',
              padding: 0,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              zIndex: isHovered ? 45 : unlocked ? 22 : 16,
              transition: 'transform 0.14s steps(3, end)',
              outline: 'none',
            }}
          >
            {unlocked ? (
              <span
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  padding: '3px',
                  display: 'grid',
                  placeItems: 'center',
                  backgroundColor: badgeBg,
                  border: '2px solid #07090d',
                  boxShadow: isHovered
                    ? `0 0 0 1px ${isEmerald ? '#1ee683' : '#f4f7fb'}, 2px 2px 0 #07090d`
                    : 'inset 0 0 0 1px rgba(244, 247, 251, 0.25), 2px 2px 0 rgba(7, 9, 13, 0.85)',
                }}
              >
                {/* Tiny crisp pixel hanging pin at top of ornament */}
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '4px',
                    height: '2px',
                    backgroundColor: '#f4f7fb',
                    boxShadow: '0 0 0 1px #07090d',
                    pointerEvents: 'none',
                  }}
                />
                <PixelOrnamentGlyph id={orn.id} />
              </span>
            ) : (
              <span
                aria-hidden="true"
                style={{
                  width: '12px',
                  height: '12px',
                  border: isHovered
                    ? '1px dashed #f4f7fb'
                    : '1px dashed rgba(244, 247, 251, 0.52)',
                  backgroundColor: isHovered
                    ? 'rgba(214, 40, 57, 0.28)'
                    : 'rgba(7, 9, 13, 0.28)',
                  display: 'block',
                }}
              />
            )}

            {/* Subtle frameless black-with-crimson-stripe hover tooltip */}
            {isHovered && (
              <span
                role="tooltip"
                style={{
                  position: 'absolute',
                  left: '50%',
                  bottom: 'calc(100% + 8px)',
                  transform: 'translateX(-50%)',
                  minWidth: '148px',
                  maxWidth: '215px',
                  padding: '5px 9px',
                  background: '#07090d',
                  borderLeft: unlocked && isEmerald ? '3px solid #1ee683' : '3px solid #d62839',
                  color: '#f4f7fb',
                  fontSize: '12px',
                  lineHeight: 1.4,
                  textAlign: 'left',
                  whiteSpace: 'normal',
                  pointerEvents: 'none',
                  zIndex: 65,
                }}
              >
                {unlocked ? (
                  <>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        color: '#f4f7fb',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          width: '14px',
                          height: '14px',
                          padding: '2px',
                          backgroundColor: badgeBg,
                          border: '1px solid rgba(244, 247, 251, 0.35)',
                          display: 'inline-grid',
                          placeItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <PixelOrnamentGlyph id={orn.id} />
                      </span>
                      <span>{orn.name}</span>
                    </span>
                    <span
                      style={{
                        display: 'block',
                        marginTop: '2px',
                        fontSize: '11px',
                        color: '#909cb0',
                      }}
                    >
                      {orn.blessing}
                    </span>
                  </>
                ) : (
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#f4f7fb' }}>
                    未收集 · {orn.hint}
                  </span>
                )}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

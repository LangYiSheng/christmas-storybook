import { useEffect, useState, type CSSProperties, type FC } from 'react';
import type { ToastItem } from '../types';

export interface HudOverlayProps {
  progress: number;
  unlockedCount: number;
  totalOrnaments: number;
  muted: boolean;
  audioUnlocked: boolean;
  friendNickname: string;
  toasts: ToastItem[];
  onJumpTo: (progress: number) => void;
  onToggleMute: () => void;
  onOpenTreeModal: () => void;
  onOpenLinkGenerator: () => void;
}

function getToastModifier(accent: ToastItem['accent']): string {
  if (accent === 'emerald') return ' emerald';
  if (accent === 'ice') return ' white';
  return '';
}

export const HudOverlay: FC<HudOverlayProps> = ({
  progress,
  unlockedCount,
  totalOrnaments,
  muted,
  audioUnlocked,
  friendNickname,
  toasts,
  onJumpTo,
  onToggleMute,
  onOpenTreeModal,
  onOpenLinkGenerator,
}) => {
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(max-width: 520px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(max-width: 520px)');
    const onChange = (event: MediaQueryListEvent) => {
      setIsCompact(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
    };
  }, []);

  const clampedProgress = Math.max(0, Math.min(1, progress));
  const showHairline = clampedProgress > 0.04;
  const showCornerNav = clampedProgress >= 0.04;
  const allCollected = totalOrnaments > 0 && unlockedCount >= totalOrnaments;
  const trimmedName = friendNickname.trim();
  const audioLabel = !audioUnlocked ? '点击开启空间音效' : muted ? '取消静音' : '静音';

  const navBtnStyle: CSSProperties = isCompact
    ? {
        whiteSpace: 'nowrap',
        flexShrink: 0,
        fontSize: '11px',
        letterSpacing: '0.02em',
        gap: '3px',
        padding: '3px 1px',
      }
    : {
        whiteSpace: 'nowrap',
        flexShrink: 0,
      };

  return (
    <>
      {/* Top-Edge 2px Hairline Scroll Progress Bar (hidden during opening snow) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '2px',
          pointerEvents: 'none',
          zIndex: 330,
          background: 'rgba(244, 247, 251, 0.08)',
          opacity: showHairline ? 1 : 0,
          transition: 'opacity 0.45s ease',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            background:
              'linear-gradient(90deg, #d62839 0%, #f23f50 38%, #146641 74%, #1ee683 100%)',
            clipPath: `inset(0 ${((1 - clampedProgress) * 100).toFixed(2)}% 0 0)`,
            willChange: 'clip-path',
          }}
        />
      </div>

      {/* Minimal Frameless Top-Right Corner Controls (hidden during pure-black opening snow) */}
      <nav
        className="minimal-corner-nav"
        aria-label="角落控制栏"
        data-no-pan="true"
        style={{
          opacity: showCornerNav ? 1 : 0,
          pointerEvents: showCornerNav ? 'auto' : 'none',
          flexWrap: 'nowrap',
          maxWidth: isCompact ? 'calc(100vw - 20px)' : 'calc(100vw - 44px)',
          ...(isCompact
            ? {
                top: '10px',
                right: '10px',
                gap: '8px',
              }
            : {}),
        }}
      >
        {trimmedName.length > 0 && (
          <span
            title={`当前访客：${trimmedName}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: isCompact ? '4px' : '7px',
              color: 'var(--c-mist)',
              fontFamily: 'var(--font-serif)',
              fontSize: isCompact ? '11px' : '12.5px',
              letterSpacing: isCompact ? '0.02em' : '0.06em',
              maxWidth: isCompact ? '76px' : '180px',
              minWidth: 0,
              flexShrink: 1,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textShadow: '0 2px 0 var(--c-black), 0 0 8px rgba(7, 9, 13, 0.9)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: isCompact ? '4px' : '5px',
                height: isCompact ? '4px' : '5px',
                backgroundColor: '#d62839',
                flexShrink: 0,
                display: 'inline-block',
              }}
            />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {trimmedName}
            </span>
          </span>
        )}

        <button
          type="button"
          className="minimal-nav-btn"
          style={navBtnStyle}
          onClick={() => onJumpTo(0)}
          title="回到开场初雪"
        >
          ❄ 初雪
        </button>

        <button
          type="button"
          className={`minimal-nav-btn${allCollected ? ' accent-green' : ''}`}
          style={navBtnStyle}
          onClick={onOpenTreeModal}
          title="查看圣诞树挂饰收集进度"
        >
          🎄 {unlockedCount}/{totalOrnaments}
        </button>

        <button
          type="button"
          className="minimal-nav-btn"
          style={navBtnStyle}
          onClick={onOpenLinkGenerator}
          title="给朋友定制专属圣诞信"
        >
          ✉ 写信
        </button>

        <button
          type="button"
          className="minimal-nav-btn"
          style={navBtnStyle}
          onClick={onToggleMute}
          title={audioLabel}
          aria-label={audioLabel}
          aria-pressed={audioUnlocked && !muted}
        >
          {isCompact
            ? !audioUnlocked || muted
              ? '🔇'
              : '🔊'
            : !audioUnlocked || muted
              ? '🔇 静音'
              : '🔊 音效'}
        </button>
      </nav>

      {/* Crisp Sharp Noir Toast Strips (4px Crimson / Emerald / White left border) */}
      {toasts.length > 0 && (
        <div
          className="toast-stack"
          role="status"
          aria-live="polite"
          style={
            isCompact
              ? {
                  top: '44px',
                  right: '10px',
                  maxWidth: 'calc(100vw - 20px)',
                }
              : undefined
          }
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`toast-strip${getToastModifier(toast.accent)}`}
            >
              <span
                aria-hidden="true"
                style={{
                  fontSize: '18px',
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                {toast.icon}
              </span>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '13px',
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: 'var(--c-white)',
                    lineHeight: 1.35,
                  }}
                >
                  {toast.title}
                </div>
                {toast.subtitle && (
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '11.5px',
                      color: 'var(--c-mist)',
                      marginTop: '2px',
                      lineHeight: 1.35,
                    }}
                  >
                    {toast.subtitle}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default HudOverlay;

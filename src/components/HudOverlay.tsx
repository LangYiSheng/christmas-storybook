import type { FC } from 'react';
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
  const showCornerNav = progress >= 0.04;
  const allCollected = totalOrnaments > 0 && unlockedCount >= totalOrnaments;
  const trimmedName = friendNickname.trim();

  return (
    <>
      {/* Minimal Frameless Top-Right Corner Controls (hidden during pure-black opening snow) */}
      <nav
        className="minimal-corner-nav"
        aria-label="角落控制栏"
        data-no-pan="true"
        style={{
          opacity: showCornerNav ? 1 : 0,
          pointerEvents: showCornerNav ? 'auto' : 'none',
        }}
      >
        {trimmedName.length > 0 && (
          <span
            title={`当前访客：${trimmedName}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              color: 'var(--c-mist)',
              fontFamily: 'var(--font-serif)',
              fontSize: '12.5px',
              letterSpacing: '0.06em',
              maxWidth: '180px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textShadow: '0 2px 0 var(--c-black), 0 0 8px rgba(7, 9, 13, 0.9)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: '5px',
                height: '5px',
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
          onClick={() => onJumpTo(0)}
          title="回到开场初雪"
        >
          ❄ 初雪
        </button>

        <button
          type="button"
          className={`minimal-nav-btn${allCollected ? ' accent-green' : ''}`}
          onClick={onOpenTreeModal}
          title="查看圣诞树挂饰收集进度"
        >
          🎄 {unlockedCount}/{totalOrnaments}
        </button>

        <button
          type="button"
          className="minimal-nav-btn"
          onClick={onOpenLinkGenerator}
          title="给朋友定制专属圣诞信"
        >
          ✉ 写信
        </button>

        <button
          type="button"
          className="minimal-nav-btn"
          onClick={onToggleMute}
          title={!audioUnlocked ? '点击开启空间音效' : muted ? '取消静音' : '静音'}
          aria-pressed={audioUnlocked && !muted}
        >
          {!audioUnlocked || muted ? '🔇 静音' : '🔊 音效'}
        </button>
      </nav>

      {/* Crisp Sharp Noir Toast Strips (4px Crimson / Emerald / White left border) */}
      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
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

import React, { useEffect } from 'react';

interface FullscreenShellProps {
  title: string;
  subtitle?: string;
  accent?: 'red' | 'green' | 'white';
  theme?: 'dark' | 'white';
  rightSlot?: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Fullscreen 100vw x 100vh stage shell for mini-games, letters, album, and keepsake poster.
 * Zero card boxes, zero earthy colors — strict Noir Christmas editorial framing.
 */
export const FullscreenShell: React.FC<FullscreenShellProps> = ({
  title,
  subtitle,
  accent = 'red',
  theme = 'dark',
  rightSlot,
  onClose,
  children,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const accentColor =
    accent === 'green'
      ? 'var(--c-emerald)'
      : accent === 'white'
        ? 'var(--c-white)'
        : 'var(--c-red)';

  return (
    <div
      className={`fs-stage${theme === 'white' ? ' theme-white' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      <style>{`
        .fs-stage .fs-topbar-left {
          display: flex;
          align-items: center;
          gap: 22px;
          min-width: 0;
          flex: 1 1 auto;
          overflow: hidden;
        }
        .fs-stage .fs-back-btn {
          flex-shrink: 0;
          white-space: nowrap;
        }
        .fs-stage .fs-back-esc {
          font-family: var(--font-pixel);
          font-size: 13px;
        }
        .fs-stage .fs-back-label-mobile {
          display: none;
        }
        .fs-stage .fs-topbar-sep {
          width: 1px;
          height: 18px;
          flex-shrink: 0;
        }
        .fs-stage .fs-title-block {
          min-width: 0;
          flex: 1 1 auto;
          overflow: hidden;
        }
        .fs-stage .fs-accent-dot {
          width: 8px;
          height: 8px;
          display: inline-block;
          flex-shrink: 0;
        }
        .fs-stage .fs-title {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
        }
        .fs-stage .fs-subtitle {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
        }
        .fs-stage .fs-topbar-right {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 16px;
          flex-shrink: 0;
        }
        @media (max-width: 720px) {
          .fs-stage .fs-topbar {
            height: 48px;
            padding: 0 12px;
            gap: 8px;
            flex-wrap: nowrap;
            overflow: hidden;
          }
          .fs-stage .fs-topbar-left {
            gap: 8px;
          }
          .fs-stage .fs-back-btn {
            gap: 4px;
            padding: 4px 0;
            font-size: 12.5px;
            letter-spacing: 0.04em;
          }
          .fs-stage .fs-back-esc,
          .fs-stage .fs-back-label-desktop {
            display: none;
          }
          .fs-stage .fs-back-label-mobile {
            display: inline-flex;
            align-items: center;
            gap: 3px;
            white-space: nowrap;
          }
          .fs-stage .fs-topbar-sep {
            height: 14px;
          }
          .fs-stage .fs-title-block {
            align-items: center;
            gap: 6px;
          }
          .fs-stage .fs-accent-dot {
            width: 6px;
            height: 6px;
          }
          .fs-stage .fs-title {
            font-size: 13.5px;
            letter-spacing: 0.05em;
            line-height: 1.2;
          }
          .fs-stage .fs-subtitle {
            display: none;
          }
          .fs-stage .fs-topbar-right {
            gap: 8px;
            flex: 0 1 auto;
            min-width: 0;
            max-width: 64%;
            overflow-x: auto;
            overflow-y: hidden;
            flex-wrap: nowrap;
            white-space: nowrap;
          }
          .fs-stage .fs-topbar-right > * {
            flex-shrink: 0;
            flex-wrap: nowrap;
          }
          .fs-stage .fs-topbar-right .px-btn {
            padding: 4px 9px !important;
            font-size: 11.5px !important;
            letter-spacing: 0.04em !important;
            line-height: 1.2 !important;
            white-space: nowrap !important;
          }
        }
        @media (max-width: 420px) {
          .fs-stage .fs-topbar {
            padding: 0 10px;
            gap: 6px;
          }
          .fs-stage .fs-topbar-left {
            gap: 6px;
          }
          .fs-stage .fs-back-btn {
            font-size: 12px;
          }
          .fs-stage .fs-title {
            font-size: 13px;
            letter-spacing: 0.04em;
          }
        }
      `}</style>

      <header className="fs-topbar">
        <div className="fs-topbar-left">
          <button
            type="button"
            className="fs-back-btn"
            onClick={onClose}
            aria-label="返回长卷"
          >
            <span className="fs-back-esc" aria-hidden="true">
              ← ESC
            </span>
            <span className="fs-back-label-desktop">返回小屋</span>
            <span className="fs-back-label-mobile" aria-hidden="true">
              ← 返回
            </span>
          </button>

          <span
            className="fs-topbar-sep"
            aria-hidden="true"
            style={{
              background:
                theme === 'white' ? 'rgba(7, 9, 13, 0.2)' : 'rgba(244, 247, 251, 0.2)',
            }}
          />

          <div className="fs-title-block">
            <span
              className="fs-accent-dot"
              aria-hidden="true"
              style={{ background: accentColor }}
            />
            <h2 className="fs-title">{title}</h2>
            {subtitle && <p className="fs-subtitle">{subtitle}</p>}
          </div>
        </div>

        {rightSlot && <div className="fs-topbar-right">{rightSlot}</div>}
      </header>

      <div className="fs-content">{children}</div>
    </div>
  );
};

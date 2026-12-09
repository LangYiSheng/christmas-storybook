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
      <header className="fs-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, minWidth: 0 }}>
          <button
            type="button"
            className="fs-back-btn"
            onClick={onClose}
            aria-label="返回长卷"
          >
            <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 13 }}>← ESC</span>
            <span>返回小屋</span>
          </button>

          <span
            aria-hidden="true"
            style={{
              width: 1,
              height: 18,
              background:
                theme === 'white' ? 'rgba(7, 9, 13, 0.2)' : 'rgba(244, 247, 251, 0.2)',
            }}
          />

          <div className="fs-title-block">
            <span
              aria-hidden="true"
              style={{
                width: 8,
                height: 8,
                background: accentColor,
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <h2 className="fs-title">{title}</h2>
            {subtitle && <p className="fs-subtitle">{subtitle}</p>}
          </div>
        </div>

        {rightSlot && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
            {rightSlot}
          </div>
        )}
      </header>

      <div className="fs-content">{children}</div>
    </div>
  );
};

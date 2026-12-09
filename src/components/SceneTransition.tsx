import React from 'react';

export type TransitionKind = 'iris' | 'curtain' | 'scanline';

interface SceneTransitionProps {
  active: boolean;
  phase: 'idle' | 'in' | 'out';
  kind: TransitionKind;
  label?: string;
}

/**
 * Fullscreen cinematic pixel transition bridging the horizontal scroll world
 * and fullscreen mini-games / letter / album stages.
 */
export const SceneTransition: React.FC<SceneTransitionProps> = ({
  active,
  phase,
  kind,
  label,
}) => {
  if (!active || phase === 'idle') return null;

  const phaseClass = phase === 'in' ? 'phase-in' : 'phase-out';

  return (
    <div className="scene-transition-layer" aria-hidden="true">
      {kind === 'iris' && <div className={`trans-iris-ring ${phaseClass}`} />}
      {kind === 'curtain' && <div className={`trans-curtain ${phaseClass}`} />}
      {kind === 'scanline' && <div className={`trans-scanline ${phaseClass}`} />}

      {label && (
        <div
          className="trans-center-stamp"
          style={{
            opacity: phase === 'in' ? 1 : 0,
            transition: 'opacity 0.16s ease',
          }}
        >
          <span
            style={{
              width: 28,
              height: 2,
              background: kind === 'scanline' ? 'var(--c-emerald)' : 'var(--c-red)',
            }}
          />
          <span>{label}</span>
          <span
            style={{
              width: 28,
              height: 2,
              background: kind === 'scanline' ? 'var(--c-emerald)' : 'var(--c-green)',
            }}
          />
        </div>
      )}
    </div>
  );
};

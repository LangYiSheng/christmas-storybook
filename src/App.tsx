import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { spatialAudio, type SfxName } from './audio/spatialAudio';
import { HudOverlay } from './components/HudOverlay';
import { ParallaxWorld } from './components/ParallaxWorld';
import { SceneTransition, type TransitionKind } from './components/SceneTransition';
import { AimLabModal } from './components/modals/AimLabModal';
import { ChimneyDropModal } from './components/modals/ChimneyDropModal';
import { FridgeAlbumModal } from './components/modals/FridgeAlbumModal';
import { GingerbreadModal } from './components/modals/GingerbreadModal';
import { LetterModal } from './components/modals/LetterModal';
import { PosterCardModal } from './components/modals/PosterCardModal';
import { SnowballFightModal } from './components/modals/SnowballFightModal';
import { SnowmanStudioModal } from './components/modals/SnowmanStudioModal';
import { TreeCollectionModal } from './components/modals/TreeCollectionModal';
import { UnifiedWorldOverlays } from './components/world/UnifiedWorldOverlays';
import { ORNAMENTS, resolveActiveFriendLetter } from './data/friends';
import { useStoryState } from './state/useStoryState';
import type { ModalType, OrnamentId, ToastItem } from './types';
import { assetUrl } from './utils/assetUrl';

/**
 * Exact normalized scroll coordinates for jumping from the Tree Collection clues
 * onto each act inside the unified 2122x270 panorama (after 100vw intro).
 */
const ACT_JUMP_PROGRESS: Record<number, number> = {
  0: 0,
  1: 0.21,
  2: 0.42,
  3: 0.61,
  4: 0.80,
  5: 1.0,
};

interface TransitionMeta {
  kind: TransitionKind;
  label: string;
}

const MODAL_TRANSITIONS: Record<Exclude<ModalType, null>, TransitionMeta> = {
  snowman_studio: { kind: 'iris', label: 'SNOWMAN STUDIO' },
  snowball_fight: { kind: 'curtain', label: 'SNOWBALL FIGHT' },
  letter: { kind: 'curtain', label: 'CHRISTMAS LETTER' },
  link_generator: { kind: 'curtain', label: 'CUSTOM LINK' },
  gingerbread: { kind: 'iris', label: 'GINGERBREAD OVEN' },
  fridge_album: { kind: 'curtain', label: 'PIXEL ARCHIVE' },
  aim_lab: { kind: 'scanline', label: 'AIM LAB // 16-BIT' },
  chimney_drop: { kind: 'iris', label: 'CHIMNEY DROP' },
  tree_collection: { kind: 'curtain', label: 'ORNAMENT INDEX' },
  poster_card: { kind: 'curtain', label: 'KEEPSAKE POSTER' },
};

export function App() {
  const friendLetter = useMemo(() => resolveActiveFriendLetter(), []);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [fridgeMemoryId, setFridgeMemoryId] = useState<string | undefined>(undefined);
  const [jumpTarget, setJumpTarget] = useState<{ progress: number; nonce: number } | null>(null);
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [fireStoked, setFireStoked] = useState<boolean>(false);
  const [flashbangActive, setFlashbangActive] = useState<boolean>(false);

  // Fullscreen cinematic transition state
  const [transState, setTransState] = useState<{
    active: boolean;
    phase: 'idle' | 'in' | 'out';
    kind: TransitionKind;
    label: string;
  }>({
    active: false,
    phase: 'idle',
    kind: 'curtain',
    label: '',
  });

  const fireTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const transMidTimerRef = useRef<number | null>(null);
  const transEndTimerRef = useRef<number | null>(null);

  const pushToast = useCallback(
    (icon: string, title: string, subtitle?: string, accent: ToastItem['accent'] = 'crimson') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, icon, title, subtitle, accent }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const handleOrnamentUnlock = useCallback(
    (id: OrnamentId) => {
      const meta = ORNAMENTS.find((o) => o.id === id);
      spatialAudio.playSfx('ornament_unlock');
      if (meta) {
        pushToast(
          meta.icon,
          `解锁挂饰 · ${meta.name}`,
          '已挂上客厅大圣诞树',
          id === 'gamepad' ? 'emerald' : 'crimson'
        );
      }
    },
    [pushToast]
  );

  const {
    state,
    saveScrollProgress,
    unlockOrnament,
    setSnowmanOutfit,
    recordHighScore,
    recordPetInteraction,
    cycleBgmMode,
    markIntroComplete,
    markLetterRead,
    toggleEmeraldOverdrive,
    recordFireworkLaunch,
    markBurntGingerbread,
  } = useStoryState(handleOrnamentUnlock);

  // Restore saved horizontal scroll progress cleanly across refreshes
  const [initialProgress] = useState<number>(() => state.scrollProgress);
  const [liveProgress, setLiveProgress] = useState<number>(() => state.scrollProgress);

  const ensureAudio = useCallback(() => {
    if (!spatialAudio.isUnlocked()) {
      spatialAudio.unlock();
      spatialAudio.setBgmMode(state.bgmMode);
      spatialAudio.updateScrollProgress(liveProgress);
      setAudioUnlocked(true);
      setMuted(spatialAudio.isMuted());
    }
  }, [liveProgress, state.bgmMode]);

  useEffect(() => {
    const onFirstGesture = () => {
      if (!spatialAudio.isUnlocked()) {
        spatialAudio.unlock();
        spatialAudio.setBgmMode(state.bgmMode);
        spatialAudio.updateScrollProgress(initialProgress);
        setAudioUnlocked(true);
        setMuted(spatialAudio.isMuted());
      }
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, [state.bgmMode, initialProgress]);

  useEffect(() => {
    return () => {
      if (fireTimerRef.current) window.clearTimeout(fireTimerRef.current);
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      if (transMidTimerRef.current) window.clearTimeout(transMidTimerRef.current);
      if (transEndTimerRef.current) window.clearTimeout(transEndTimerRef.current);
    };
  }, []);

  const playSfx = useCallback(
    (sfx: SfxName) => {
      ensureAudio();
      spatialAudio.playSfx(sfx);
    },
    [ensureAudio]
  );

  const transitionToModal = useCallback((nextModal: ModalType) => {
    if (transMidTimerRef.current) window.clearTimeout(transMidTimerRef.current);
    if (transEndTimerRef.current) window.clearTimeout(transEndTimerRef.current);

    const meta: TransitionMeta =
      nextModal !== null
        ? MODAL_TRANSITIONS[nextModal]
        : { kind: 'curtain', label: 'SNOW CABIN' };

    setTransState({
      active: true,
      phase: 'in',
      kind: meta.kind,
      label: meta.label,
    });

    transMidTimerRef.current = window.setTimeout(() => {
      setActiveModal(nextModal);
      setTransState((prev) => ({ ...prev, phase: 'out' }));
    }, 260);

    transEndTimerRef.current = window.setTimeout(() => {
      setTransState((prev) => ({ ...prev, active: false, phase: 'idle' }));
    }, 540);
  }, []);

  const handleProgressChange = useCallback(
    (progress: number) => {
      setLiveProgress(progress);
      saveScrollProgress(progress);
      if (spatialAudio.isUnlocked()) {
        spatialAudio.updateScrollProgress(progress);
      }
    },
    [saveScrollProgress]
  );

  const handleJumpTo = useCallback((progress: number) => {
    setJumpTarget({ progress, nonce: Date.now() + Math.random() });
  }, []);

  const handleJumpToAct = useCallback(
    (act: number) => {
      const target = ACT_JUMP_PROGRESS[act] ?? 0;
      handleJumpTo(target);
    },
    [handleJumpTo]
  );

  const handleToggleMute = useCallback(() => {
    if (!spatialAudio.isUnlocked()) {
      ensureAudio();
      pushToast('🔊', '空间感音效已开启', '穿行房间时聆听寒风、壁炉与八音盒渐变', 'emerald');
      return;
    }
    const nextMuted = spatialAudio.toggleMute();
    setMuted(nextMuted);
  }, [ensureAudio, pushToast]);

  const handleStokeFire = useCallback(() => {
    setFireStoked(true);
    if (fireTimerRef.current) window.clearTimeout(fireTimerRef.current);
    fireTimerRef.current = window.setTimeout(() => setFireStoked(false), 4500);
  }, []);

  const handleCycleBgm = useCallback(() => {
    ensureAudio();
    const next = cycleBgmMode();
    spatialAudio.setBgmMode(next);
  }, [cycleBgmMode, ensureAudio]);

  const handleTriggerFlashbang = useCallback(() => {
    playSfx('flashbang');
    setFlashbangActive(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setFlashbangActive(false);
    }, 1850);
  }, [playSfx]);

  return (
    <main className="world-viewport">
      <h1
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        圣诞雪夜长卷 · 16-Bit 复古像素互动绘本
      </h1>

      <ParallaxWorld
        initialProgress={initialProgress}
        modalOpen={activeModal !== null || transState.active}
        jumpTarget={jumpTarget}
        hasCompletedIntro={state.hasCompletedIntro}
        audioUnlocked={audioUnlocked}
        emeraldOverdrive={state.emeraldOverdrive}
        fireStoked={fireStoked}
        onProgressChange={handleProgressChange}
        onIntroReady={markIntroComplete}
        onEnableAudio={handleToggleMute}
        worldOverlays={
          <UnifiedWorldOverlays
            snowmanOutfit={state.snowmanOutfit}
            letter={friendLetter}
            letterRead={state.letterRead}
            unlockedOrnaments={state.unlockedOrnaments}
            bgmMode={state.bgmMode}
            fireStoked={fireStoked}
            emeraldOverdrive={state.emeraldOverdrive}
            fireworksLaunched={state.fireworksLaunched}
            onOpenMailbox={() => {
              markLetterRead();
              transitionToModal('letter');
            }}
            onOpenSnowmanStudio={() => transitionToModal('snowman_studio')}
            onOpenSnowballFight={() => transitionToModal('snowball_fight')}
            onStokeFire={handleStokeFire}
            onCycleBgm={handleCycleBgm}
            onPetCat={() => recordPetInteraction('cat')}
            onPetDog={() => recordPetInteraction('dog')}
            onOpenTreeCollection={() => transitionToModal('tree_collection')}
            onOpenOven={() => transitionToModal('gingerbread')}
            onOpenFridge={(memId) => {
              setFridgeMemoryId(memId);
              transitionToModal('fridge_album');
            }}
            onToggleEmerald={toggleEmeraldOverdrive}
            onOpenAimLab={() => transitionToModal('aim_lab')}
            onTriggerFlashbang={handleTriggerFlashbang}
            onOpenChimneyDrop={() => transitionToModal('chimney_drop')}
            onLaunchFirework={recordFireworkLaunch}
            onOpenPosterCard={() => transitionToModal('poster_card')}
            onOpenLinkGenerator={() => transitionToModal('link_generator')}
            playSfx={playSfx}
          />
        }
      />

      {/* Minimal Frameless Corner Controls & Sharp Toasts (Zero Bottom Bar) */}
      {activeModal === null && (
        <HudOverlay
          progress={liveProgress}
          unlockedCount={state.unlockedOrnaments.length}
          totalOrnaments={ORNAMENTS.length}
          muted={muted}
          audioUnlocked={audioUnlocked}
          friendNickname={friendLetter.nickname}
          toasts={toasts}
          onJumpTo={handleJumpTo}
          onToggleMute={handleToggleMute}
          onOpenTreeModal={() => transitionToModal('tree_collection')}
          onOpenLinkGenerator={() => transitionToModal('link_generator')}
        />
      )}

      {/* CS2 Comedic Flashbang Blind Overlay */}
      {flashbangActive && (
        <div className="flashbang-overlay" aria-live="polite">
          <img
            src={assetUrl('assets/v3/white_dog.png')}
            alt="很一bamn斜眼白狗"
            className="pixel-art"
            style={{ width: 136, height: 'auto' }}
          />
          <div className="flashbang-caption">谁丢的白？！闪瞎啦太很一般了！！</div>
        </div>
      )}

      {/* ===== FULLSCREEN CINEMATIC STAGES ===== */}
      {activeModal === 'letter' && (
        <LetterModal
          letter={friendLetter}
          initialMode="read"
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'link_generator' && (
        <LetterModal
          letter={friendLetter}
          initialMode="generator"
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'snowman_studio' && (
        <SnowmanStudioModal
          outfit={state.snowmanOutfit}
          onSave={(outfit) => {
            setSnowmanOutfit(outfit);
            pushToast('☃️', '雪人换装已保存', '你的专属雪人已立在屋外雪地里', 'emerald');
          }}
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'snowball_fight' && (
        <SnowballFightModal
          highScore={state.highScores.snowball}
          onFinish={(score, unlocked) => {
            recordHighScore('snowball', score);
            if (unlocked) unlockOrnament('snowflake');
          }}
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'gingerbread' && (
        <GingerbreadModal
          highScore={state.highScores.gingerbread}
          onFinish={(score, perfect, burnt) => {
            recordHighScore('gingerbread', score);
            if (perfect) unlockOrnament('gingerbread');
            if (burnt) {
              markBurntGingerbread();
              pushToast('🖤', '解锁搞笑彩蛋 · 黑炭姜饼人', '烤箱冒出一阵可疑的黑烟…', 'crimson');
            }
          }}
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'fridge_album' && (
        <FridgeAlbumModal
          initialMemoryId={fridgeMemoryId}
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'aim_lab' && (
        <AimLabModal
          highScore={state.highScores.aimLab}
          onFinish={(score, unlocked) => {
            recordHighScore('aimLab', score);
            if (unlocked) unlockOrnament('gamepad');
          }}
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'chimney_drop' && (
        <ChimneyDropModal
          highScore={state.highScores.chimney}
          onFinish={(_delivered, score, unlocked) => {
            recordHighScore('chimney', score);
            if (unlocked) unlockOrnament('reindeer_bell');
          }}
          onClose={() => transitionToModal(null)}
          playSfx={playSfx}
        />
      )}

      {activeModal === 'tree_collection' && (
        <TreeCollectionModal
          unlockedOrnaments={state.unlockedOrnaments}
          onClose={() => transitionToModal(null)}
          onJumpToAct={(act) => {
            transitionToModal(null);
            window.setTimeout(() => handleJumpToAct(act), 280);
          }}
          onOpenPosterCard={() => transitionToModal('poster_card')}
        />
      )}

      {activeModal === 'poster_card' && (
        <PosterCardModal
          letter={friendLetter}
          state={state}
          onClose={() => transitionToModal(null)}
          onOpenGenerator={() => transitionToModal('link_generator')}
          playSfx={playSfx}
        />
      )}

      {/* Fullscreen Iris / Curtain / Scanline Cinematic Wipe Overlay */}
      <SceneTransition
        active={transState.active}
        phase={transState.phase}
        kind={transState.kind}
        label={transState.label}
      />
    </main>
  );
}

export default App;

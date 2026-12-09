import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SNOWMAN_OUTFIT } from '../data/friends';
import type { BgmMode, HighScores, OrnamentId, SnowmanOutfit, StoryState } from '../types';

const STORAGE_KEY = 'xmas_storybook_pixel_v2';

const INITIAL_STATE: StoryState = {
  scrollProgress: 0,
  hasCompletedIntro: false,
  snowmanOutfit: DEFAULT_SNOWMAN_OUTFIT,
  unlockedOrnaments: [],
  highScores: {
    snowball: 0,
    gingerbread: 0,
    aimLab: 0,
    chimney: 0,
  },
  petCounts: {
    cat: 0,
    dog: 0,
  },
  bgmMode: 'musicbox',
  letterRead: false,
  fireworksLaunched: 0,
  emeraldOverdrive: false,
  burntGingerbreadSeen: false,
};

function loadInitialState(): StoryState {
  if (typeof window === 'undefined') return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<StoryState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      snowmanOutfit: {
        ...DEFAULT_SNOWMAN_OUTFIT,
        ...(parsed.snowmanOutfit || {}),
      },
      highScores: {
        ...INITIAL_STATE.highScores,
        ...(parsed.highScores || {}),
      },
      petCounts: {
        ...INITIAL_STATE.petCounts,
        ...(parsed.petCounts || {}),
      },
      unlockedOrnaments: Array.isArray(parsed.unlockedOrnaments)
        ? parsed.unlockedOrnaments
        : [],
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useStoryState(onOrnamentUnlock?: (id: OrnamentId) => void) {
  const [state, setState] = useState<StoryState>(loadInitialState);
  const stateRef = useRef<StoryState>(state);
  const scrollProgressRef = useRef<number>(state.scrollProgress);

  const persistMerged = useCallback((nextState: StoryState, progress: number) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...nextState, scrollProgress: progress })
      );
    } catch {
      // Ignore quota or privacy mode errors
    }
  }, []);

  // Save immediately when discrete gameplay state changes, preserving live scrollProgress
  useEffect(() => {
    stateRef.current = state;
    persistMerged(state, scrollProgressRef.current);
  }, [state, persistMerged]);

  // Fast throttled scroll progress persistence (avoids triggering React re-renders 60 times/sec)
  const lastScrollSaveRef = useRef<number>(0);
  const saveScrollProgress = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      scrollProgressRef.current = clamped;
      const now = performance.now();
      if (now - lastScrollSaveRef.current > 180) {
        lastScrollSaveRef.current = now;
        persistMerged(stateRef.current, clamped);
      }
    },
    [persistMerged]
  );

  // Flush final scroll position right before page reload / close
  useEffect(() => {
    const flush = () => {
      persistMerged(stateRef.current, scrollProgressRef.current);
    };
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('beforeunload', flush);
      window.removeEventListener('pagehide', flush);
    };
  }, [persistMerged]);

  const unlockOrnament = useCallback(
    (id: OrnamentId) => {
      let newlyUnlocked = false;
      setState((prev) => {
        if (prev.unlockedOrnaments.includes(id)) return prev;
        newlyUnlocked = true;
        return {
          ...prev,
          unlockedOrnaments: [...prev.unlockedOrnaments, id],
        };
      });
      if (newlyUnlocked && onOrnamentUnlock) {
        onOrnamentUnlock(id);
      }
    },
    [onOrnamentUnlock]
  );

  const setSnowmanOutfit = useCallback(
    (outfit: SnowmanOutfit) => {
      setState((prev) => ({ ...prev, snowmanOutfit: outfit }));
      unlockOrnament('snowman');
    },
    [unlockOrnament]
  );

  const recordHighScore = useCallback((game: keyof HighScores, score: number) => {
    setState((prev) => {
      if (score <= prev.highScores[game]) return prev;
      return {
        ...prev,
        highScores: { ...prev.highScores, [game]: score },
      };
    });
  }, []);

  const recordPetInteraction = useCallback(
    (pet: 'cat' | 'dog') => {
      let shouldUnlockCatDog = false;
      setState((prev) => {
        const nextCounts = {
          ...prev.petCounts,
          [pet]: prev.petCounts[pet] + 1,
        };
        if (
          nextCounts.cat >= 1 &&
          nextCounts.dog >= 1 &&
          !prev.unlockedOrnaments.includes('cat_dog')
        ) {
          shouldUnlockCatDog = true;
        }
        return {
          ...prev,
          petCounts: nextCounts,
          unlockedOrnaments: shouldUnlockCatDog
            ? [...prev.unlockedOrnaments, 'cat_dog']
            : prev.unlockedOrnaments,
        };
      });
      if (shouldUnlockCatDog && onOrnamentUnlock) {
        onOrnamentUnlock('cat_dog');
      }
    },
    [onOrnamentUnlock]
  );

  const cycleBgmMode = useCallback((): BgmMode => {
    const order: BgmMode[] = ['musicbox', 'jazz', 'ambient'];
    const current = stateRef.current.bgmMode;
    const next = order[(order.indexOf(current) + 1) % order.length];
    setState((prev) => ({ ...prev, bgmMode: next }));
    return next;
  }, []);

  const markIntroComplete = useCallback(() => {
    setState((prev) => (prev.hasCompletedIntro ? prev : { ...prev, hasCompletedIntro: true }));
  }, []);

  const markLetterRead = useCallback(() => {
    setState((prev) => (prev.letterRead ? prev : { ...prev, letterRead: true }));
  }, []);

  const toggleEmeraldOverdrive = useCallback(() => {
    setState((prev) => ({ ...prev, emeraldOverdrive: !prev.emeraldOverdrive }));
  }, []);

  const recordFireworkLaunch = useCallback(() => {
    setState((prev) => ({ ...prev, fireworksLaunched: prev.fireworksLaunched + 1 }));
    unlockOrnament('firework_star');
  }, [unlockOrnament]);

  const markBurntGingerbread = useCallback(() => {
    setState((prev) =>
      prev.burntGingerbreadSeen ? prev : { ...prev, burntGingerbreadSeen: true }
    );
  }, []);

  return {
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
  };
}

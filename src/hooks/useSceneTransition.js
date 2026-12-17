import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Reusable hook to coordinate CSS-driven scene transitions while
 * respecting the user's `prefers-reduced-motion` preference.
 *
 * @param {number} durationMs - Transition duration in milliseconds when motion is enabled.
 */
export function useSceneTransition(durationMs = 850) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'transitioning'
  const timerRef = useRef(null);

  const prefersReducedMotion = useCallback(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearPendingTimer, [clearPendingTimer]);

  const startTransition = useCallback(
    (onComplete) => {
      if (phase === 'transitioning') return;

      if (prefersReducedMotion()) {
        onComplete?.();
        return;
      }

      setPhase('transitioning');
      clearPendingTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        setPhase('idle');
        onComplete?.();
      }, durationMs);
    },
    [clearPendingTimer, durationMs, phase, prefersReducedMotion],
  );

  return {
    isTransitioning: phase === 'transitioning',
    startTransition,
  };
}

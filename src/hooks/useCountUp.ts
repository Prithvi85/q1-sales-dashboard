import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates a numeric value from its previous value (or 0 on replay)
 * to the target number using easeOutCubic.
 */
export function useCountUp(target: number, durationMs = 700, replayKey = 0): number {
  const [display, setDisplay] = useState(0);
  const prevTargetRef = useRef(0);
  const prevReplayRef = useRef(replayKey);

  useEffect(() => {
    const isReplay = prevReplayRef.current !== replayKey;
    const startVal = isReplay ? 0 : prevTargetRef.current;
    prevReplayRef.current = replayKey;
    prevTargetRef.current = target;

    if (startVal === target && !isReplay) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);
      setDisplay(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, replayKey]);

  return display;
}

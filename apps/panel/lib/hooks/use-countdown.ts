"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tracks a simple 1-second-tick countdown in seconds.
 *
 * Usage:
 *   const { remaining, start, reset } = useCountdown(120);
 *   // start(seconds) resets and begins counting down.
 */
export function useCountdown(initialSeconds = 0) {
  const [remaining, setRemaining] = useState(initialSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const start = useCallback(
    (seconds: number) => {
      clear();
      setRemaining(Math.max(0, Math.floor(seconds)));
    },
    [clear],
  );

  const reset = useCallback(() => {
    clear();
    setRemaining(0);
  }, [clear]);

  useEffect(() => {
    if (remaining <= 0) {
      clear();
      return;
    }
    intervalRef.current = setInterval(() => {
      setRemaining((s) => Math.max(0, s - 1));
    }, 1000);
    return clear;
  }, [remaining, clear]);

  return { remaining, start, reset };
}

"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * How early to refresh, relative to the stated expiry.
 *
 * The replacement request has to *land* before the old value expires, not start
 * then. A quote or proforma round trip can take a second or two on a bad
 * connection, so firing exactly at `expires_at` guarantees a window where the
 * user is looking at — and could act on — a value the server has already
 * dropped. Three seconds of lead covers a slow round trip and still leaves the
 * figures visibly settled between re-prices.
 *
 * The refresh is meant to be invisible: the caller keeps the current value on
 * screen while the replacement is in flight and swaps the numbers in when it
 * lands — no skeletons, no disabled controls. See the trade confirm screen.
 */
export const EXPIRY_REFRESH_LEAD_MS = 3000;

interface UseExpiryRefreshOptions {
  /** Override the default lead time. */
  leadMs?: number;
  /** When false the timer is not armed at all. */
  enabled?: boolean;
}

/**
 * Calls `refresh` shortly before `expiresAt` passes.
 *
 * Re-arms whenever `expiresAt` changes, which is the normal path: the refresh
 * produces a new expiry, that re-runs this effect, and the next timer is set.
 * It deliberately does NOT re-arm on its own after firing — if a refresh fails,
 * `expiresAt` is unchanged and nothing re-triggers, so a failing endpoint
 * cannot turn this into a request loop. React Query's own retry covers the
 * transient case.
 *
 * Nothing fires while the tab is hidden (no point re-pricing a screen nobody is
 * looking at); returning to the tab re-arms, and refreshes immediately if the
 * deadline passed in the meantime.
 */
export function useExpiryRefresh(
  expiresAt: string | null | undefined,
  refresh: () => void,
  { leadMs = EXPIRY_REFRESH_LEAD_MS, enabled = true }: UseExpiryRefreshOptions = {},
): void {
  // Kept in a ref so a caller passing an inline closure does not re-arm the
  // timer on every render.
  const refreshRef = useRef(refresh);
  useLayoutEffect(() => {
    refreshRef.current = refresh;
  });

  useEffect(() => {
    if (!enabled || !expiresAt) return;

    const deadline = new Date(expiresAt).getTime();
    if (Number.isNaN(deadline)) return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const arm = () => {
      clearTimeout(timer);
      if (document.visibilityState === "hidden") return;

      const delay = deadline - leadMs - Date.now();
      if (delay <= 0) {
        refreshRef.current();
        return;
      }
      // Re-enters `arm`, which re-checks visibility and fires.
      timer = setTimeout(arm, delay);
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") arm();
    };

    document.addEventListener("visibilitychange", onVisibility);
    arm();

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [expiresAt, leadMs, enabled]);
}

/** True when `expiresAt` is far enough out to still be usable for a request. */
export function isStillValid(
  expiresAt: string | null | undefined,
  leadMs = EXPIRY_REFRESH_LEAD_MS,
): boolean {
  if (!expiresAt) return false;
  const deadline = new Date(expiresAt).getTime();
  if (Number.isNaN(deadline)) return false;
  return deadline - leadMs > Date.now();
}

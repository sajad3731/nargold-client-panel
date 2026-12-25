"use client";

/**
 * Predictive-navigation prefetch helpers.
 *
 * - `useInteractionPrefetch` — returns a deduped `prefetchRoute(path)` callback
 *   for onMouseEnter / onTouchStart / onFocus on high-intent CTAs. Dedupe keeps
 *   repeated hovers from re-running router.prefetch on every mouse move.
 * - `usePrefetchOnIdle` — prefetches a fixed set of core routes once after
 *   hydration, deferred to browser idle time so it never competes with the
 *   initial render for CPU/network.
 */
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";

function isPrefetchablePath(path: string): boolean {
  // Only internal absolute paths; skip query-only hrefs and external URLs.
  return path.startsWith("/");
}

export function useInteractionPrefetch() {
  const router = useRouter();
  const prefetchedRef = useRef<Set<string>>(new Set());

  return useCallback(
    (path: string) => {
      if (!isPrefetchablePath(path) || prefetchedRef.current.has(path)) return;
      prefetchedRef.current.add(path);
      router.prefetch(path);
    },
    [router],
  );
}

export function usePrefetchOnIdle(routes: readonly string[]) {
  const router = useRouter();
  // Ref so the mount-only effect always sees the routes without re-running.
  const routesRef = useRef(routes);
  useLayoutEffect(() => {
    routesRef.current = routes;
  });

  useEffect(() => {
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      for (const route of routesRef.current) {
        if (isPrefetchablePath(route)) router.prefetch(route);
      }
    };

    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(run, { timeout: 5000 });
    } else {
      timeoutHandle = window.setTimeout(run, 2000);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only by design: prefetch core routes once after hydration
  }, []);
}

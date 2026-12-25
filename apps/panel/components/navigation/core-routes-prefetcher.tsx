"use client";

import { usePrefetchOnIdle } from "@/lib/navigation/prefetch";

/**
 * The three most common next steps for a logged-in user landing on the
 * dashboard. Prefetched once on idle after hydration (see usePrefetchOnIdle).
 */
const CORE_ROUTES = ["/trade", "/wallet", "/history"] as const;

/** Renders nothing; mounted inside the authenticated dashboard shell. */
export function CoreRoutesPrefetcher() {
  usePrefetchOnIdle(CORE_ROUTES);
  return null;
}

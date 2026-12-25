export const BACK_STACK_STORAGE_KEY = "narbit:back-stack";

/** Max entries kept; the oldest is dropped first. */
export const BACK_STACK_LIMIT = 30;

/**
 * Pathnames that never enter the back stack: auth routes, `/offline`, every
 * `.../result` page (Back from a result skips the finished flow) and the pages
 * that are results under another URL: deposit's `awaiting` and `[uuid]`, and
 * withdraw's `[uuid]`.
 */
export const BACK_STACK_EXCLUDED_PATTERNS: readonly RegExp[] = [
  /^\/(?:signin|signup|forgot-password)(?:\/|$)/,
  /^\/offline(?:\/|$)/,
  /\/result(?:\/|$)/,
  /^\/deposit\/fiat\/(?!(?:account-to-account|card-to-card|large-amounts)(?:\/|$))[^/]+/,
  /^\/withdraw\/fiat\/[^/]+/,
];

export function isBackStackExcluded(pathname: string): boolean {
  return BACK_STACK_EXCLUDED_PATTERNS.some((pattern) => pattern.test(pathname));
}

/**
 * Flows browser Back never walks back into: a traversal landing on one from
 * outside keeps stepping back until it is out. `fallback` is where it ends when
 * the history has nothing below the flow.
 */
const BACK_SKIPPED_FLOWS: ReadonlyArray<{ pattern: RegExp; fallback: string }> = [
  { pattern: /^\/deposit(?:\/|$)/, fallback: "/wallet" },
];

/** How long a step back may take before the history counts as having nothing below. */
export const BACK_SKIP_TIMEOUT_MS = 500;

export function backSkippedFlowFallback(pathname: string): string | undefined {
  return BACK_SKIPPED_FLOWS.find(({ pattern }) => pattern.test(pathname))?.fallback;
}

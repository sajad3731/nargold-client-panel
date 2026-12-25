/**
 * Per-query overrides for live market / trading data.
 * Global QueryClient disables focus refetch and uses a 60s staleTime; these
 * hooks must keep polling (or a short stale window) so tickers stay fresh.
 */

/** Shared market-stats ticker freshness (LivePriceBar, trade UI, charts). */
export const MARKET_STATS_LIVE_QUERY = {
  staleTime: 10 * 1000,
  refetchInterval: 15 * 1000,
  refetchIntervalInBackground: false,
} as const;

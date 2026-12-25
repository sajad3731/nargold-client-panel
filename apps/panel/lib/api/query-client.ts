/**
 * Panel QueryClient factory with global TOAST wiring.
 *
 * The TanStack Query `QueryCache`/`MutationCache` `onError` hooks are the correct
 * place for GLOBAL behavior (toasts) without coupling `libs/data` to the toast
 * system. They dispatch on `display_type`:
 *   - TOAST (and the generic fallback) → Sonner toast, here.
 *   - ALERT / VALIDATION / ACTION → form-scoped, handled by `useApiFormError` in
 *     the originating form (no-op here).
 *
 * 401 reconciliation: a 401 is never toasted here. On protected routes it is
 * session expiry, already handled by `onUnauthorized` (logout + redirect). On
 * `(auth)` routes it is an in-form credential error (ALERT), handled by the form.
 * See docs/API_ERRORS.md §1-§2.
 */
import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { dispatchApiError, getApiErrorStatus, type ApiErrorLocale } from "@nargold/data";

import { getGenericApiErrorMessage } from "./generic-message";

/**
 * Spread into a generated mutation hook to opt it out of the global error
 * toaster, for flows that surface the error themselves (inline OTP/password
 * errors, money confirmations, etc.):
 *   `useApiRouterTypeX(SUPPRESS_ERROR_TOAST)`
 */
export const SUPPRESS_ERROR_TOAST = {
  mutation: { meta: { suppressErrorToast: true } },
};

/** Query variant of {@link SUPPRESS_ERROR_TOAST}. */
export const SUPPRESS_QUERY_ERROR_TOAST = {
  query: { meta: { suppressErrorToast: true } },
};

/**
 * Opt-out flag a query/mutation can set in its `meta` to keep the global toaster
 * from firing — for flows that surface the error themselves (inline OTP/password
 * errors, etc.). Set `meta: { suppressErrorToast: true }` on the hook call.
 */
function isToastSuppressed(source: { meta?: Record<string, unknown> } | undefined): boolean {
  return source?.meta?.suppressErrorToast === true;
}

function toastApiError(error: unknown, locale: ApiErrorLocale): void {
  // Skip 401s — reconciled by the auth redirect or the in-form ALERT, never both.
  if (getApiErrorStatus(error) === 401) return;

  dispatchApiError(error, locale, getGenericApiErrorMessage(locale), {
    // De-dupe by code so repeated background refetches collapse to one visible toast.
    toast: (message, detail) => toast.error(message, { id: detail.code }),
    // No detail (network / unknown / non-2xx no body) → one generic toast.
    fallback: (message) => toast.error(message, { id: "api-error-generic" }),
    // Form-scoped surfaces are handled by useApiFormError, not globally.
    alert: () => {},
    validation: () => {},
    action: () => {},
  });
}

/**
 * Create the panel QueryClient. `getLocale` is read lazily on each error so the
 * toast always uses the current locale (the client outlives locale switches).
 */
/**
 * React Query freshness tiers.
 *
 * Pick by the consequence of showing a stale value, not by how often the
 * endpoint changes. A stale balance is not a cosmetic bug — it is a number
 * someone decides to trade on.
 *
 *   useLedgerGetUserBalance(params, { query: { ...CACHE_TIER.REALTIME } })
 *
 * This is the ONLY layer that holds API data, and it is deliberately never
 * persisted: no query-persist-client, no IndexedDB persister, no localStorage
 * hydration. Money data must not outlive the tab. The service worker
 * (`sw/sw-template.js`) caches static bytes only.
 *
 * A tier only bounds how long stale data MAY be shown; it is not a substitute
 * for invalidating after a mutation. See docs/CACHING.md and the per-flow hooks
 * in `lib/api/invalidation/`.
 */
export const CACHE_TIER = {
  /** balances, open orders, quotes, withdraw previews */
  REALTIME: { staleTime: 0, gcTime: 30 * 1000 },
  /** prices, tickers, market lists */
  FAST: { staleTime: 5 * 1000, gcTime: 60 * 1000 },
  /** KYC status, notifications, referral summaries */
  SESSION: { staleTime: 60 * 1000, gcTime: 5 * 60 * 1000 },
  /** user info, bank accounts, feature flags */
  PROFILE: { staleTime: 5 * 60 * 1000, gcTime: 10 * 60 * 1000 },
  /** coin metadata, networks, fee and limit tables */
  STATIC: { staleTime: 60 * 60 * 1000, gcTime: 24 * 60 * 60 * 1000 },
} as const;

export function createPanelQueryClient(getLocale: () => ApiErrorLocale): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Default freshness for non-live data. Live tickers/quotes override
        // per-hook with shorter staleTime and/or refetchInterval.
        staleTime: 60 * 1000,
        // Avoid tab-focus refetch storms across dashboard/header/profile mounts.
        // Opt into focus refetch only on hooks that truly need it.
        refetchOnWindowFocus: false,
        // Don't retry client errors (4xx) — a 404/422 won't fix itself and
        // retrying just multiplies failed requests + console noise. Retry only
        // transient (5xx / network) failures, and only twice.
        retry: (failureCount, error) => {
          const status = getApiErrorStatus(error);
          if (status != null && status >= 400 && status < 500) return false;
          return failureCount < 2;
        },
        // Offline, pause instead of burning retries against a dead interface.
        networkMode: "online",
      },
      mutations: {
        // A paused mutation must never be retried on its own: replaying a
        // withdraw or trade POST is a double-spend the user never authorized.
        retry: false,
        networkMode: "online",
      },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (isToastSuppressed(query)) return;
        toastApiError(error, getLocale());
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (isToastSuppressed(mutation)) return;
        toastApiError(error, getLocale());
      },
    }),
  });
}

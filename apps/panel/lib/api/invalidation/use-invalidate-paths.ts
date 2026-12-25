"use client";

/**
 * Cache invalidation primitive for the orval-generated query layer.
 *
 * Orval builds every query key as a SINGLE-element array holding the request
 * path:
 *
 *   getOtcGetTradeQueryKey(userUuid, tradeUuid)
 *     -> [`/api/v1/users/${userUuid}/otc/trades/${tradeUuid}`]
 *
 * React Query prefix-matches keys element by element, so passing a shorter
 * *string* is not a prefix of a longer one — `queryKey: ["/api/v1/users/x/otc"]`
 * matches nothing. Anything broader than one exact endpoint therefore has to go
 * through `predicate` and a substring test on `queryKey[0]`, which is what this
 * hook wraps. See docs/CACHING.md.
 */
import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Path fragments that identify a group of endpoints, for use with
 * {@link useInvalidatePaths}. Grouped by the server state a mutation dirties,
 * not by API router.
 *
 * `USER` is deliberately absent: the user query's key is exactly
 * `/api/v1/users/{uuid}`, and a `/users/` substring would match every
 * user-scoped query in the app. Invalidate it by its exact key through
 * `useInvalidateProfileUser` instead.
 */
export const API_PATH = {
  /** balance, user accounts, portfolio stats/history, allocation */
  LEDGER: ["/ledger/"],
  /** OTC trade list + trade detail */
  TRADES: ["/otc/trades"],
  /** limit-order form data (carries the open-order count against its cap) */
  LIMIT_ORDER_PARAMS: ["/limit-order-params"],
  FIAT_WITHDRAWS: ["/fiat/withdraws"],
  FIAT_DEPOSITS: ["/fiat/deposits"],
  /** the user's saved cards/shebas and the bank config list rendered beside them */
  BANK_ACCOUNTS: ["/fiat/bank-accounts", "/configs/bank-accounts"],
  /** per-KYC-level transaction ceilings and how much of them is left */
  LIMITATIONS: ["/limitations"],
  DELIVERY: ["/delivery/"],
  RESTRICTIONS: ["/restrictions/"],
  /** unified activity feed backing the history screens */
  USER_EVENTS: ["/events"],
  /** passkeys and native-biometric keys (every filtered credentials search) */
  CREDENTIALS: ["/credentials"],
} as const;

/**
 * Returns `invalidatePaths(paths)`, which marks every cached query whose
 * endpoint contains one of `paths` as stale and refetches the active ones.
 *
 * All groups go through ONE `invalidateQueries` call, so the returned promise
 * settles when every affected active query has refetched. Await it before
 * navigating so the destination screen mounts against a dirtied cache rather
 * than racing it.
 */
export function useInvalidatePaths() {
  const queryClient = useQueryClient();

  return useCallback(
    (paths: readonly string[]): Promise<void> =>
      queryClient.invalidateQueries({
        predicate: (query) => {
          const endpoint = query.queryKey[0];
          if (typeof endpoint !== "string") return false;
          return paths.some((path) => endpoint.includes(path));
        },
      }),
    [queryClient],
  );
}

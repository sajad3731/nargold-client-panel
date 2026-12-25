"use client";

import { useCallback } from "react";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * A filled OTC trade moves gold and Toman between the user's accounts, appends
 * a trade + an activity event, and consumes part of the daily/monthly ceiling.
 * Everything below is wrong the instant the POST returns.
 */
export function useInvalidateAfterTrade() {
  const invalidatePaths = useInvalidatePaths();

  return useCallback(
    () =>
      invalidatePaths([
        ...API_PATH.LEDGER,
        ...API_PATH.TRADES,
        ...API_PATH.USER_EVENTS,
        ...API_PATH.LIMITATIONS,
      ]),
    [invalidatePaths],
  );
}

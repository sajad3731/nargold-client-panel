"use client";

import { useCallback } from "react";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * Placing a limit order blocks its input funds and adds an OPEN order;
 * canceling releases them and closes it. Either way the balances, the order
 * lists, the activity feed and the open-order count on the limit form are
 * wrong the instant the POST returns.
 */
export function useInvalidateAfterLimitOrder() {
  const invalidatePaths = useInvalidatePaths();

  return useCallback(
    () =>
      invalidatePaths([
        ...API_PATH.LEDGER,
        ...API_PATH.TRADES,
        ...API_PATH.USER_EVENTS,
        ...API_PATH.LIMIT_ORDER_PARAMS,
      ]),
    [invalidatePaths],
  );
}

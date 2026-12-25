"use client";

import { useCallback } from "react";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * A confirmed instant withdraw debits the Toman account, adds a withdraw record
 * and an activity event, and eats into the remaining withdrawable amount the
 * form itself renders.
 */
export function useInvalidateAfterWithdraw() {
  const invalidatePaths = useInvalidatePaths();

  return useCallback(
    () =>
      invalidatePaths([
        ...API_PATH.LEDGER,
        ...API_PATH.FIAT_WITHDRAWS,
        ...API_PATH.LIMITATIONS,
        ...API_PATH.USER_EVENTS,
      ]),
    [invalidatePaths],
  );
}

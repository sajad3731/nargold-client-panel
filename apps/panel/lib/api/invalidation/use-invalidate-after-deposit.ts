"use client";

import { useCallback } from "react";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * A submitted deposit (manual receipt or card-to-card) creates a pending
 * deposit record and, once credited, changes the balance. Invalidate both plus
 * the ceilings the deposit counts against.
 */
export function useInvalidateAfterDeposit() {
  const invalidatePaths = useInvalidatePaths();

  return useCallback(
    () =>
      invalidatePaths([
        ...API_PATH.LEDGER,
        ...API_PATH.FIAT_DEPOSITS,
        ...API_PATH.LIMITATIONS,
        ...API_PATH.USER_EVENTS,
      ]),
    [invalidatePaths],
  );
}

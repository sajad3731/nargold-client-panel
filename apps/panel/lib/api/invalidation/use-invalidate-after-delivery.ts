"use client";

import { useCallback } from "react";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * Submitting a physical-delivery order locks the corresponding gold, so the
 * order list, the activity feed and the balance all change together.
 */
export function useInvalidateAfterDelivery() {
  const invalidatePaths = useInvalidatePaths();

  return useCallback(
    () => invalidatePaths([...API_PATH.LEDGER, ...API_PATH.DELIVERY, ...API_PATH.USER_EVENTS]),
    [invalidatePaths],
  );
}

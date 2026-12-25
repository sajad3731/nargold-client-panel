"use client";

import { useCallback } from "react";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * Adding or deleting a card/sheba changes the account list rendered in the
 * profile, the withdraw form and the deposit source picker at once — which is
 * exactly why this is invalidation rather than a `refetch()` passed down to
 * whichever screen happened to open the modal.
 */
export function useInvalidateBankAccounts() {
  const invalidatePaths = useInvalidatePaths();

  return useCallback(() => invalidatePaths([...API_PATH.BANK_ACCOUNTS]), [invalidatePaths]);
}

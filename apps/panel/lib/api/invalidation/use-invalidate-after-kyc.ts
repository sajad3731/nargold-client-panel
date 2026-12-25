"use client";

import { useCallback } from "react";

import { useInvalidateProfileUser } from "@/components/profile/use-profile-user";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * Any accepted KYC step can raise the user's level, which re-renders the
 * dashboard alert, the verification guards and the profile badge (all reading
 * the user query), and simultaneously lifts the transaction ceilings and
 * clears account restrictions.
 */
export function useInvalidateAfterKyc() {
  const invalidatePaths = useInvalidatePaths();
  const invalidateProfileUser = useInvalidateProfileUser();

  return useCallback(async () => {
    await Promise.all([
      invalidateProfileUser(),
      invalidatePaths([...API_PATH.LIMITATIONS, ...API_PATH.RESTRICTIONS]),
    ]);
  }, [invalidatePaths, invalidateProfileUser]);
}

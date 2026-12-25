"use client";

import { keepPreviousData } from "@tanstack/react-query";

import {
  getApiRouterTypeREPORTGetCurrentReferralLevelQueryKey,
  useApiRouterTypeREPORTGetCurrentReferralLevelNormalized,
} from "@nargold/data";

import { useProfileUser } from "@/components/profile";

/**
 * The user's current referral tier. Several cards and the create-code modal all
 * need it; React Query dedupes them onto one request via the shared query key.
 */
export function useReferralLevel() {
  const { userUuid } = useProfileUser();
  const query = useApiRouterTypeREPORTGetCurrentReferralLevelNormalized(userUuid, {
    query: {
      queryKey: getApiRouterTypeREPORTGetCurrentReferralLevelQueryKey(userUuid),
      enabled: !!userUuid,
      placeholderData: keepPreviousData,
    },
  });

  return {
    ...query,
    // The medal/glow skeleton is for the first load only, so the tier artwork
    // never disappears during a background refetch.
    isLoading: query.isLoading && query.data == null,
    level: query.data?.data,
  };
}

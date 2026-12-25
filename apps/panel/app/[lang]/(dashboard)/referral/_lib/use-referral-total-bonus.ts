"use client";

import { keepPreviousData } from "@tanstack/react-query";

import {
  getApiRouterTypeREPORTGetReferralTotalBonusQueryKey,
  useApiRouterTypeREPORTGetReferralTotalBonusNormalized,
} from "@nargold/data";

import { useProfileUser } from "@/components/profile";

/**
 * Lifetime referral bonus in Toman. Dedicated report endpoint so the reward
 * card does not depend on the current-level payload.
 */
export function useReferralTotalBonus() {
  const { userUuid } = useProfileUser();
  const query = useApiRouterTypeREPORTGetReferralTotalBonusNormalized(userUuid, {
    query: {
      queryKey: getApiRouterTypeREPORTGetReferralTotalBonusQueryKey(userUuid),
      enabled: !!userUuid,
      placeholderData: keepPreviousData,
    },
  });

  return {
    ...query,
    isLoading: query.isLoading && query.data == null,
    totalBonus: query.data?.data.total_bonus,
  };
}

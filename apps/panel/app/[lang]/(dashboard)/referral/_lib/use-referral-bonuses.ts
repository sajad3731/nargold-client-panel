"use client";

import { keepPreviousData } from "@tanstack/react-query";

import {
  getApiRouterTypeREPORTSearchReferralBonusesQueryKey,
  useApiRouterTypeREPORTSearchReferralBonusesNormalized,
  type ApiRouterTypeREPORTSearchReferralBonusesParams,
} from "@nargold/data";

import { useProfileUser } from "@/components/profile";

/**
 * Referral bonus records. The endpoint carries no bonus-type filter yet, so the
 * fee and invite tabs both read this one feed. No pagination controls exist on
 * the screen, hence a single large page.
 */
const LIST_PARAMS: ApiRouterTypeREPORTSearchReferralBonusesParams = {
  page: 1,
  page_size: 100,
};

export function useReferralBonuses() {
  const { userUuid } = useProfileUser();
  const query = useApiRouterTypeREPORTSearchReferralBonusesNormalized(userUuid, LIST_PARAMS, {
    query: {
      queryKey: getApiRouterTypeREPORTSearchReferralBonusesQueryKey(userUuid, LIST_PARAMS),
      enabled: !!userUuid,
      placeholderData: keepPreviousData,
    },
  });

  return {
    ...query,
    isLoading: query.isLoading && query.data == null,
    bonuses: query.data?.data.items ?? [],
    totalCount: query.data?.data.total_count ?? 0,
  };
}

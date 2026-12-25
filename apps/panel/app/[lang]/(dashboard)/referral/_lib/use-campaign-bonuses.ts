"use client";

import { keepPreviousData } from "@tanstack/react-query";

import {
  getApiRouterTypeMARKETINGSearchCampaignBonusQueryKey,
  serializeSearchCampaignBonusParams,
  useApiRouterTypeMARKETINGSearchCampaignBonusNormalized,
} from "@nargold/data";

import { useProfileUser } from "@/components/profile";

/**
 * Campaign bonus payouts — the feed behind `/referral/rewards?type=invite`.
 * Built once at module scope so the params object (and therefore the query key)
 * keeps a stable identity. No pagination controls exist on the screen, hence a
 * single large page.
 */
const LIST_PARAMS = serializeSearchCampaignBonusParams({
  page: 1,
  pageSize: 100,
});

export function useCampaignBonuses() {
  const { userUuid } = useProfileUser();
  const query = useApiRouterTypeMARKETINGSearchCampaignBonusNormalized(userUuid, LIST_PARAMS, {
    query: {
      queryKey: getApiRouterTypeMARKETINGSearchCampaignBonusQueryKey(userUuid, LIST_PARAMS),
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

"use client";

import { useApiRouterTypeMARKETINGGetCampaignNormalized } from "@nargold/data";

import { useProfileUser } from "@/components/profile";
import { SUPPRESS_QUERY_ERROR_TOAST } from "@/lib/api/query-client";

/**
 * The campaign behind `/campaigns/{uuid}`. `bonus_amount` arrives already
 * converted to Toman when the campaign pays in IRR.
 *
 * Errors are suppressed from the global toaster — the page turns into the 404
 * screen instead, so a toast on top of it would be redundant.
 */
export function useCampaign(campaignUuid?: string | null) {
  const { userUuid } = useProfileUser();
  const query = useApiRouterTypeMARKETINGGetCampaignNormalized(userUuid, campaignUuid ?? "", {
    query: {
      ...SUPPRESS_QUERY_ERROR_TOAST.query,
      enabled: !!userUuid && !!campaignUuid,
    },
  });

  return {
    ...query,
    campaign: query.data?.data,
    // Skeletons are for the first load only — never for a background refetch.
    isLoading: query.isLoading && query.data == null,
  };
}

"use client";

import { useApiRouterTypeREPORTGetReferralCodeDetailNormalized } from "@nargold/data";

import { useProfileUser } from "@/components/profile";

/**
 * A single referral code's detail (invited count, earned bonus, default flag).
 *
 * The list payload carries none of those, so the table rows, the mobile drawer
 * and the edit modal all need this — sharing one hook keeps the query options
 * (and therefore the cache key) identical, so React Query serves every consumer
 * of the same code from one request.
 */
export function useReferralCodeDetail(
  referBonusConfigUuid?: string | null,
  options?: { enabled?: boolean },
) {
  const { userUuid } = useProfileUser();
  const enabled = !!userUuid && !!referBonusConfigUuid && options?.enabled !== false;

  const query = useApiRouterTypeREPORTGetReferralCodeDetailNormalized(
    userUuid,
    referBonusConfigUuid ?? "",
    { query: { enabled } },
  );

  return {
    ...query,
    detail: query.data?.data,
    // Skeletons are for the first load only — never for a background refetch.
    isLoading: query.isLoading && query.data == null,
  };
}

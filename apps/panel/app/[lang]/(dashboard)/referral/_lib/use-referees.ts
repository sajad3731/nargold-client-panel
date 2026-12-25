"use client";

import { keepPreviousData } from "@tanstack/react-query";

import {
  getApiRouterTypeREPORTSearchRefereesQueryKey,
  RefereeSortFieldType,
  SortOrderType,
  useApiRouterTypeREPORTSearchRefereesNormalized,
  type ApiRouterTypeREPORTSearchRefereesParams,
} from "@nargold/data";

import { useProfileUser } from "@/components/profile";

/**
 * Invited friends, split by KYC state — `true` feeds the verified tab, `false`
 * the pending one. The screens have no pagination controls, so one large page
 * is fetched rather than silently truncating the list.
 *
 * Normalized so `total_bonus` arrives in Toman like every other money figure on
 * these screens; the raw endpoint reports it in Rial.
 */
export function useReferees(isAuthed: boolean) {
  const { userUuid } = useProfileUser();
  const params: ApiRouterTypeREPORTSearchRefereesParams = {
    is_authed: isAuthed,
    page: 1,
    page_size: 100,
    sort_field: RefereeSortFieldType.created_at,
    sort_order: SortOrderType.DESCENDING,
  };

  const query = useApiRouterTypeREPORTSearchRefereesNormalized(userUuid, params, {
    query: {
      queryKey: getApiRouterTypeREPORTSearchRefereesQueryKey(userUuid, params),
      enabled: !!userUuid,
      placeholderData: keepPreviousData,
    },
  });

  return {
    ...query,
    isLoading: query.isLoading && query.data == null,
    referees: query.data?.data.items ?? [],
    totalCount: query.data?.data.total_count ?? 0,
  };
}

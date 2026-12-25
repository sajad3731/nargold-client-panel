"use client";

import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  getApiRouterTypeREFERRALSearchReferralCodesQueryKey,
  ReferralCodeSortFieldType,
  SortOrderType,
  useApiRouterTypeREFERRALSearchReferralCodes,
  useApiRouterTypeREFERRALUpdateReferralCode,
  type ApiRouterTypeREFERRALSearchReferralCodesParams,
} from "@nargold/data";

import { useProfileUser } from "@/components/profile";

/** Every code-detail query, whatever the code uuid (`.../referral/codes/{uuid}`). */
const CODE_DETAIL_KEY_PREFIX = "/referral/codes/";

/**
 * A user owns a handful of codes and the table has no pagination controls, so
 * the whole set is fetched in one page.
 */
const LIST_PARAMS: ApiRouterTypeREFERRALSearchReferralCodesParams = {
  page: 1,
  page_size: 100,
  sort_field: ReferralCodeSortFieldType.created_at,
  sort_order: SortOrderType.DESCENDING,
};

export function useReferralCodes() {
  const { userUuid } = useProfileUser();
  const query = useApiRouterTypeREFERRALSearchReferralCodes(userUuid, LIST_PARAMS, {
    query: {
      queryKey: getApiRouterTypeREFERRALSearchReferralCodesQueryKey(userUuid, LIST_PARAMS),
      enabled: !!userUuid,
      // Keep the rows on screen while a refetch (or a key change) runs, so
      // editing a code never collapses the table back into skeletons.
      placeholderData: keepPreviousData,
    },
  });

  return {
    ...query,
    // Skeletons are for the first load only — never for a background refetch.
    isLoading: query.isLoading && query.data == null,
    codes: query.data?.data.items ?? [],
    totalCount: query.data?.data.total_count ?? 0,
  };
}

/** Query keys every code mutation invalidates: the list and the default-code config. */
export function useInvalidateReferralCodes() {
  const queryClient = useQueryClient();
  const { userUuid } = useProfileUser();

  return () => {
    void queryClient.invalidateQueries({
      queryKey: getApiRouterTypeREFERRALSearchReferralCodesQueryKey(userUuid, LIST_PARAMS),
    });
    void queryClient.invalidateQueries({
      queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
    });
    // Promoting one code demotes another, so every cached detail is stale —
    // without this the detail drawer keeps rendering the old `is_default`.
    void queryClient.invalidateQueries({
      predicate: (query) => {
        const key = query.queryKey[0];
        return typeof key === "string" && key.includes(CODE_DETAIL_KEY_PREFIX);
      },
    });
  };
}

/** Promote a code to the user's default invite code. */
export function useSetDefaultReferralCode() {
  const { userUuid } = useProfileUser();
  const invalidate = useInvalidateReferralCodes();
  const mutation = useApiRouterTypeREFERRALUpdateReferralCode({
    mutation: {
      onSuccess: () => {
        invalidate();
        toast.success("کد پیش فرض تغییر کرد.");
      },
    },
  });

  return {
    ...mutation,
    mutate: ({ referBonusConfigUuid }: { referBonusConfigUuid: string }) =>
      mutation.mutate({
        userUuid,
        referBonusConfigUuid,
        data: { is_default: true },
      }),
  };
}

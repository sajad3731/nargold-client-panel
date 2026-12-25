"use client";

import { keepPreviousData } from "@tanstack/react-query";

import {
  getApiRouterTypeREFERRALGetReferralConfigQueryKey,
  useApiRouterTypeREFERRALGetReferralConfig,
} from "@nargold/data";

import { useProfileUser } from "@/components/profile";
import { buildReferralInviteLink } from "@/lib/referrals/invite-link";

/**
 * The user's default referral code and its invite link. Shared by the default-code
 * card, the codes table and the share sheet. `inviteLink` is built client-side
 * from the landing URL (see `buildReferralInviteLink`); the API's `invite_link`
 * is only a fallback.
 */
export function useReferralConfig() {
  const { userUuid } = useProfileUser();
  const query = useApiRouterTypeREFERRALGetReferralConfig(userUuid, {
    query: {
      queryKey: getApiRouterTypeREFERRALGetReferralConfigQueryKey(userUuid),
      enabled: !!userUuid,
      // The default code changes underneath this query; keep showing the old
      // one rather than flashing skeletons while the new one loads.
      placeholderData: keepPreviousData,
    },
  });

  const config = query.data?.data;

  return {
    ...query,
    isLoading: query.isLoading && query.data == null,
    config,
    inviteLink: buildReferralInviteLink(config?.refer_code, config?.invite_link),
  };
}

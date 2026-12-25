import type { UseQueryOptions } from "@tanstack/react-query";

import {
  useMarketingSearchGiftCodePayouts,
  type MarketingGiftCodeError,
  type MarketingSearchGiftCodePayoutsResponseSuccess,
} from "./gift-codes";
import {
  normalizeMarketingSearchGiftCodePayoutsResponse,
  type MarketingSearchGiftCodePayoutsResponseNormalized,
} from "./normalize-gift-code-payout";
import type { MarketingSearchGiftCodePayoutsParams } from "./types";

/**
 * Gift-code payouts with Rial amounts converted to Toman (and the IRR currency
 * meta remapped to TMN). Consumers render `data.data.items` directly — no
 * per-screen conversion.
 */
export function useMarketingSearchGiftCodePayoutsNormalized(
  userUuid: string,
  params?: MarketingSearchGiftCodePayoutsParams,
  options?: {
    query?: Omit<
      Partial<
        UseQueryOptions<
          MarketingSearchGiftCodePayoutsResponseSuccess,
          MarketingGiftCodeError,
          MarketingSearchGiftCodePayoutsResponseNormalized
        >
      >,
      "select"
    >;
  },
) {
  return useMarketingSearchGiftCodePayouts<MarketingSearchGiftCodePayoutsResponseNormalized>(
    userUuid,
    params,
    {
      query: {
        ...options?.query,
        select: normalizeMarketingSearchGiftCodePayoutsResponse,
      },
    },
  );
}

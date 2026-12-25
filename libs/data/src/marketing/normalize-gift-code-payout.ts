import { rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type { MarketingSearchGiftCodePayoutsResponseSuccess } from "./gift-codes";
import type { SearchUserGiftCodePayoutsOutputDTOV1, UserGiftCodePayoutOutputDTOV1 } from "./types";

/**
 * `amount` is denominated in `currency_type`: Rial when that is IRR (converted
 * to Toman, with the meta remapped IRR → TMN so the label matches), otherwise a
 * quantity of the asset itself (grams of GOLD18, a coin count, …) which is
 * passed through untouched.
 *
 * `value_in_irr` is always Rial, so it always converts.
 */
export interface GiftCodePayoutNormalized extends Omit<
  UserGiftCodePayoutOutputDTOV1,
  "amount" | "value_in_irr"
> {
  amount: Irt | string;
  value_in_irr: Irt;
}

export function normalizeGiftCodePayout(
  item: UserGiftCodePayoutOutputDTOV1,
): GiftCodePayoutNormalized {
  const rial = isRialCurrency(item.currency_type_meta.code);

  return {
    ...item,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(item.currency_type_meta)
      : item.currency_type_meta,
    amount: rial ? rialToIrt(item.amount) : item.amount,
    value_in_irr: rialToIrt(item.value_in_irr),
  };
}

export interface SearchGiftCodePayoutsNormalized extends Omit<
  SearchUserGiftCodePayoutsOutputDTOV1,
  "items"
> {
  items: GiftCodePayoutNormalized[];
}

export function normalizeSearchGiftCodePayouts(
  payload: SearchUserGiftCodePayoutsOutputDTOV1,
): SearchGiftCodePayoutsNormalized {
  return { ...payload, items: payload.items.map(normalizeGiftCodePayout) };
}

export interface MarketingSearchGiftCodePayoutsResponseNormalized extends Omit<
  MarketingSearchGiftCodePayoutsResponseSuccess,
  "data"
> {
  data: SearchGiftCodePayoutsNormalized;
}

export function normalizeMarketingSearchGiftCodePayoutsResponse(
  response: MarketingSearchGiftCodePayoutsResponseSuccess,
): MarketingSearchGiftCodePayoutsResponseNormalized {
  return { ...response, data: normalizeSearchGiftCodePayouts(response.data) };
}

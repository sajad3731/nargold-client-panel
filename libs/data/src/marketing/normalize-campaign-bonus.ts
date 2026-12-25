import { decimalize, rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type {
  apiRouterTypeMARKETINGGetCampaignBonusResponseSuccess,
  apiRouterTypeMARKETINGSearchCampaignBonusResponseSuccess,
} from "../generated/api";
import type { CampaignBonusOutputDTOV1 } from "../generated/model/campaignBonusOutputDTOV1";
import type { SearchCampaignBonusOutputDTOV1 } from "../generated/model/searchCampaignBonusOutputDTOV1";

/**
 * `amount` is denominated in `currency_type`: Rial when that is IRR (converted
 * to Toman, with the meta remapped IRR → TMN so the label matches), otherwise a
 * quantity of the asset itself which is passed through untouched.
 *
 * `value_in_irr` is always Rial, so it always converts.
 *
 * `GetCampaignBonusOutputDTOV1` (the detail payload) is structurally identical
 * to the list item, so one normalizer serves both.
 */
export interface CampaignBonusNormalized extends Omit<
  CampaignBonusOutputDTOV1,
  "amount" | "value_in_irr"
> {
  amount: Irt | string;
  value_in_irr: Irt;
}

export function normalizeCampaignBonus(item: CampaignBonusOutputDTOV1): CampaignBonusNormalized {
  const rial = isRialCurrency(item.currency_type_meta.code);

  return {
    ...item,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(item.currency_type_meta)
      : item.currency_type_meta,
    amount: rial ? rialToIrt(item.amount) : decimalize(item.amount).toFixed(),
    value_in_irr: rialToIrt(item.value_in_irr),
  };
}

export interface SearchCampaignBonusNormalized extends Omit<
  SearchCampaignBonusOutputDTOV1,
  "items"
> {
  items: CampaignBonusNormalized[];
}

export function normalizeSearchCampaignBonus(
  payload: SearchCampaignBonusOutputDTOV1,
): SearchCampaignBonusNormalized {
  return { ...payload, items: payload.items.map(normalizeCampaignBonus) };
}

export interface ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized extends Omit<
  apiRouterTypeMARKETINGSearchCampaignBonusResponseSuccess,
  "data"
> {
  data: SearchCampaignBonusNormalized;
}

export function normalizeApiRouterTypeMARKETINGSearchCampaignBonusResponse(
  response: apiRouterTypeMARKETINGSearchCampaignBonusResponseSuccess,
): ApiRouterTypeMARKETINGSearchCampaignBonusResponseNormalized {
  return { ...response, data: normalizeSearchCampaignBonus(response.data) };
}

export interface ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized extends Omit<
  apiRouterTypeMARKETINGGetCampaignBonusResponseSuccess,
  "data"
> {
  data: CampaignBonusNormalized;
}

export function normalizeApiRouterTypeMARKETINGGetCampaignBonusResponse(
  response: apiRouterTypeMARKETINGGetCampaignBonusResponseSuccess,
): ApiRouterTypeMARKETINGGetCampaignBonusResponseNormalized {
  return { ...response, data: normalizeCampaignBonus(response.data) };
}

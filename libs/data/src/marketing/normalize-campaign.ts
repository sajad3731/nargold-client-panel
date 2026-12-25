import { decimalize, rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency, remapIrrCurrencyToIrt } from "../_common/remap-irr-currency";
import type {
  apiRouterTypeMARKETINGGetCampaignResponseSuccess,
  apiRouterTypeMARKETINGSearchCampaignsResponseSuccess,
} from "../generated/api";
import type { CampaignOutputDTOV1 } from "../generated/model/campaignOutputDTOV1";
import type { GetCampaignOutputDTOV1 } from "../generated/model/getCampaignOutputDTOV1";
import type { SearchCampaignsOutputDTOV1 } from "../generated/model/searchCampaignsOutputDTOV1";

/**
 * `bonus_amount` is denominated in `bonus_currency_type`: Rial when that is IRR
 * (converted to Toman, with the meta remapped IRR → TMN so the label matches),
 * otherwise a quantity of the asset itself (grams of GOLD18, a coin count, …)
 * with the wire padding dropped: "0.005000000000000000" → "0.005".
 *
 * `GetCampaignOutputDTOV1` (the detail payload) is structurally identical to
 * the list item, so one normalizer serves both.
 */
export interface CampaignNormalized extends Omit<CampaignOutputDTOV1, "bonus_amount"> {
  bonus_amount: Irt | string;
}

export function normalizeCampaign(
  campaign: CampaignOutputDTOV1 | GetCampaignOutputDTOV1,
): CampaignNormalized {
  const rial = isRialCurrency(campaign.currency_type_meta.code);

  return {
    ...campaign,
    currency_type_meta: rial
      ? remapIrrCurrencyToIrt(campaign.currency_type_meta)
      : campaign.currency_type_meta,
    bonus_amount: rial
      ? rialToIrt(campaign.bonus_amount)
      : decimalize(campaign.bonus_amount).toFixed(),
  };
}

export interface SearchCampaignsNormalized extends Omit<SearchCampaignsOutputDTOV1, "items"> {
  items: CampaignNormalized[];
}

export function normalizeSearchCampaigns(
  payload: SearchCampaignsOutputDTOV1,
): SearchCampaignsNormalized {
  return { ...payload, items: payload.items.map(normalizeCampaign) };
}

export interface ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized extends Omit<
  apiRouterTypeMARKETINGSearchCampaignsResponseSuccess,
  "data"
> {
  data: SearchCampaignsNormalized;
}

export function normalizeApiRouterTypeMARKETINGSearchCampaignsResponse(
  response: apiRouterTypeMARKETINGSearchCampaignsResponseSuccess,
): ApiRouterTypeMARKETINGSearchCampaignsResponseNormalized {
  return { ...response, data: normalizeSearchCampaigns(response.data) };
}

export interface ApiRouterTypeMARKETINGGetCampaignResponseNormalized extends Omit<
  apiRouterTypeMARKETINGGetCampaignResponseSuccess,
  "data"
> {
  data: CampaignNormalized;
}

export function normalizeApiRouterTypeMARKETINGGetCampaignResponse(
  response: apiRouterTypeMARKETINGGetCampaignResponseSuccess,
): ApiRouterTypeMARKETINGGetCampaignResponseNormalized {
  return { ...response, data: normalizeCampaign(response.data) };
}

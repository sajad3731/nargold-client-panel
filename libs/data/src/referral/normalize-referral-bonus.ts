import { rialToIrt, type Irt } from "@nargold/utils";

import { isRialCurrency } from "../_common/remap-irr-currency";
import type {
  apiRouterTypeREPORTGetReferralBonusDetailResponseSuccess,
  apiRouterTypeREPORTSearchReferralBonusesResponseSuccess,
} from "../generated/api";
import type { ReportReferralBonusDetailOutputDTOV1 } from "../generated/model/reportReferralBonusDetailOutputDTOV1";
import type { ReportReferralBonusItemOutputDTOV1 } from "../generated/model/reportReferralBonusItemOutputDTOV1";
import type { SearchReportReferralBonusesOutputDTOV1 } from "../generated/model/searchReportReferralBonusesOutputDTOV1";

/**
 * `bonus_fee_amount` is denominated in `bonus_currency_type`: Rial when that is
 * IRR (converted to Toman), otherwise a quantity of the bonus asset itself
 * (e.g. grams of GOLD18) which must be passed through untouched.
 *
 * `bonus_currency_type` keeps its wire value — consumers label the amount from
 * it, so remapping IRR→TMN here would break the enum for no gain.
 */
function normalizeBonusAmount(amount: string, currencyType: string): Irt | string {
  return isRialCurrency(currencyType) ? rialToIrt(amount) : amount;
}

export interface ReferralBonusItemNormalized extends Omit<
  ReportReferralBonusItemOutputDTOV1,
  "bonus_fee_amount"
> {
  bonus_fee_amount: Irt | string;
}

export function normalizeReferralBonusItem(
  item: ReportReferralBonusItemOutputDTOV1,
): ReferralBonusItemNormalized {
  return {
    ...item,
    bonus_fee_amount: normalizeBonusAmount(item.bonus_fee_amount, item.bonus_currency_type),
  };
}

export interface SearchReferralBonusesNormalized extends Omit<
  SearchReportReferralBonusesOutputDTOV1,
  "items"
> {
  items: ReferralBonusItemNormalized[];
}

export function normalizeSearchReferralBonuses(
  payload: SearchReportReferralBonusesOutputDTOV1,
): SearchReferralBonusesNormalized {
  return { ...payload, items: payload.items.map(normalizeReferralBonusItem) };
}

export interface ReportSearchReferralBonusesResponseNormalized extends Omit<
  apiRouterTypeREPORTSearchReferralBonusesResponseSuccess,
  "data"
> {
  data: SearchReferralBonusesNormalized;
}

export function normalizeReportSearchReferralBonusesResponse(
  response: apiRouterTypeREPORTSearchReferralBonusesResponseSuccess,
): ReportSearchReferralBonusesResponseNormalized {
  return { ...response, data: normalizeSearchReferralBonuses(response.data) };
}

export interface ReferralBonusDetailNormalized extends Omit<
  ReportReferralBonusDetailOutputDTOV1,
  "bonus_fee_amount"
> {
  bonus_fee_amount: Irt | string;
}

export function normalizeReferralBonusDetail(
  detail: ReportReferralBonusDetailOutputDTOV1,
): ReferralBonusDetailNormalized {
  return {
    ...detail,
    bonus_fee_amount: normalizeBonusAmount(detail.bonus_fee_amount, detail.bonus_currency_type),
  };
}

export interface ReportGetReferralBonusDetailResponseNormalized extends Omit<
  apiRouterTypeREPORTGetReferralBonusDetailResponseSuccess,
  "data"
> {
  data: ReferralBonusDetailNormalized;
}

export function normalizeReportGetReferralBonusDetailResponse(
  response: apiRouterTypeREPORTGetReferralBonusDetailResponseSuccess,
): ReportGetReferralBonusDetailResponseNormalized {
  return { ...response, data: normalizeReferralBonusDetail(response.data) };
}

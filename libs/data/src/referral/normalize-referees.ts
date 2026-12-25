import { rialToIrt, type Irt } from "@nargold/utils";

import type { apiRouterTypeREPORTSearchRefereesResponseSuccess } from "../generated/api";
import type { ReportRefereeItemOutputDTOV1 } from "../generated/model/reportRefereeItemOutputDTOV1";
import type { SearchReportRefereesOutputDTOV1 } from "../generated/model/searchReportRefereesOutputDTOV1";

/**
 * One invited friend in the referee list.
 *
 * `total_bonus` is everything this referee has earned the referrer, in Rial on
 * the wire and converted to Toman here — same treatment as `total_bonus_fee`
 * on the referee detail. It stays nullable: the field is optional in the spec,
 * and "not reported" must render differently from a real zero.
 */
export interface RefereeItemNormalized extends Omit<ReportRefereeItemOutputDTOV1, "total_bonus"> {
  total_bonus: Irt | null;
}

export function normalizeRefereeItem(item: ReportRefereeItemOutputDTOV1): RefereeItemNormalized {
  return {
    ...item,
    total_bonus: item.total_bonus == null ? null : rialToIrt(item.total_bonus),
  };
}

export interface SearchRefereesNormalized extends Omit<SearchReportRefereesOutputDTOV1, "items"> {
  items: RefereeItemNormalized[];
}

export function normalizeSearchReferees(
  payload: SearchReportRefereesOutputDTOV1,
): SearchRefereesNormalized {
  return { ...payload, items: payload.items.map(normalizeRefereeItem) };
}

export interface ReportSearchRefereesResponseNormalized extends Omit<
  apiRouterTypeREPORTSearchRefereesResponseSuccess,
  "data"
> {
  data: SearchRefereesNormalized;
}

export function normalizeReportSearchRefereesResponse(
  response: apiRouterTypeREPORTSearchRefereesResponseSuccess,
): ReportSearchRefereesResponseNormalized {
  return { ...response, data: normalizeSearchReferees(response.data) };
}

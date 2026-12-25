import { rialToIrt, type Irt } from "@nargold/utils";

import type { apiRouterTypeREPORTGetRefereeDetailResponseSuccess } from "../generated/api";
import type { ReportRefereeDetailOutputDTOV1 } from "../generated/model/reportRefereeDetailOutputDTOV1";

/**
 * Detail of one referee (invited friend). `total_bonus_fee` is everything this
 * referee has earned the referrer, in Rial, converted to Toman.
 */
export interface RefereeDetailNormalized extends Omit<
  ReportRefereeDetailOutputDTOV1,
  "total_bonus_fee"
> {
  total_bonus_fee: Irt;
}

export function normalizeRefereeDetail(
  detail: ReportRefereeDetailOutputDTOV1,
): RefereeDetailNormalized {
  return { ...detail, total_bonus_fee: rialToIrt(detail.total_bonus_fee) };
}

export interface ReportGetRefereeDetailResponseNormalized extends Omit<
  apiRouterTypeREPORTGetRefereeDetailResponseSuccess,
  "data"
> {
  data: RefereeDetailNormalized;
}

export function normalizeReportGetRefereeDetailResponse(
  response: apiRouterTypeREPORTGetRefereeDetailResponseSuccess,
): ReportGetRefereeDetailResponseNormalized {
  return { ...response, data: normalizeRefereeDetail(response.data) };
}

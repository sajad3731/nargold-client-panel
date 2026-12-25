import { rialToIrt, type Irt } from "@nargold/utils";

import type { apiRouterTypeREPORTGetReferralTotalBonusResponseSuccess } from "../generated/api";
import type { GetReportReferralTotalBonusOutputDTOV1 } from "../generated/model/getReportReferralTotalBonusOutputDTOV1";

/**
 * Lifetime referral bonus (report layer). `total_bonus` is the sum earned
 * across all codes, in Rial on the wire, converted to Toman here.
 */
export interface ReferralTotalBonusNormalized extends Omit<
  GetReportReferralTotalBonusOutputDTOV1,
  "total_bonus"
> {
  total_bonus: Irt;
}

export function normalizeReferralTotalBonus(
  payload: GetReportReferralTotalBonusOutputDTOV1,
): ReferralTotalBonusNormalized {
  return { ...payload, total_bonus: rialToIrt(payload.total_bonus) };
}

export interface ReportGetReferralTotalBonusResponseNormalized extends Omit<
  apiRouterTypeREPORTGetReferralTotalBonusResponseSuccess,
  "data"
> {
  data: ReferralTotalBonusNormalized;
}

export function normalizeReportGetReferralTotalBonusResponse(
  response: apiRouterTypeREPORTGetReferralTotalBonusResponseSuccess,
): ReportGetReferralTotalBonusResponseNormalized {
  return { ...response, data: normalizeReferralTotalBonus(response.data) };
}

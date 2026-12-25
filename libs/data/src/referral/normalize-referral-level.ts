import { rialToIrt, type Irt } from "@nargold/utils";

import type { apiRouterTypeREPORTGetCurrentReferralLevelResponseSuccess } from "../generated/api";
import type { ReportReferralLevelOutputDTOV1 } from "../generated/model/reportReferralLevelOutputDTOV1";

/**
 * Current referral tier (report layer). `total_bonus` is the lifetime bonus
 * earned across all codes, in Rial, converted to Toman. Counts and percents
 * are left untouched.
 */
export interface ReferralLevelNormalized extends Omit<
  ReportReferralLevelOutputDTOV1,
  "total_bonus"
> {
  total_bonus: Irt;
}

export function normalizeReferralLevel(
  level: ReportReferralLevelOutputDTOV1,
): ReferralLevelNormalized {
  return { ...level, total_bonus: rialToIrt(level.total_bonus) };
}

export interface ReportGetCurrentReferralLevelResponseNormalized extends Omit<
  apiRouterTypeREPORTGetCurrentReferralLevelResponseSuccess,
  "data"
> {
  data: ReferralLevelNormalized;
}

export function normalizeReportGetCurrentReferralLevelResponse(
  response: apiRouterTypeREPORTGetCurrentReferralLevelResponseSuccess,
): ReportGetCurrentReferralLevelResponseNormalized {
  return { ...response, data: normalizeReferralLevel(response.data) };
}

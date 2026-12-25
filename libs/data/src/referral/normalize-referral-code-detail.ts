import { rialToIrt, type Irt } from "@nargold/utils";

import type { apiRouterTypeREPORTGetReferralCodeDetailResponseSuccess } from "../generated/api";
import type { ReportReferralCodeDetailOutputDTOV1 } from "../generated/model/reportReferralCodeDetailOutputDTOV1";

/**
 * Detail of one referral code. `total_bonus` is the lifetime bonus earned
 * through this code, in Rial, converted to Toman. The two `*_shear_percent`
 * fields are percentages and `total_invited` is a count — all left untouched.
 */
export interface ReferralCodeDetailNormalized extends Omit<
  ReportReferralCodeDetailOutputDTOV1,
  "total_bonus"
> {
  total_bonus: Irt;
}

export function normalizeReferralCodeDetail(
  detail: ReportReferralCodeDetailOutputDTOV1,
): ReferralCodeDetailNormalized {
  return { ...detail, total_bonus: rialToIrt(detail.total_bonus) };
}

export interface ReportGetReferralCodeDetailResponseNormalized extends Omit<
  apiRouterTypeREPORTGetReferralCodeDetailResponseSuccess,
  "data"
> {
  data: ReferralCodeDetailNormalized;
}

export function normalizeReportGetReferralCodeDetailResponse(
  response: apiRouterTypeREPORTGetReferralCodeDetailResponseSuccess,
): ReportGetReferralCodeDetailResponseNormalized {
  return { ...response, data: normalizeReferralCodeDetail(response.data) };
}

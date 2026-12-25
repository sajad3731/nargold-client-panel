import { decimalize } from "@nargold/utils";

/**
 * A referral code splits the referrer's reward cap between the referrer and the
 * invited friend. The slider picks the *friend's* cut; the API field
 * (`referer_bonus_percent`, 0 < x < 100) is the referrer's, i.e. the remainder.
 */
export function refererBonusPercent(friendsShare: number): number {
  return 100 - friendsShare;
}

/**
 * Recover the slider position from a saved code. The API returns the two
 * *absolute* shares (the level cap already applied), so the friends' cut is
 * their fraction of the pair — not `100 - referrer`, and independent of the
 * cap, which may have changed since the code was created.
 */
export function friendsShareFromShares(
  referrerShearPercent: string | number,
  refereeShearPercent: string | number,
): number {
  const referrer = decimalize(referrerShearPercent);
  const referee = decimalize(refereeShearPercent);
  const total = referrer.plus(referee);
  if (total.isZero()) return 0;
  // The slider steps by 10, so snap to the nearest step.
  return Math.round(referee.dividedBy(total).times(10).toNumber()) * 10;
}

/**
 * Absolute shares of the trade fee, as percentages: the level's
 * `maximum_referral_fee_percent` split by the slider.
 */
export function splitShares(
  maximumReferralFeePercent: number | undefined,
  friendsShare: number,
): { referrer: string; referee: string } {
  const cap = decimalize(maximumReferralFeePercent ?? 0);
  return {
    referrer: cap.times(refererBonusPercent(friendsShare)).dividedBy(100).toFixed(),
    referee: cap.times(friendsShare).dividedBy(100).toFixed(),
  };
}

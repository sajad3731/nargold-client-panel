import { ReferralLevelType } from "@nargold/data";

/**
 * The referral UI numbers its tiers descending — 5 is the entry tier (برنزی)
 * and 1 the top one (الماس) — because the medal artwork is named that way.
 * The API enum counts up from the entry tier, so ONE maps to 5, FIVE to 1.
 */
const LEVEL_INDEX: Record<ReferralLevelType, number> = {
  [ReferralLevelType.ONE]: 1,
  [ReferralLevelType.TWO]: 2,
  [ReferralLevelType.THREE]: 3,
  [ReferralLevelType.FOUR]: 4,
  [ReferralLevelType.FIVE]: 5,
};

/** Medal/colour index (1-5) for a level, defaulting to the entry tier. */
export function levelIndex(level?: ReferralLevelType | null): number {
  return level ? (LEVEL_INDEX[level] ?? 5) : 5;
}

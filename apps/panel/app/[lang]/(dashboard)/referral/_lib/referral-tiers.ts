export interface Level {
  level: number;
  image: string;
  image_mini: string;
  title: string;
  reward: number;
  invitation: number;
}

/**
 * The tier ladder. The API only reports the user's current tier and the next
 * one (title + required invites), so the full table — artwork, reward
 * percentages, thresholds — stays here until a tier-list endpoint exists.
 * Ordered top-tier-first, matching the medal strip.
 */
export const levels: Level[] = [
  {
    level: 5,
    image: "/assets/images/referral/referral-level-medal-5.png",
    image_mini: "/assets/images/referral/small-level-5.png",
    title: "برنزی",
    reward: 25,
    invitation: 1,
  },
  {
    level: 4,
    image: "/assets/images/referral/referral-level-medal-4.png",
    image_mini: "/assets/images/referral/small-level-4.png",
    title: "نقره‌ای",
    reward: 30,
    invitation: 3,
  },
  {
    level: 3,
    image: "/assets/images/referral/referral-level-medal-3.png",
    image_mini: "/assets/images/referral/small-level-3.png",
    title: "طلایی",
    reward: 35,
    invitation: 8,
  },
  {
    level: 2,
    image: "/assets/images/referral/referral-level-medal-2.png",
    image_mini: "/assets/images/referral/small-level-2.png",
    title: "پلاتینیوم",
    reward: 40,
    invitation: 10,
  },
  {
    level: 1,
    image: "/assets/images/referral/referral-level-medal-1.png",
    image_mini: "/assets/images/referral/small-level-1.png",
    title: "الماس",
    reward: 45,
    invitation: 15,
  },
];

/** Reward percentage of a tier by its medal index, or null when unknown. */
export function tierReward(level: number): number | null {
  return levels.find((item) => item.level === level)?.reward ?? null;
}

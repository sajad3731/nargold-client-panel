import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Info } from "lucide-react";

import { Button, Skeleton } from "@nargold/uikit";

import { ThemedImage } from "@/app/[lang]/_components/themed-image";
import StatefulText from "@/components/stateful-text/StatefulText";

import { levelIndex } from "../_lib/referral-level";
import { tierReward } from "../_lib/referral-tiers";
import { useReferralLevel } from "../_lib/use-referral-level";
import { LazyMount } from "./LazyMount";

// Interaction-only: the tiers modal chunk loads the first time it opens.
const ReferralLevelsModal = dynamic(() => import("./ReferralLevelsModal"), {
  ssr: false,
});

const getMedalImage = (level: number) => {
  switch (level) {
    case 1:
      return "/assets/images/referral/referral-level-medal-1.png";

    case 2:
      return "/assets/images/referral/referral-level-medal-2.png";

    case 3:
      return "/assets/images/referral/referral-level-medal-3.png";

    case 4:
      return "/assets/images/referral/referral-level-medal-4.png";

    case 5:
      return "/assets/images/referral/referral-level-medal-5.png";
  }
};

const getNextMedalImage = (level: number) => {
  switch (level) {
    case 2:
      return "/assets/images/referral/small-level-1.png";
    case 3:
      return "/assets/images/referral/small-level-2.png";
    case 4:
      return "/assets/images/referral/small-level-3.png";
    case 5:
      return "/assets/images/referral/small-level-4.png";

    default:
      return "";
  }
};

const getLightColor = (level: number) => {
  switch (level) {
    case 5:
      return "bg-[#CD7F32]";

    case 4:
      return "bg-[#8E8E8E]";

    case 3:
      return "bg-[#E4A74E]";

    case 2:
      return "bg-[#BFCCDE]";

    case 1:
      return "bg-[#67C7E7]";
  }
};

const ReferralLevel = () => {
  const [isOpenReferralLevelsModal, setIsOpenReferralLevelsModal] = useState(false);
  const { level, isLoading } = useReferralLevel();

  const closeReferralLevelsModal = () => {
    setIsOpenReferralLevelsModal(false);
  };

  const activeLevel = levelIndex(level?.referral_level_type);
  const nextLevel = level?.next_level;
  const authedCount = level?.total_referee_authed ?? 0;
  const nextMedal = getNextMedalImage(activeLevel);
  // Distance to the next tier, capped at a full bar; the top tier has no next.
  const progressPercent = nextLevel
    ? Math.min(
        100,
        nextLevel.minimum_referee_count > 0
          ? (authedCount / nextLevel.minimum_referee_count) * 100
          : 100,
      )
    : 100;

  return (
    <>
      <div className="relative flex h-full w-full flex-col items-center overflow-hidden rounded-xl border border-muted bg-background px-4 pt-8 pb-6">
        {/* Tier colour and medal are unknown until the level lands; render
            neutral placeholders so nothing shifts or flashes the wrong tier. */}
        {!isLoading && (
          <div
            className={`absolute -top-full z-1 h-[400px] w-4/5 rounded-full blur-[100px] ${getLightColor(activeLevel)}`}
          />
        )}
        <div className="relative z-2 flex w-full flex-col items-center">
          {isLoading ? (
            <Skeleton className="h-20 w-20 rounded-full" />
          ) : (
            <ThemedImage
              src={getMedalImage(activeLevel) ?? ""}
              alt="referral-level-medal"
              width={80}
              height={80}
              className="h-20 w-20"
            />
          )}
          <div className="mt-3 flex items-center gap-x-2">
            {isLoading ? (
              <Skeleton className="h-5 w-24" />
            ) : (
              <div className="text-sm font-bold text-foreground">{level?.title}</div>
            )}
            <Button
              variant="ghost"
              className="h-4! w-4! p-0!"
              onClick={() => {
                setIsOpenReferralLevelsModal(true);
              }}
            >
              <Info className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>

          <div className="mt-2 flex items-center gap-x-1 py-1">
            <div className="text-xs font-normal text-muted-foreground">سطح دریافت پاداش</div>
            <StatefulText className="text-sm font-medium text-foreground" isPercentage>
              {level?.maximum_referral_fee_percent ?? null}
            </StatefulText>
          </div>

          <div className="mt-2 text-center text-xs font-normal text-foreground">
            دوستانتان را دعوت کنید و به ازای هر معامله، تا ۲۵٪ از کارمزد خرید دوستان خود را پاداش
            دریافت ‌کنید.
          </div>

          <div className="mt-5 w-full px-4">
            <div className="relative h-1 w-full rounded-full bg-muted-foreground/20">
              <div
                className="absolute left-0 h-full rounded-full bg-foreground"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center text-center text-xs font-normal text-foreground">
            <span className="text-muted-foreground">
              {nextLevel?.minimum_referee_count ?? authedCount}
            </span>{" "}
            / {authedCount} دعوت موفق تا رسیدن به سطح بعدی
          </div>

          {/* The top tier has no next level, and level 1 has no next medal. */}
          {nextLevel && nextMedal && (
            <div className="mt-8 flex items-center gap-x-2">
              <div className="text-sm font-normal text-muted-foreground">سطح بعدی</div>
              <Image
                src={nextMedal}
                width={16}
                height={16}
                className="h-4 w-4"
                alt="next-referral-medal-image"
              />
              <div className="text-sm font-normal text-foreground">{nextLevel.title}</div>
              <div className="rounded-sm bg-muted px-1 py-0.5">
                <StatefulText isPercentage className="text-xs font-normal text-muted-foreground">
                  {tierReward(activeLevel - 1)}
                </StatefulText>
              </div>
            </div>
          )}
        </div>
      </div>
      <LazyMount when={isOpenReferralLevelsModal}>
        <ReferralLevelsModal
          isOpen={isOpenReferralLevelsModal}
          onClose={closeReferralLevelsModal}
          activeLevel={activeLevel}
          totalRefereeAuthed={authedCount}
        />
      </LazyMount>
    </>
  );
};

export default ReferralLevel;

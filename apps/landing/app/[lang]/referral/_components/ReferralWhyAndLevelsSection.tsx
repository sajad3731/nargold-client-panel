import { apiFetch } from "@nargold/data/demo";
import { Fragment, Suspense } from "react";
import { GiftIcon } from "lucide-react";

import type { SearchReferralLevelOutputDTO } from "@nargold/data";
import { Skeleton } from "@nargold/uikit";

import { ThemedImage } from "../../_components/themed-image";

const ReferralWhyAndLevelsSection = () => {
  return (
    <div className="w-full px-4 py-12 lg:py-[68px]">
      <div className="mx-auto flex w-full flex-col lg:max-w-[1072px] lg:items-center lg:px-4">
        <div className="flex items-center gap-x-2.5">
          <GiftIcon className="h-6 w-6 stroke-1 text-brand" />
          <div className="text-sm font-medium text-brand">دعوت بیشتر، پاداش بیشتر</div>
        </div>

        <div className="mt-3 text-xl font-bold text-foreground lg:mt-6 lg:text-center lg:text-3xl">
          چرا دوستان خود را به نارگلد دعوت کنیم؟
        </div>

        <div className="mt-3 text-xs font-medium text-muted-foreground lg:mt-5 lg:text-center lg:text-sm">
          با دعوت از دوستان خود به نارگلد، علاوه بر دریافت پاداش، می‌توانید آن‌ها را با تجربه‌ای
          ساده و مطمئن در خرید و سرمایه‌گذاری طلا آشنا کنید.
        </div>

        <div className="mt-2 text-xs font-medium text-muted-foreground lg:max-w-[790px] lg:text-center lg:text-sm">
          هرچه تعداد دعوت‌های موفق شما بیشتر باشد، سطح شما ارتقا پیدا می‌کند و امکان بهره‌مندی از
          پاداش‌ها و مزایای بیشتری را خواهید داشت. بنابراین، با دعوت بیشتر و افزایش سطح خود،
          می‌توانید از مزایای بیشتری در برنامه دعوت از دوستان نارگلد بهره‌مند شوید.
        </div>

        <Suspense fallback={<ReferralLevelsLoading />}>
          <ReferralLevels />
        </Suspense>
      </div>
    </div>
  );
};

export default ReferralWhyAndLevelsSection;

const referralLevels = [
  {
    level: "ONE",
    title: "سفیر الماس",
    reward: 45,
    invites: 1000,
    lightClassName: "dark:bg-cyan-900 bg-cyan-300",
    image: "/assets/images/referral/referral-medal-level-1.png",
  },
  {
    level: "TWO",
    title: "سفیر پلاتینیوم",
    reward: 40,
    invites: 200,
    lightClassName: "dark:bg-teal-900 bg-teal-300",
    image: "/assets/images/referral/referral-medal-level-2.png",
  },
  {
    level: "THREE",
    title: "سفیر طلایی",
    reward: 35,
    invites: 40,
    lightClassName: "dark:bg-yellow-900 bg-yellow-100",
    image: "/assets/images/referral/referral-medal-level-3.png",
  },
  {
    level: "FOUR",
    title: "سفیر نقره‌ای",
    reward: 30,
    invites: 20,
    lightClassName: "dark:bg-stone-700 bg-stone-300",
    image: "/assets/images/referral/referral-medal-level-4.png",
  },
  {
    level: "FIVE",
    title: "سفیر برنزی",
    reward: 25,
    invites: 10,
    lightClassName: "dark:bg-amber-900 bg-amber-100",
    image: "/assets/images/referral/referral-medal-level-5.png",
  },
];

export async function getReferralLevels(): Promise<SearchReferralLevelOutputDTO> {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/referral-levels`;

  const res = await apiFetch(url);

  if (!res.ok) {
    throw new Error(`Failed to fetch referral levels (${res.status})`);
  }

  return (await res.json()) as SearchReferralLevelOutputDTO;
}

const ReferralLevels = async () => {
  const levelsResponse = await getReferralLevels();

  const levelFour = levelsResponse.items?.find((level) => level.referral_level_type === "FOUR");

  const levels =
    levelsResponse != null
      ? referralLevels.map((item) => {
          const levelInfo = levelsResponse.items?.find(
            (level) => level.referral_level_type === item.level,
          );
          return {
            ...item,
            invites:
              item.level === "FIVE"
                ? levelFour?.minimum_referee_count
                : levelInfo?.minimum_referee_count,
            reward: levelInfo?.maximum_referral_fee_percent,
          };
        })
      : referralLevels;

  return (
    <>
      {levels != null && levels.length > 0 ? (
        <div className="mt-8 flex w-full flex-col items-start gap-x-4 gap-y-3 lg:mt-20 lg:flex-row-reverse">
          {levels.map((item) => (
            <Fragment key={item.level}>
              {/* ----desktop------ */}
              <div className="relative hidden h-[215px] flex-1 flex-col items-center lg:flex">
                <ThemedImage
                  src={item.image}
                  alt="referral-medal-level"
                  width={80}
                  height={80}
                  className="absolute top-[-30px] z-2 h-20 w-20"
                />
                <div
                  key={item.level}
                  className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-border p-4 dark:border-muted"
                >
                  <div
                    className={`absolute top-[-50%] z-1 aspect-square w-[90%] rounded-full blur-[50px] ${item.lightClassName}`}
                  />

                  <div className="relative z-3 flex flex-col items-center">
                    <div className="pt-6 text-base font-semibold text-foreground">{item.title}</div>

                    <div className="mt-2 text-2xl font-medium text-muted-foreground">
                      ٪{item.reward} پاداش
                    </div>

                    <div className="mt-4 text-sm font-medium text-foreground">
                      {item.level === "FIVE"
                        ? `تا ${item.invites} دعوت موفق`
                        : ` حداقل ${item.invites} دعوت موفق`}
                    </div>
                  </div>
                </div>
              </div>
              {/* ------------mobile---------- */}
              <div className="relative flex w-full items-center justify-between overflow-hidden rounded-xl border border-border p-4 lg:hidden dark:border-muted">
                <div
                  className={`absolute -right-10 z-1 aspect-square h-[150%] rounded-full blur-[50px] ${item.lightClassName}`}
                />
                <div className="relative z-2 flex items-center gap-x-4">
                  <ThemedImage
                    src={item.image}
                    alt="referral-medal-level"
                    width={48}
                    height={48}
                    className="h-12 w-12"
                  />
                  <div>
                    <div className="text-sm font-medium text-foreground">{item.title}</div>
                    <div className="mt-2 text-sm font-medium text-muted-foreground">
                      ٪{item.reward} پاداش
                    </div>
                  </div>
                </div>
                <div className="z-3 text-xs font-normal text-foreground">
                  {item.level === "FIVE"
                    ? `تا ${item.invites} دعوت موفق`
                    : ` حداقل ${item.invites} دعوت موفق`}
                </div>
              </div>
            </Fragment>
          ))}
        </div>
      ) : (
        <ReferralLevelsLoading />
      )}
    </>
  );
};

const ReferralLevelsLoading = () => {
  return (
    <div className="mt-8 flex w-full flex-col items-start gap-x-4 gap-y-3 lg:mt-20 lg:flex-row-reverse">
      {[1, 2, 3, 4, 5].map((item) => (
        <Fragment key={item}>
          {/* ----desktop------ */}
          <div className="relative hidden h-[215px] flex-1 flex-col items-center lg:flex">
            <Skeleton className="absolute top-[-30px] z-2 h-20 w-20 rounded-full" />
            <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-border p-4 dark:border-muted">
              <div className="absolute top-[-50%] z-1 aspect-square w-[90%] rounded-full bg-muted blur-[50px]" />

              <div className="relative z-3 flex flex-col items-center">
                <Skeleton className="h-6 w-16 rounded-full pt-6" />

                <Skeleton className="mt-2 h-8 w-24 rounded-full" />

                <Skeleton className="mt-4 h-5 w-20 rounded-full" />
              </div>
            </div>
          </div>
          {/* ------------mobile---------- */}
          <div className="relative flex w-full items-center justify-between overflow-hidden rounded-xl border border-border p-4 lg:hidden dark:border-muted">
            <div className="absolute -right-10 z-1 aspect-square h-[150%] rounded-full bg-muted blur-[50px]" />
            <div className="relative z-2 flex items-center gap-x-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div>
                <Skeleton className="h-5 w-16 rounded-full" />

                <Skeleton className="mt-2 h-5 w-14 rounded-full" />
              </div>
            </div>
            <Skeleton className="h-4 w-24 rounded-full" />
          </div>
        </Fragment>
      ))}
    </div>
  );
};

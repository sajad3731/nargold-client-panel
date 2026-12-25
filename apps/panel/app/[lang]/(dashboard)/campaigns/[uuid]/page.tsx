"use client";

import Image from "next/image";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";

import {
  CurrencyType,
  usePricesGetMarketStatsNormalized,
  type CampaignNormalized,
} from "@nargold/data";
import {
  Button,
  ChevronLeft,
  ChevronRight,
  CopyIcon,
  GiftIcon,
  Share2,
  Skeleton,
  UserPlus,
} from "@nargold/uikit";
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";
import { decimalize, formatNumberWithCommas } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";
import { MARKET_STATS_LIVE_QUERY } from "@/lib/api/live-query-options";
import { useUiElementsQuery } from "@/lib/api/ui-elements";
import { useBackStack } from "@/lib/back-stack";

import { bonusUnitLabel, currencyUnitLabel } from "../../referral/_lib/bonus-labels";
import { useCopy } from "../../referral/_lib/use-copy";
import { useReferralConfig } from "../../referral/_lib/use-referral-config";
import { useShareInvite } from "../../referral/_lib/use-share";
import CampaignTimer from "./_components/CampaignTimer";
import { useCampaign } from "./_lib/use-campaign";

/** Where the reward links land — the invite tab of the rewards screen. */
const INVITE_REWARDS_HREF = "/referral/rewards?type=invite";

const TIMER_SPADE_SRC = "/assets/images/campaigns/timer-spade.svg";

const CURRENCY_GOLD_SRC = "/assets/images/campaigns/currency-gold.webp";
const CURRENCY_SILVER_SRC = "/assets/images/campaigns/currency-silver.webp";
const CURRENCY_TOMAN_SRC = "/assets/images/campaigns/currency-toman.webp";

/**
 * Reward icons are static art, not the API logo: the Toman badge for the
 * Rial-backed bonus, the silver bars for silver assets, and the gold bars for
 * everything else (gold, coins, funds).
 */
const currencyLogoSrc = (currencyType?: CurrencyType | null): string => {
  if (currencyType === CurrencyType.IRR) return CURRENCY_TOMAN_SRC;
  return currencyType?.startsWith("SILVER") ? CURRENCY_SILVER_SRC : CURRENCY_GOLD_SRC;
};

/**
 * A target of 0 (or none) means the bonus is paid per successful invite, so
 * there is no progress to track.
 */
const hasInviteTarget = (
  campaign: CampaignNormalized,
): campaign is CampaignNormalized & { target_number: number } => (campaign.target_number ?? 0) > 0;

/** "۰.۰۰۵ گرم" — the bonus amount in the unit its currency meta names. */
const bonusLabel = (campaign: CampaignNormalized): string =>
  `${formatNumberWithCommas(campaign.bonus_amount)} ${currencyUnitLabel(
    campaign.currency_type_meta,
  )}`;

/** Whole seconds left until the campaign closes; never negative. */
const secondsUntil = (endedAt: string): number => {
  const remaining = (new Date(endedAt).getTime() - Date.now()) / 1000;
  return Number.isFinite(remaining) ? Math.max(0, Math.floor(remaining)) : 0;
};

const CampaignsPage = () => {
  const isMobile = useIsMobile();
  const { goBack } = useBackStack();
  const { uuid } = useParams<{ uuid: string }>();

  const { campaign, isLoading, isError } = useCampaign(uuid);
  const { config, inviteLink } = useReferralConfig();
  const handleCopy = useCopy();
  const shareInvite = useShareInvite();

  // A campaign that cannot be fetched — unknown uuid, expired, or any other
  // failure — is not a campaign the user can act on. Bail to the 404 screen.
  // Every hook above runs first, so the throw never changes the hook order.
  if (isError) {
    notFound();
  }

  const referCode = config?.refer_code;
  const totalInvitedAmount = campaign?.all_referee_count ?? 0;

  return (
    <div className="w-screen pt-5 lg:pt-8">
      <div className="mx-auto w-full lg:max-w-[510px]">
        <div className="w-full px-4 lg:px-0">
          <Button
            variant="ghost"
            className="h-5! p-0! text-muted-foreground hover:bg-transparent"
            onClick={() => void goBack()}
          >
            <ChevronRight className="h-4! w-4!" />
            بازگشت
          </Button>
        </div>
        <div className="flex h-[calc(100dvh-46px)] w-full flex-col bg-background py-4 lg:mt-4 lg:h-fit lg:rounded-3xl lg:py-6">
          <div className="flex w-full flex-col items-center px-4 lg:px-6">
            <div className="w-full text-center text-lg font-bold text-foreground lg:text-start lg:text-xl">
              راهنمای دریافت جایزه
            </div>

            <div className="mt-6 w-full">
              <CampaignBanner />
            </div>

            {(isLoading || !campaign) && <Skeleton className="mt-6 h-5 w-56" />}
            {!(isLoading || !campaign) && !hasInviteTarget(campaign) && (
              <div className="mt-6 w-full text-center text-sm font-normal text-foreground">
                با هر دعوت موفق{" "}
                <span className="font-medium text-brand">{bonusLabel(campaign)}</span> پاداش بگیرید!
              </div>
            )}

            <div className="relative mt-6 flex w-full items-center justify-center gap-x-2.5 overflow-hidden rounded-lg border border-muted p-3">
              {/* Decorative — tinted through a mask so it follows the theme. */}
              <span
                aria-hidden
                className="pointer-events-none absolute top-[11px] -left-[13px] size-[76px] bg-muted"
                style={{
                  mask: `url(${TIMER_SPADE_SRC}) center / contain no-repeat`,
                  WebkitMask: `url(${TIMER_SPADE_SRC}) center / contain no-repeat`,
                }}
              />
              <div className="text-xs font-normal text-foreground">فقط</div>
              {campaign ? (
                // Mounted only once the payload is in — the timer seeds its state
                // from `initialSeconds` on mount and never re-reads the prop.
                <CampaignTimer initialSeconds={secondsUntil(campaign.ended_at)} />
              ) : (
                <Skeleton className="h-12 w-[152px]" />
              )}
              <div className="text-xs font-normal text-foreground">مانده تا پایان کمپین</div>
            </div>
            {totalInvitedAmount !== 0 && (
              <div className="flex items-center gap-x-2 rounded-b-lg bg-primary-foreground px-3 py-2">
                <UserPlus className="h-4 w-4 text-muted-foreground" />
                <div className="text-xs font-normal text-foreground opacity-80">
                  تعداد افراد دعوت شده
                </div>
                <div className="text-xs font-normal text-foreground">
                  {formatNumberWithCommas(totalInvitedAmount)} نفر
                </div>
              </div>
            )}

            <div className="mt-6 w-full text-sm font-bold text-foreground">{campaign?.name}</div>

            {isLoading && (
              <div className="mt-2 w-full space-y-2 pb-6">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            )}
            {!isLoading && campaign?.description && (
              <div className="mt-2 w-full pb-6 text-xs font-normal text-foreground">
                {campaign.description}
              </div>
            )}
          </div>

          <div className="mt-auto w-full lg:mt-4">
            <div className="w-full px-4 lg:px-6">
              {(isLoading || !campaign) && <Skeleton className="h-[88px] w-full rounded-lg" />}
              {!(isLoading || !campaign) && hasInviteTarget(campaign) && (
                <Progress campaign={campaign} target={campaign.target_number} />
              )}
              {!(isLoading || !campaign) && !hasInviteTarget(campaign) && (
                <CampaignRewards campaign={campaign} />
              )}
            </div>
            <div className="mt-4 w-full border-t border-muted px-4 pt-4 lg:px-6">
              <div className="flex w-full items-center justify-between rounded-lg bg-muted px-4 py-3">
                <div className="text-sm font-normal text-muted-foreground">کد دعوت شما</div>

                <div className="flex items-center gap-x-2">
                  {referCode ? (
                    <div className="text-sm font-normal text-foreground" dir="ltr">
                      {referCode}
                    </div>
                  ) : (
                    <Skeleton className="h-4 w-20" />
                  )}
                  <Button
                    variant="ghost"
                    className="h-5! w-5! p-0!"
                    disabled={!referCode}
                    onClick={() => {
                      if (referCode) handleCopy("کد دعوت", referCode);
                    }}
                  >
                    <CopyIcon className="h-4! w-4! text-brand!" />
                  </Button>
                </div>
              </div>

              <Button
                size={isMobile ? "default" : "lg"}
                className="mt-4 w-full"
                disabled={inviteLink === ""}
                onClick={() => {
                  void shareInvite({ referCode, inviteLink });
                }}
              >
                <Share2 className="h-4! w-4!" />
                اشتراک گذاری لینک دعوت
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignsPage;

/**
 * Invite progress for a campaign with a target. Once the target is met the card
 * becomes the way into the rewards screen — hence the chevron.
 */
const Progress = ({ campaign, target }: { campaign: CampaignNormalized; target: number }) => {
  const achieved = campaign.authed_referee_count;
  const isCompleted = achieved >= target;
  const remaining = Math.max(0, target - achieved);
  const filledRatio = target > 0 ? Math.min(1, achieved / target) : 0;

  if (isCompleted) {
    return (
      <Link
        href={INVITE_REWARDS_HREF}
        className="flex w-full items-center gap-x-4 rounded-lg bg-primary-foreground p-4"
      >
        <div className="flex flex-1 items-center gap-x-3">
          <GiftIcon className="h-6 w-6 text-success" />
          <div>
            <div className="text-xs font-normal text-success">
              شما {formatNumberWithCommas(achieved)} دعوت با موفقیت انجام داده‌اید!
            </div>
            <div className="mt-2 text-sm font-medium text-foreground">
              جایزه دریافتی شما: {bonusLabel(campaign)}
            </div>
          </div>
        </div>
        <ChevronLeft className="h-6 w-6 text-foreground" />
      </Link>
    );
  }

  return (
    <div className="flex w-full items-center gap-x-4 rounded-lg bg-primary-foreground p-4">
      <div className="flex-1">
        <div className="text-xs font-normal text-foreground">
          {formatNumberWithCommas(remaining)}/
          <span className="text-muted-foreground">{formatNumberWithCommas(target)}</span> دعوت موفق
          دیگر نیاز دارید تا جایزه را دریافت کنید
        </div>

        <div className="relative mt-4 h-1 w-full rounded-full bg-muted-foreground">
          <div
            className="absolute right-0 h-1 rounded-full bg-foreground"
            style={{ width: `${filledRatio * 100}%` }}
          />
        </div>
      </div>

      <GiftIcon className="h-6 w-6 text-brand" />
    </div>
  );
};

/** Reward summary for a campaign with no invite target. */
const CampaignRewards = ({ campaign }: { campaign: CampaignNormalized }) => {
  const meta = campaign.currency_type_meta;
  const isTomanBonus = campaign.bonus_currency_type === CurrencyType.IRR;
  // The meta is remapped IRR → TMN, so its name is already "تومان" — which is
  // the unit, not a useful card title. Name the reward kind instead.
  const title = isTomanBonus ? "ریالی" : meta.persian_name;

  const marketStatsQuery = usePricesGetMarketStatsNormalized(undefined, {
    query: MARKET_STATS_LIVE_QUERY,
  });
  // Live Toman price for one unit (gram, coin, …) of the bonus asset.
  const unitPriceIrt = marketStatsQuery.data?.data.items.find(
    (item) => item.currency.code === campaign.bonus_currency_type,
  )?.price_in_irt;

  const earnedAmount = decimalize(campaign.authed_referee_count).mul(campaign.bonus_amount);
  // A Toman bonus is already Toman, so only asset bonuses get the ≈ estimate —
  // and only once the market price has arrived.
  const earnedIrt =
    isTomanBonus || !unitPriceIrt ? null : earnedAmount.mul(unitPriceIrt).toFixed(0);

  return (
    <div className="w-full">
      <div className="flex w-full items-center justify-between">
        <div className="text-sm font-bold text-foreground">پاداش‌های دریافتی</div>
        <Link
          href={INVITE_REWARDS_HREF}
          className="flex items-center text-sm font-normal text-foreground"
        >
          مشاهده همه
          <ChevronLeft className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-4 flex w-full items-stretch gap-x-2.5">
        <div className="flex flex-1 items-center gap-x-3 rounded-xl bg-primary-foreground px-3 py-2">
          <Image
            src={currencyLogoSrc(campaign.bonus_currency_type)}
            alt={title}
            width={48}
            height={48}
            className="h-12 w-12"
          />
          <div>
            <div className="text-sm font-semibold text-foreground">{title}</div>
            <div className="mt-1 flex items-center gap-x-1">
              <StatefulText className="text-xs font-normal text-foreground">
                {earnedAmount.toFixed()}
              </StatefulText>
              <div className="flex gap-1 text-xs font-normal text-foreground">
                {bonusUnitLabel(campaign.bonus_currency_type)}
                {earnedIrt ? (
                  <span className="flex gap-1 text-xs text-muted-foreground">
                    ≈<StatefulText>{earnedIrt}</StatefulText>
                    تومان
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CampaignBanner = () => {
  const { query } = useUiElementsQuery("CAMPAIGN");
  const bannerInfo = query.data?.data.items[0];
  return (
    <>
      {bannerInfo?.file_url ? (
        <div className="w-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- API-supplied banner of unknown size, shown at its natural aspect ratio */}
          <img src={bannerInfo?.file_url} alt="campaign-banner" className="w-full rounded-lg" />
        </div>
      ) : null}
    </>
  );
};

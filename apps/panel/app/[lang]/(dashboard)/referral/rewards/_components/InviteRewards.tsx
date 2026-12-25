import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { Gift } from "lucide-react";

import type { CampaignBonusNormalized } from "@nargold/data";
import { Skeleton } from "@nargold/uikit";
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";
import { decimalize, formatDate, formatNumberWithCommas } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";

import { LazyMount } from "../../_components/LazyMount";
import { RewardsEmptyState } from "../../_components/ReferralEmptyState";
import { bonusUnitLabel } from "../../_lib/bonus-labels";
import { LONG_DATE_OPTIONS } from "../../_lib/referral-dates";
import { useCampaignBonuses } from "../../_lib/use-campaign-bonuses";
import MobileRewardItem from "./MobileRewardItem";

// Interaction-only: the drawer chunk loads the first time a row is tapped.
const MobileCampaignBonusDetailDrawer = dynamic(() => import("./MobileCampaignBonusDetailDrawer"), {
  ssr: false,
});

// Same element for every row — hoisted so the memoized rows keep their props.
const BONUS_ICON = <Gift className="h-4 w-4 text-success" />;

const headerData: { id: number; title: string; width?: string }[] = [
  {
    id: 1,
    title: "کمپین",
  },
  {
    id: 2,
    title: "پاداش دریافتی",
  },
  {
    id: 3,
    title: "ارزش (تومان)",
  },
  {
    id: 4,
    title: "تاریخ واریز پاداش",
  },
];

const InviteRewards = () => {
  const isMobile = useIsMobile();
  const { bonuses, isLoading } = useCampaignBonuses();

  if (!isLoading && bonuses.length === 0) {
    return (
      <RewardsEmptyState description="پس از تکمیل شرایط کمپین، پاداش دعوت اینجا نمایش داده می‌شود." />
    );
  }

  return (
    <>
      {isMobile ? (
        <InviteRewardsMobile bonuses={bonuses} isLoading={isLoading} />
      ) : (
        <InviteRewardsDesktop bonuses={bonuses} isLoading={isLoading} />
      )}
    </>
  );
};

export default InviteRewards;

const InviteRewardsDesktop = ({
  bonuses,
  isLoading,
}: {
  bonuses: CampaignBonusNormalized[];
  isLoading: boolean;
}) => {
  return (
    <div className="w-full pt-4">
      <div className="flex w-full items-center gap-x-2">
        {headerData.map((item, index) => (
          <div
            key={item.id}
            className={`${item.width ?? "flex-1"} flex ${index === 0 ? "items-center" : "items-center justify-center"}`}
          >
            <div className="text-sm font-medium text-muted-foreground">{item.title}</div>
          </div>
        ))}
      </div>

      <div className="w-full">
        {isLoading
          ? [1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex w-full items-center gap-x-2 border-b border-border py-10 last:border-none"
              >
                {headerData.map((cell, index) => (
                  <div
                    key={cell.id}
                    className={`flex flex-1 ${index === 0 ? "" : "justify-center"}`}
                  >
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ))
          : bonuses.map((bonus) => (
              <div
                key={bonus.campaign_payout_uuid}
                className="flex w-full items-center gap-x-2 border-b border-border py-10 last:border-none"
              >
                <div className="flex-1 text-right text-xs font-medium text-foreground">
                  {bonus.campaign_title || "-"}
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {decimalize(bonus.amount).toFixed()}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">
                    {bonusUnitLabel(bonus.currency_type)}{" "}
                    {bonus.currency_type !== "IRR" ? bonus.currency_type_meta.persian_name : ""}
                  </div>
                </div>
                <div className="flex flex-1 items-center justify-center">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {bonus.value_in_irr}
                  </StatefulText>
                </div>
                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {formatDate(bonus.created_at)}
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

const InviteRewardsMobile = ({
  bonuses,
  isLoading,
}: {
  bonuses: CampaignBonusNormalized[];
  isLoading: boolean;
}) => {
  const [selectedPayoutUuid, setSelectedPayoutUuid] = useState<string | null>(null);

  const closeCampaignBonusDetailDrawer = useCallback(() => {
    setSelectedPayoutUuid(null);
  }, []);

  // Stable identity — rows are memoized, so a per-row closure would defeat it.
  const selectBonus = useCallback(
    (campaignPayoutUuid: string) => setSelectedPayoutUuid(campaignPayoutUuid),
    [],
  );

  return (
    <>
      <div className="w-full py-2">
        {isLoading
          ? [1, 2, 3, 4].map((item) => <Skeleton key={item} className="mb-2! h-[74px] w-full" />)
          : bonuses.map((bonus) => (
              <MobileRewardItem
                key={bonus.campaign_payout_uuid}
                icon={BONUS_ICON}
                title={bonus.campaign_title}
                date={formatDate(bonus.created_at, LONG_DATE_OPTIONS)}
                statusText={`${formatNumberWithCommas(decimalize(bonus.amount).toFixed())} ${bonusUnitLabel(bonus.currency_type)}`}
                statusClassName="text-success"
                itemId={bonus.campaign_payout_uuid}
                onSelect={selectBonus}
                currencyPersianName={
                  bonus.currency_type !== "IRR" ? bonus.currency_type_meta.persian_name : undefined
                }
              />
            ))}
      </div>
      <LazyMount when={!!selectedPayoutUuid}>
        <MobileCampaignBonusDetailDrawer
          isOpen={!!selectedPayoutUuid}
          onClose={closeCampaignBonusDetailDrawer}
          campaignPayoutUuid={selectedPayoutUuid}
        />
      </LazyMount>
    </>
  );
};

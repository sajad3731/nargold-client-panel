import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDownLeft } from "lucide-react";

import type { ReferralBonusItemNormalized } from "@nargold/data";
import { Skeleton } from "@nargold/uikit";
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";
import { decimalize, formatDate, formatNumberWithCommas } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";

import { LazyMount } from "../../_components/LazyMount";
import { RewardsEmptyState } from "../../_components/ReferralEmptyState";
import { bonusDescription, bonusUnitLabel } from "../../_lib/bonus-labels";
import { LONG_DATE_OPTIONS } from "../../_lib/referral-dates";
import { useReferralBonuses } from "../../_lib/use-referral-bonuses";
import MobileRewardItem from "./MobileRewardItem";

// Interaction-only: the drawer chunk loads the first time a row is tapped.
const MobileRewardDetailDrawer = dynamic(() => import("./MobileRewardDetailDrawer"), {
  ssr: false,
});

// Same element for every row — hoisted so the memoized rows keep their props.
const BONUS_ICON = <ArrowDownLeft className="h-4 w-4 text-success" />;

const headerData: { id: number; title: string; width?: string }[] = [
  {
    id: 1,
    title: "کاربر",
  },
  {
    id: 2,
    title: "پاداش دریافتی",
  },
  {
    id: 3,
    title: "کد دعوت",
  },
  {
    id: 4,
    title: "تاریخ واریز پاداش",
  },
  {
    id: 5,
    title: "شرح تراکنش",
  },
];

const FeeRewards = () => {
  const isMobile = useIsMobile();
  const { bonuses, isLoading } = useReferralBonuses();

  if (!isLoading && bonuses.length === 0) {
    return <RewardsEmptyState />;
  }

  return (
    <>
      {isMobile ? (
        <FeeRewardsMobile bonuses={bonuses} isLoading={isLoading} />
      ) : (
        <FeeRewardsDesktop bonuses={bonuses} isLoading={isLoading} />
      )}
    </>
  );
};

export default FeeRewards;

const FeeRewardsDesktop = ({
  bonuses,
  isLoading,
}: {
  bonuses: ReferralBonusItemNormalized[];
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
                key={bonus.journal_entry_item_uuid}
                className="flex w-full items-center gap-x-2 border-b border-border py-10 last:border-none"
              >
                <div className="flex-1 text-right text-xs font-medium text-foreground" dir="ltr">
                  {bonus.phone_number || "-"}
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {decimalize(bonus.bonus_fee_amount).toFixed()}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">
                    {bonusUnitLabel(bonus.bonus_currency_type)}
                  </div>
                </div>
                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {bonus.referral_code || "-"}
                </div>
                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {formatDate(bonus.created_at)}
                </div>
                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {bonusDescription(bonus.trade_currency_type)}
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

const FeeRewardsMobile = ({
  bonuses,
  isLoading,
}: {
  bonuses: ReferralBonusItemNormalized[];
  isLoading: boolean;
}) => {
  const [selectedBonusUuid, setSelectedBonusUuid] = useState<string | null>(null);

  const closeMobileRewardDetailDrawer = useCallback(() => {
    setSelectedBonusUuid(null);
  }, []);

  // Stable identity — rows are memoized, so a per-row closure would defeat it.
  const selectBonus = useCallback(
    (journalEntryItemUuid: string) => setSelectedBonusUuid(journalEntryItemUuid),
    [],
  );

  return (
    <>
      <div className="w-full py-2">
        {isLoading
          ? [1, 2, 3, 4].map((item) => <Skeleton key={item} className="mb-2! h-[74px] w-full" />)
          : bonuses.map((bonus) => (
              <MobileRewardItem
                key={bonus.journal_entry_item_uuid}
                icon={BONUS_ICON}
                title={`پاداش ${bonusDescription(bonus.trade_currency_type)}`}
                date={formatDate(bonus.created_at, LONG_DATE_OPTIONS)}
                statusText={`${formatNumberWithCommas(decimalize(bonus.bonus_fee_amount).toFixed())} ${bonusUnitLabel(bonus.bonus_currency_type)}`}
                statusClassName="text-success"
                itemId={bonus.journal_entry_item_uuid}
                onSelect={selectBonus}
              />
            ))}
      </div>
      <LazyMount when={!!selectedBonusUuid}>
        <MobileRewardDetailDrawer
          isOpen={!!selectedBonusUuid}
          onClose={closeMobileRewardDetailDrawer}
          type="fee"
          journalEntryItemUuid={selectedBonusUuid}
        />
      </LazyMount>
    </>
  );
};

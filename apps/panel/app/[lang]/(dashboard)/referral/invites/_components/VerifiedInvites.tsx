import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { UserCheck } from "lucide-react";

import type { RefereeItemNormalized } from "@nargold/data";
import { Skeleton } from "@nargold/uikit";
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";
import { formatDate } from "@nargold/utils";

import StatefulText from "@/components/stateful-text/StatefulText";

import { LazyMount } from "../../_components/LazyMount";
import { RefereesEmptyState } from "../../_components/ReferralEmptyState";
import { LONG_DATE_OPTIONS } from "../../_lib/referral-dates";
import { useReferees } from "../../_lib/use-referees";
import MobileInviteItem from "./MobileInviteItem";

// Interaction-only: the drawer chunk loads the first time a row is tapped.
const MobileInviteDetailDrawer = dynamic(() => import("./MobileInviteDetailDrawer"), {
  ssr: false,
});

// Same element for every row — hoisted so the memoized rows keep their props.
const VERIFIED_ICON = <UserCheck className="h-4 w-4 text-muted-foreground" />;

const headerData: { id: number; title: string; width?: string }[] = [
  {
    id: 1,
    title: "کاربر",
  },
  {
    id: 2,
    title: "کد دعوت",
  },
  {
    id: 3,
    title: "عنوان کد دعوت",
  },
  {
    id: 4,
    title: "مجموع درآمد",
  },
  {
    id: 5,
    title: "تاریخ دعوت",
  },
  {
    id: 6,
    title: "تاریخ احراز هویت",
  },
  {
    id: 7,
    title: "وضعیت",
  },
];

const VerifiedInvites = () => {
  const isMobile = useIsMobile();
  const { referees, isLoading } = useReferees(true);

  if (!isLoading && referees.length === 0) {
    return (
      <RefereesEmptyState description="هنوز هیچ‌کدام از دوستان دعوت‌شده احراز هویت نکرده‌اند." />
    );
  }

  return (
    <>
      {isMobile ? (
        <VerifiedInvitesMobile referees={referees} isLoading={isLoading} />
      ) : (
        <VerifiedInvitesDesktop referees={referees} isLoading={isLoading} />
      )}
    </>
  );
};

export default VerifiedInvites;

const VerifiedInvitesDesktop = ({
  referees,
  isLoading,
}: {
  referees: RefereeItemNormalized[];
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
          : referees.map((referee) => (
              <div
                key={referee.user_referral_uuid}
                className="flex w-full items-center gap-x-2 border-b border-border py-10 last:border-none"
              >
                <div className="flex-1 text-right text-xs font-medium text-foreground" dir="ltr">
                  {referee.phone_number}
                </div>
                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {referee.code || "-"}
                </div>
                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {referee.title_code || "-"}
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-1">
                  {/* Toman (normalized from the Rial the endpoint reports).
                      Null when the API omits it — StatefulText renders "-". */}
                  <StatefulText className="text-xs font-medium text-foreground">
                    {referee.total_bonus}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">تومان</div>
                </div>
                <div className="flex-1 text-center text-xs font-medium text-muted-foreground">
                  {formatDate(referee.created_at)}
                </div>
                <div className="flex-1 text-center text-xs font-medium text-muted-foreground">
                  {referee.authed_at ? formatDate(referee.authed_at) : "-"}
                </div>
                <div className="flex flex-1 items-center justify-center">
                  <div className="w-fit rounded-full bg-secondary px-2.5 py-0.5 text-center text-xs font-medium text-success">
                    احراز هویت موفق
                  </div>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
};

const VerifiedInvitesMobile = ({
  referees,
  isLoading,
}: {
  referees: RefereeItemNormalized[];
  isLoading: boolean;
}) => {
  const [selectedReferralUuid, setSelectedReferralUuid] = useState<string | null>(null);

  const closeMobileInviteDetailDrawer = useCallback(() => {
    setSelectedReferralUuid(null);
  }, []);

  // Stable identity — rows are memoized, so a per-row closure would defeat it.
  const selectReferee = useCallback(
    (userReferralUuid: string) => setSelectedReferralUuid(userReferralUuid),
    [],
  );

  return (
    <>
      <div className="w-full py-2">
        {isLoading
          ? [1, 2, 3, 4].map((item) => <Skeleton key={item} className="mb-2! h-[74px] w-full" />)
          : referees.map((referee) => (
              <MobileInviteItem
                key={referee.user_referral_uuid}
                icon={VERIFIED_ICON}
                title={referee.phone_number}
                date={formatDate(referee.created_at, LONG_DATE_OPTIONS)}
                statusText="احراز هویت موفق"
                statusClassName="text-success"
                itemId={referee.user_referral_uuid}
                onSelect={selectReferee}
              />
            ))}
      </div>
      <LazyMount when={!!selectedReferralUuid}>
        <MobileInviteDetailDrawer
          isOpen={!!selectedReferralUuid}
          onClose={closeMobileInviteDetailDrawer}
          userReferralUuid={selectedReferralUuid}
        />
      </LazyMount>
    </>
  );
};

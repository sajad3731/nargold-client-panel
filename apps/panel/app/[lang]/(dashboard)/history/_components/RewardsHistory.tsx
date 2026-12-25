"use client";

import Image from "next/image";
import Link from "next/link";

import type { SearchReportInternalDepositItemNormalized } from "@nargold/data";
import { useApiRouterTypeREPORTSearchInternalDepositsNormalized } from "@nargold/data/hooks/use-normalized";
import { ChevronLeft, Skeleton } from "@nargold/uikit";
import { useIsMobile } from "@nargold/uikit/hooks/use-mobile";
import { formatDate } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import NoData from "@/components/no-data/NoData";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

const findUnit = (unit: string): string => {
  if (unit === "GRAM") {
    return "گرم";
  }
  if (
    unit.toLowerCase() === "irr" ||
    unit.toLowerCase() === "irt" ||
    unit.toLowerCase() === "tmn" ||
    unit.toLowerCase() === "toman"
  ) {
    return "تومان";
  }
  return unit;
};

const RewardsHistory = () => {
  const isMobile = useIsMobile();
  const { userUuid } = useProfileUser();

  const {
    data: internalDeposits,
    isLoading,
    isError,
    refetch,
  } = useApiRouterTypeREPORTSearchInternalDepositsNormalized(userUuid, { page: 1, page_size: 20 });

  if (internalDeposits?.data.items.length === 0 && !isLoading) {
    return (
      <div className="w-full py-16">
        <NoData />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full py-10">
        <ApiError
          retryFunction={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  return (
    <>
      {isMobile ? (
        <Mobile isLoading={isLoading} rewardsList={internalDeposits?.data.items ?? []} />
      ) : (
        <Desktop isLoading={isLoading} rewardsList={internalDeposits?.data.items ?? []} />
      )}
    </>
  );
};

export default RewardsHistory;

const rewardsTableHeader = [
  { id: "1", title: "دریافتی", position: "justify-start" },
  { id: "2", title: "مقدار", position: "justify-center" },
  { id: "6", title: "تاریخ", position: "justify-center", width: "w-[100px]" },
  { id: "5", title: "توضیحات", position: "justify-center" },
];

const Desktop = ({
  isLoading,
  rewardsList,
}: {
  isLoading: boolean;
  rewardsList: SearchReportInternalDepositItemNormalized[];
}) => {
  return (
    <div className="w-full">
      {/* -------table-header---------------------- */}
      <div className="mt-4 flex w-full items-center gap-x-3 py-4">
        {rewardsTableHeader.map((item) => (
          <div
            key={item.id}
            className={`${item.width ?? "flex-1"} flex shrink-0 items-center gap-x-1 ${item.position}`}
          >
            <div className="text-sm font-medium text-muted-foreground">{item.title}</div>
          </div>
        ))}
      </div>
      {/* -------table-body---------------------- */}
      {isLoading ? (
        <RewardsHistoryDesktopLoading />
      ) : (
        <div className="w-full">
          {rewardsList.map((item) => {
            return (
              <Link
                key={item.reference_uuid}
                className="flex w-full cursor-pointer items-center gap-x-3 border-b border-border py-10 last:border-none"
                href={`/history/${item.reference_uuid}?category=reward&sourceType=${item.source_type}`}
              >
                <div className="flex flex-1 items-center gap-x-2">
                  <Image
                    src={item.currency_type_meta.logo_url}
                    alt="coin-logo"
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full"
                  />
                  <div className="text-xs font-medium text-foreground">
                    {item.currency_type_meta.persian_name}
                  </div>
                </div>
                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {item.amount}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">
                    {item.currency_type_meta.unit ? findUnit(item.currency_type_meta.unit) : "-"}
                  </div>
                </div>
                <div className="w-[100px] shrink-0 text-center text-xs font-medium text-muted-foreground">
                  {item.created_at ? formatDate(item.created_at) : "-"}
                </div>
                <div className="flex-1 text-center text-xs font-medium text-muted-foreground">
                  -
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

const RewardsHistoryDesktopLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3].map((item) => {
        // const status = fiatStatusBadge(deposit.deposit_status_type);
        return (
          <div
            key={item}
            className="flex w-full cursor-pointer items-center gap-x-3 border-b border-border py-10 last:border-none"
          >
            <div className="flex flex-1 items-center gap-x-2">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-4 w-10 rounded-full" />
            </div>
            <div className="flex flex-1 items-center justify-center gap-x-1">
              <Skeleton className="h-4 w-14 rounded-full" />
            </div>
            <Skeleton className="h-4 w-[90px] rounded-full" />
            <div className="flex flex-1 items-center justify-center">
              <Skeleton className="h-4 w-16 rounded-full" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Mobile = ({
  isLoading,
  rewardsList,
}: {
  isLoading: boolean;
  rewardsList: SearchReportInternalDepositItemNormalized[];
}) => {
  if (isLoading) {
    return <MobileLoading />;
  }
  return (
    <div className="flex w-full flex-col py-4">
      {rewardsList.map((item) => (
        <Link
          key={item.reference_uuid}
          className="flex w-full items-center justify-between border-b border-muted py-4 last:border-none"
          href={`/history/${item.reference_uuid}?category=reward&sourceType=${item.source_type}`}
        >
          <div className="flex items-center gap-x-3">
            <Image
              src={item.currency_type_meta.logo_url}
              alt="coin-logo"
              width={24}
              height={24}
              className="h-6 w-6 rounded-full"
            />
            <div>
              <div className="text-sm font-semibold text-foreground">
                {item.currency_type_meta.persian_name}
              </div>
              <div className="mt-1.5 text-xs font-medium text-muted-foreground">
                {formatDate(item.created_at)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-x-1">
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-x-1">
                <StatefulText className="text-xs font-semibold text-muted-foreground">
                  {item.amount}
                </StatefulText>
                <div className="text-xs font-medium text-muted-foreground">
                  {item.currency_type_meta.unit ? findUnit(item.currency_type_meta.unit) : "-"}
                </div>
              </div>
              <div className="mt-1.5 max-w-[100px] overflow-hidden text-xs font-medium text-ellipsis whitespace-nowrap text-muted-foreground">
                {" "}
                -
              </div>
            </div>
            <ChevronLeft className="h-6 w-6 stroke-1 text-muted-foreground" />
          </div>
        </Link>
      ))}
    </div>
  );
};

const MobileLoading = () => {
  return (
    <div className="flex w-full flex-col py-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="flex w-full items-center justify-between border-b border-muted py-4 last:border-none"
        >
          <div className="flex items-center gap-x-3">
            <Skeleton className="h-6 w-6 rounded-full" />
            <div>
              <Skeleton className="h-5 w-10 rounded-full" />
              <Skeleton className="mt-1.5 h-4 w-14 rounded-full" />
            </div>
          </div>
          <div className="flex items-center gap-x-1">
            <div>
              <Skeleton className="h-4 w-10 rounded-full" />
              <Skeleton className="mt-1.5 h-4 w-14 rounded-full" />
            </div>
            <ChevronLeft className="h-6 w-6 stroke-1 text-muted-foreground" />
          </div>
        </div>
      ))}
    </div>
  );
};

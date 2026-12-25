"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, SearchXIcon } from "lucide-react";

import {
  useApiRouterTypeFIATSearchFiatWithdrawsNormalized,
  type FiatWithdrawNormalized,
} from "@nargold/data";
import { Button, Skeleton } from "@nargold/uikit";
import { decimalize } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import NoData from "@/components/no-data/NoData";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { fiatWithdrawStatusBadge, formatHistoryDate } from "./history-utils";

const PAGE_STEP = 20;
const MAX_PAGE_SIZE = 100;

const WithdrawTableHeader = [
  { id: "1", title: "تاریخ", position: "justify-start", width: "w-[100px]" },
  { id: "2", title: "مقدار", position: "justify-center" },
  { id: "3", title: "کارمزد", position: "justify-center" },
  { id: "4", title: "مقدار برداشت شده", position: "justify-center" },
  {
    id: "5",
    title: "شماره شبا",
    position: "justify-center",
    width: "w-[170px]",
  },
  { id: "6", title: "وضعیت", position: "justify-center" },
  { id: "7", title: "جزییات", width: "w-[50px]", position: "justify-end" },
];

/** Net received = requested amount − service fee. */
function netAmount(withdraw: FiatWithdrawNormalized): string {
  return decimalize(withdraw.amount).sub(decimalize(withdraw.service_fee)).toFixed(0);
}

const WithdrawHistory = () => {
  const isMobile = useIsMobile();
  const { userUuid } = useProfileUser();
  const [pageSize, setPageSize] = useState(PAGE_STEP);

  const withdrawsQuery = useApiRouterTypeFIATSearchFiatWithdrawsNormalized(
    userUuid,
    { page_size: pageSize },
    { query: { enabled: !!userUuid } },
  );

  const withdraws = withdrawsQuery.data?.data.items ?? [];
  const total = withdrawsQuery.data?.data.total_count ?? 0;
  const canLoadMore = withdraws.length < total && pageSize < MAX_PAGE_SIZE;

  if (withdrawsQuery.isError) {
    return <ApiError className="py-16" retryFunction={() => withdrawsQuery.refetch()} />;
  }

  if (!withdrawsQuery.isLoading && withdraws.length === 0) {
    return (
      <div className="w-full py-16">
        <NoData
          description="هنوز برداشتی انجام نشده"
          actionButtopn={
            <Link href="/withdraw/fiat">
              <Button variant="secondary">
                {" "}
                برداشت <ChevronLeft className="h-4 w-4" />
              </Button>
            </Link>
          }
          icon={<SearchXIcon className="h-8 w-8 stroke-1 text-brand" />}
        />
      </div>
    );
  }

  return (
    <>
      {isMobile ? (
        <WithdrawHistoryMobile withdraws={withdraws} isLoading={withdrawsQuery.isLoading} />
      ) : (
        <WithdrawHistoryDesktop withdraws={withdraws} isLoading={withdrawsQuery.isLoading} />
      )}

      {canLoadMore && (
        <div className="mt-4 flex w-full justify-center">
          <Button
            variant="outline"
            onClick={() => setPageSize((size) => Math.min(MAX_PAGE_SIZE, size + PAGE_STEP))}
          >
            نمایش بیشتر
          </Button>
        </div>
      )}
    </>
  );
};

export default WithdrawHistory;

const WithdrawHistoryDesktop = ({
  withdraws,
  isLoading,
}: {
  withdraws: FiatWithdrawNormalized[];
  isLoading: boolean;
}) => {
  return (
    <div className="w-full">
      {/* -------table-header---------------------- */}
      <div className="mt-4 flex w-full items-center gap-x-3 py-4">
        {WithdrawTableHeader.map((item) => (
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
        <WithdrawHistoryDesktopLoading />
      ) : (
        <div className="w-full">
          {withdraws.map((withdraw) => {
            const status = fiatWithdrawStatusBadge(withdraw.withdraw_status_type);
            return (
              <Link
                key={withdraw.fiat_withdraw_uuid}
                href={`/history/${withdraw.fiat_withdraw_uuid}?category=withdraw`}
                className="flex w-full cursor-pointer items-center gap-x-3 border-b border-border py-10 last:border-none"
              >
                <div className="w-[100px] shrink-0 text-xs font-medium text-muted-foreground">
                  {formatHistoryDate(withdraw.created_at)}
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {withdraw.amount}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">تومان</div>
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {withdraw.service_fee}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">تومان</div>
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {netAmount(withdraw)}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">تومان</div>
                </div>

                <div className="w-[170px] text-center text-xs font-medium text-muted-foreground">
                  -
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <div
                    className={`rounded-full bg-secondary px-2.5 py-1 text-xs font-medium ${status.className}`}
                  >
                    {status.label}
                  </div>
                </div>

                <div className="flex w-[50px] items-center justify-end">
                  <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

const WithdrawHistoryDesktopLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="flex w-full cursor-pointer items-center gap-x-3 border-b border-border py-10 last:border-none"
        >
          <div className="flex w-[100px] shrink-0 items-center">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center gap-x-1">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center gap-x-1">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center gap-x-1">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex w-[170px] items-center justify-center">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-8 w-20 rounded-full" />
          </div>
          <div className="flex w-[50px] items-center justify-end">
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

const WithdrawHistoryMobile = ({
  withdraws,
  isLoading,
}: {
  withdraws: FiatWithdrawNormalized[];
  isLoading: boolean;
}) => {
  if (isLoading) {
    return <WithdrawHistoryMobileLoading />;
  }
  return (
    <div className="w-full">
      {withdraws.map((withdraw) => {
        const status = fiatWithdrawStatusBadge(withdraw.withdraw_status_type);
        return (
          <Link
            key={withdraw.fiat_withdraw_uuid}
            href={`/history/${withdraw.fiat_withdraw_uuid}?category=withdraw`}
            className="flex w-full items-center justify-between border-b border-muted py-6 last:border-none"
          >
            <div className="flex items-center gap-x-3">
              <Image
                src="/assets/images/global/tmn-logo.png"
                width={24}
                height={24}
                alt="tmn-logo"
                className="h-6 w-6"
              />
              <div>
                <div className="text-sm font-semibold text-foreground">برداشت تومان</div>
                <div className="mt-2 flex items-center gap-x-1">
                  <StatefulText className="text-xs font-semibold text-muted-foreground">
                    {withdraw.amount}
                  </StatefulText>
                  <div className="text-xs font-semibold text-muted-foreground">تومان</div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-x-2">
              <div className="flex flex-col items-end">
                <div
                  className={`rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium ${status.className}`}
                >
                  {status.label}
                </div>
                <div className="mt-2 text-xs font-medium text-muted-foreground">
                  {formatHistoryDate(withdraw.created_at)}
                </div>
              </div>
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

const WithdrawHistoryMobileLoading = () => {
  return (
    <div className="w-full">
      {[0, 1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="flex w-full items-center justify-between border-b border-muted py-6 last:border-none"
        >
          <div className="flex items-center gap-x-3">
            <Skeleton className="h-6 w-6 rounded-full" />
            <div>
              <Skeleton className="h-5 w-8 rounded-full" />
              <div className="mt-2 flex items-center gap-x-1">
                <Skeleton className="h-4 w-9 rounded-full" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-x-2">
            <div className="flex flex-col items-end">
              <Skeleton className="h-5 w-8 rounded-full" />
              <Skeleton className="mt-2 h-4 w-9 rounded-full" />
            </div>
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

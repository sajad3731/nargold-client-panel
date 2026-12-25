"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, SearchXIcon } from "lucide-react";

import {
  useApiRouterTypeFIATSearchFiatDepositsNormalized,
  type FiatDepositNormalized,
} from "@nargold/data";
import { Button, Skeleton } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import NoData from "@/components/no-data/NoData";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useIsMobile } from "@/lib/hooks/useIsMobile";

import { depositTypeLabel, fiatDepositStatusBadge, formatHistoryDate } from "./history-utils";

const PAGE_STEP = 20;
const MAX_PAGE_SIZE = 100;

const DepositTableHeader = [
  { id: "1", title: "تاریخ", position: "justify-start", width: "w-[100px]" },
  { id: "2", title: "مقدار", position: "justify-center" },
  { id: "3", title: "کارمزد", position: "justify-center" },
  { id: "4", title: "نوع واریز", position: "justify-center" },
  { id: "5", title: "شماره کارت", position: "justify-center" },
  { id: "6", title: "وضعیت", position: "justify-center" },
  { id: "7", title: "جزییات", width: "w-[50px]", position: "justify-end" },
];

const DepositHistory = () => {
  const isMobile = useIsMobile();
  const { userUuid } = useProfileUser();
  const [pageSize, setPageSize] = useState(PAGE_STEP);

  const depositsQuery = useApiRouterTypeFIATSearchFiatDepositsNormalized(
    userUuid,
    { page_size: pageSize },
    { query: { enabled: !!userUuid } },
  );

  const deposits = depositsQuery.data?.data.items ?? [];
  const total = depositsQuery.data?.data.total_count ?? 0;
  const canLoadMore = deposits.length < total && pageSize < MAX_PAGE_SIZE;

  if (depositsQuery.isError) {
    return <ApiError className="py-16" retryFunction={() => depositsQuery.refetch()} />;
  }

  if (!depositsQuery.isLoading && deposits.length === 0) {
    return (
      <div className="w-full py-16">
        <NoData
          description="هنوز واریزی انجام نشده"
          actionButtopn={
            <Link href="/deposit/fiat">
              <Button variant="secondary">
                {" "}
                واریز <ChevronLeft className="h-4 w-4" />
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
        <DepositHistoryMobile deposits={deposits} isLoading={depositsQuery.isLoading} />
      ) : (
        <DepositHistoryDesktop deposits={deposits} isLoading={depositsQuery.isLoading} />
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

export default DepositHistory;

const DepositHistoryDesktop = ({
  deposits,
  isLoading,
}: {
  deposits: FiatDepositNormalized[];
  isLoading: boolean;
}) => {
  return (
    <div className="w-full">
      {/* -------table-header---------------------- */}
      <div className="mt-4 flex w-full items-center gap-x-3 py-4">
        {DepositTableHeader.map((item) => (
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
        <DepositHistoryDesktopLoading />
      ) : (
        <div className="w-full">
          {deposits.map((deposit) => {
            const status = fiatDepositStatusBadge(deposit.deposit_status_type);
            return (
              <Link
                key={deposit.fiat_deposit_uuid}
                href={`/history/${deposit.fiat_deposit_uuid}?category=deposit`}
                className="flex w-full items-center gap-x-3 border-b border-border py-10 last:border-none"
              >
                <div className="w-[100px] shrink-0 text-xs font-medium text-muted-foreground">
                  {formatHistoryDate(deposit.created_at)}
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {deposit.amount}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">تومان</div>
                </div>

                <div className="flex flex-1 items-center justify-center gap-x-1">
                  <StatefulText className="text-xs font-medium text-foreground">
                    {deposit.service_fee}
                  </StatefulText>
                  <div className="text-xs font-medium text-foreground">تومان</div>
                </div>

                <div className="flex-1 text-center text-xs font-medium text-foreground">
                  {depositTypeLabel(deposit.deposit_type)}
                </div>

                <div className="flex-1 text-center text-xs font-medium text-muted-foreground">
                  -
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <div
                    className={`rounded-full bg-secondary px-2.5 py-1 text-xs font-medium ${status.className}`}
                  >
                    {status.label}
                  </div>
                </div>

                <div className="flex w-[50px] shrink-0 items-center justify-end">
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

const DepositHistoryDesktopLoading = () => {
  return (
    <div className="w-full">
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="flex w-full items-center gap-x-3 border-b border-border py-10 last:border-none"
        >
          <div className="flex w-[90px] shrink-0 items-center">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <div className="flex w-[50px] shrink-0 items-center justify-end">
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

const DepositHistoryMobile = ({
  deposits,
  isLoading,
}: {
  deposits: FiatDepositNormalized[];
  isLoading: boolean;
}) => {
  if (isLoading) {
    return <DepositHistoryMobileLoading />;
  }
  return (
    <div className="w-full">
      {deposits.map((deposit) => {
        const status = fiatDepositStatusBadge(deposit.deposit_status_type);
        return (
          <Link
            key={deposit.fiat_deposit_uuid}
            href={`/history/${deposit.fiat_deposit_uuid}?category=deposit`}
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
                <div className="text-sm font-semibold text-foreground">واریز تومان</div>
                <div className="mt-2 flex items-center gap-x-1">
                  <StatefulText className="text-xs font-semibold text-muted-foreground">
                    {deposit.amount}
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
                  {formatHistoryDate(deposit.created_at)}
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

const DepositHistoryMobileLoading = () => {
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
              <Skeleton className="h-5 w-9 rounded-full" />
              <Skeleton className="mt-2 h-4 w-8 rounded-full" />
            </div>
            <Skeleton className="h-4 w-4 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
};

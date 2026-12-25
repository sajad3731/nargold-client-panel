"use client";

import Image from "next/image";

import type { ReportInternalDepositSourceType } from "@nargold/data";
import { useApiRouterTypeREPORTGetInternalDepositDetailNormalized } from "@nargold/data/hooks/use-normalized";
import { Button, Skeleton } from "@nargold/uikit";
import { formatDate } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import { useBackStack } from "@/lib/back-stack";

interface Props {
  uuid: string;
  sourceType: string | null;
}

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

const RewardsHistoryItemDetail = ({ uuid, sourceType }: Props) => {
  const { userUuid } = useProfileUser();
  const { goBack } = useBackStack();

  const {
    data: internalDeposit,
    isLoading,
    isError,
    refetch,
  } = useApiRouterTypeREPORTGetInternalDepositDetailNormalized(
    userUuid,
    uuid,
    {
      source_type: sourceType as ReportInternalDepositSourceType,
    },
    {
      query: {
        enabled: !!uuid && !!sourceType && !!userUuid,
      },
    },
  );

  if (isLoading) {
    return (
      <div className="w-full bg-background p-4 shadow-xl lg:rounded-3xl lg:p-6">
        <Skeleton className="mx-auto h-10 w-10 rounded-full" />
        <Skeleton className="mx-auto mt-3 h-7 w-32 rounded-full" />
        <Skeleton className="mt-6 h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full bg-background p-4 shadow-xl lg:rounded-3xl lg:p-6">
        <ApiError retryFunction={() => refetch()} />
      </div>
    );
  }

  const statusType = internalDeposit?.data.status_type;
  const isSuccessful = statusType === "COMPLETED";
  const isFailed = statusType === "FAILED";
  const unsuccessfulStatus = isFailed ? "error" : "pending";
  const status = isSuccessful ? "success" : unsuccessfulStatus;

  return (
    <div className="relative w-full overflow-x-hidden bg-background p-4 pb-[72px] shadow-xl lg:rounded-3xl lg:p-6">
      {status === "error" && (
        <Image
          alt=""
          src="/assets/images/history/back-light-error.webp"
          width={1600}
          height={856}
          loading="eager"
          className="absolute top-0 right-0 z-1 w-full"
        />
      )}
      {status === "success" && (
        <Image
          alt=""
          src="/assets/images/history/back-light-success.webp"
          width={1600}
          height={856}
          loading="eager"
          className="absolute top-0 right-0 z-1 w-full"
        />
      )}
      {/* --------content--------------- */}
      <div className="relative z-2 flex w-full flex-col items-center">
        {internalDeposit?.data.currency_type_meta.logo_url && (
          <Image
            src={internalDeposit?.data.currency_type_meta.logo_url}
            alt="coin-logo"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full"
          />
        )}

        <div className="mt-2 flex items-center gap-x-1">
          <StatefulText className="text-xl font-bold text-foreground">
            {internalDeposit?.data.amount}
          </StatefulText>
          <div className="text-xl font-bold text-foreground">
            {internalDeposit?.data.currency_type_meta.unit
              ? findUnit(internalDeposit?.data.currency_type_meta.unit)
              : ""}
          </div>
        </div>

        <div className="mt-2 text-sm font-medium text-muted-foreground">
          واریز {internalDeposit?.data.currency_type_meta.persian_name}
        </div>

        <div className="mt-6 flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">مقدار </div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-muted-foreground">
              {internalDeposit?.data.amount}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">
              {internalDeposit?.data.currency_type_meta.unit
                ? findUnit(internalDeposit?.data.currency_type_meta.unit)
                : ""}
            </div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">تاریخ</div>
          <div className="text-xs font-medium text-muted-foreground">
            {internalDeposit?.data.created_at ? formatDate(internalDeposit?.data.created_at) : "-"}
          </div>
        </div>

        <div className="flex w-full items-center justify-between py-2">
          <div className="text-xs font-bold text-muted-foreground">توضیحات</div>
          <div className="text-xs font-medium text-muted-foreground">
            {internalDeposit?.data.description ? internalDeposit?.data.description : "-"}
          </div>
        </div>

        <div className="fixed right-0 bottom-0 w-full bg-background p-4 lg:static lg:mt-6 lg:p-0">
          <Button
            variant="outline"
            className="w-full"
            onClick={() => void goBack("/history?category=rewards")}
          >
            بازگشت
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RewardsHistoryItemDetail;

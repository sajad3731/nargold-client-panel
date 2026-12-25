"use client";

import Image from "next/image";
import Link from "next/link";

import {
  FiatDepositStatusType,
  useApiRouterTypeFIATGetFiatDepositDetailNormalized,
} from "@nargold/data";
import { Alert, AlertCircle, AlertDescription, Button, Skeleton } from "@nargold/uikit";

import { ApiError } from "@/components/api-error";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { depositTypeLabel, formatHistoryDate } from "./history-utils";

interface Props {
  uuid: string;
}

const DepositHistoryItemDetail = ({ uuid }: Props) => {
  const { userUuid } = useProfileUser();
  const detailQuery = useApiRouterTypeFIATGetFiatDepositDetailNormalized(userUuid, uuid, {
    query: { enabled: !!userUuid && !!uuid },
  });
  const deposit = detailQuery.data?.data;

  if (detailQuery.isLoading) {
    return (
      <div className="w-full bg-background p-4 shadow-xl lg:rounded-3xl lg:p-6">
        <Skeleton className="mx-auto h-10 w-10 rounded-full" />
        <Skeleton className="mx-auto mt-3 h-7 w-32 rounded-full" />
        <Skeleton className="mt-6 h-40 w-full rounded-2xl" />
      </div>
    );
  }

  if (detailQuery.isError || !deposit) {
    return (
      <div className="w-full bg-background p-4 shadow-xl lg:rounded-3xl lg:p-6">
        <ApiError retryFunction={() => detailQuery.refetch()} />
      </div>
    );
  }

  const statusType = deposit.deposit_status_type;
  const isSuccessful =
    statusType === FiatDepositStatusType.SUCCESSFUL ||
    statusType === FiatDepositStatusType.ADMIN_APPROVED;
  const isFailed =
    statusType === FiatDepositStatusType.FAILED ||
    statusType === FiatDepositStatusType.ADMIN_REJECTED;
  const unsuccessfulStatus = isFailed ? "error" : "pending";
  const status = isSuccessful ? "success" : unsuccessfulStatus;
  const sourceAccount =
    deposit.user_bank_account?.card_number ?? deposit.user_bank_account?.sheba_number ?? "-";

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
        <Image
          src="/assets/images/global/tmn-logo.png"
          alt="tmn-logo"
          width={40}
          height={40}
          className="h-10 w-10"
        />

        <div className="mt-2 flex items-center gap-x-1">
          <StatefulText className="text-xl font-bold text-foreground">
            {deposit.amount}
          </StatefulText>
          <div className="text-xl font-bold text-foreground">تومان</div>
        </div>

        <div className="mt-2 text-sm font-medium text-muted-foreground">واریز تومان</div>

        {status === "error" && (
          <Alert variant="destructive" dir="rtl" className="mt-6 flex items-start gap-x-2">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <AlertDescription>
              درخواست شما توسط ادمین نارگلد رد شد. لطفا جهت اطلاعات بیشتر با پشتیبانی تماس بگیرید یا
              مجددا تلاش کنید.
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-6 flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">مقدار واریزی</div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-muted-foreground">
              {deposit.amount}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">تومان</div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">روش واریز</div>
          <div className="text-xs font-medium text-muted-foreground">
            {depositTypeLabel(deposit.deposit_type)}
          </div>
        </div>

        <div className="flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">حساب مبدا</div>
          <div className="text-xs font-medium text-muted-foreground" dir="ltr">
            {sourceAccount}
          </div>
        </div>

        <div className="flex w-full items-center justify-between py-2">
          <div className="text-xs font-bold text-muted-foreground">زمان ثبت</div>
          <div className="text-xs font-medium text-muted-foreground">
            {formatHistoryDate(deposit.created_at)}
          </div>
        </div>

        <div className="fixed right-0 bottom-0 w-full bg-background p-4 lg:static lg:mt-6 lg:p-0">
          <Link href="/wallet" className="w-full">
            <Button variant="outline" className="w-full">
              بازگشت به کیف پول
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DepositHistoryItemDetail;

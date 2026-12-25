"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, CircleAlert } from "lucide-react";

import {
  FiatWithdrawStatusType,
  useApiRouterTypeFIATGetFiatWithdrawDetailNormalized,
} from "@nargold/data";
import { Alert, AlertDescription, Button, Skeleton } from "@nargold/uikit";
import { decimalize, formatBankCardNumber, formatSheba } from "@nargold/utils";

import { ApiError } from "@/components/api-error";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";

import { formatHistoryDate } from "./history-utils";

interface Props {
  uuid: string;
}

function statusToStep(status: FiatWithdrawStatusType): number {
  switch (status) {
    case FiatWithdrawStatusType.SUCCESSFUL:
      return 4;
    case FiatWithdrawStatusType.SENT:
    case FiatWithdrawStatusType.ADMIN_APPROVED:
      return 3;
    case FiatWithdrawStatusType.PENDING:
    case FiatWithdrawStatusType.WAITING_FOR_ADMIN_APPROVAL:
      return 2;
    default:
      return 1;
  }
}

const WithdrawHistoryItemDetail = ({ uuid }: Props) => {
  const { userUuid } = useProfileUser();
  const detailQuery = useApiRouterTypeFIATGetFiatWithdrawDetailNormalized(userUuid, uuid, {
    query: { enabled: !!userUuid && !!uuid },
  });
  const withdraw = detailQuery.data?.data;

  if (detailQuery.isLoading) {
    return (
      <div className="w-full bg-background p-4 shadow-xl lg:rounded-3xl lg:p-6">
        <Skeleton className="mx-auto h-10 w-10 rounded-full" />
        <Skeleton className="mx-auto mt-3 h-7 w-32 rounded-full" />
        <Skeleton className="mt-6 h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (detailQuery.isError || !withdraw) {
    return (
      <div className="w-full bg-background p-4 shadow-xl lg:rounded-3xl lg:p-6">
        <ApiError retryFunction={() => detailQuery.refetch()} />
      </div>
    );
  }

  const statusType = withdraw.withdraw_status_type;
  const isFailed =
    statusType === FiatWithdrawStatusType.FAILED ||
    statusType === FiatWithdrawStatusType.REVERSED ||
    statusType === FiatWithdrawStatusType.ADMIN_REJECTED;
  const nonFailedStatus = statusType === FiatWithdrawStatusType.SUCCESSFUL ? "success" : "pending";
  const status = isFailed ? "error" : nonFailedStatus;
  const destinationAccount = withdraw.user_bank_account?.card_number
    ? formatBankCardNumber(withdraw.user_bank_account.card_number)
    : formatSheba(withdraw.user_bank_account?.sheba_number, "-");
  const finalAmount = decimalize(withdraw.amount).sub(decimalize(withdraw.service_fee)).toFixed(0);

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
        <div className="h-10 w-10 rounded-full bg-muted" />

        <div className="mt-2 flex items-center gap-x-1">
          <StatefulText className="text-xl font-bold text-foreground">
            {withdraw.amount}
          </StatefulText>
          <div className="text-xl font-bold text-foreground">تومان</div>
        </div>

        <div className="mt-2 text-sm font-medium text-muted-foreground">برداشت</div>

        {status === "error" && (
          <Alert variant="destructive" dir="rtl" className="mt-6">
            <CircleAlert className="h-4 w-4" />
            <AlertDescription>
              درخواست شما لغو شد. لطفا جهت اطلاعات بیشتر با پشتیبانی تماس بگیرید یا مجددا تلاش کنید.
            </AlertDescription>
          </Alert>
        )}

        {status !== "error" && (
          <div className="mt-6 w-full">
            <Progress activeStep={statusToStep(statusType)} />
          </div>
        )}

        <div className="mt-6 flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">حساب مقصد</div>
          <div className="text-xs font-medium text-muted-foreground" dir="ltr">
            {destinationAccount}
          </div>
        </div>

        <div className="flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">مقدار برداشت</div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-muted-foreground">
              {withdraw.amount}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">تومان</div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">کارمزد</div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-muted-foreground">
              {withdraw.service_fee}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">تومان</div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between border-b border-muted py-2">
          <div className="text-xs font-bold text-muted-foreground">مبلغ نهایی</div>
          <div className="flex items-center gap-x-1">
            <StatefulText className="text-xs font-medium text-muted-foreground">
              {finalAmount}
            </StatefulText>
            <div className="text-xs font-medium text-muted-foreground">تومان</div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between py-2">
          <div className="text-xs font-bold text-muted-foreground">زمان ثبت</div>
          <div className="text-xs font-medium text-muted-foreground">
            {formatHistoryDate(withdraw.created_at)}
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

export default WithdrawHistoryItemDetail;

const progressSteps = [
  { step: 1, title: "ثبت موفق" },
  { step: 2, title: "بررسی نارگلد..." },
  { step: 3, title: "صف انتقال بانکی" },
  { step: 4, title: "در حساب مقصد" },
];

const Progress = ({ activeStep }: { activeStep: number }) => {
  return (
    <div>
      {progressSteps.map((item) => (
        <div key={item.step}>
          <div className="flex items-center gap-x-2">
            <div
              className={`flex h-5 w-5 items-center justify-center rounded-full border ${stepCircleClass(item.step, activeStep)}`}
            >
              {activeStep === item.step && <div className="h-2 w-2 rounded-full bg-foreground" />}
              {item.step < activeStep && <Check className="h-4 w-4 text-background" />}
            </div>
            <div className={`text-sm font-medium ${stepTextClass(item.step, activeStep)}`}>
              {item.title}
            </div>
          </div>
          {item.step !== 4 && (
            <div className="flex h-5 w-5 items-center justify-center">
              <div className="h-5 w-px bg-border" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

function stepCircleClass(step: number, activeStep: number): string {
  if (step < activeStep) return "bg-success";
  return step === activeStep ? "border-foreground" : "border-muted-foreground";
}

function stepTextClass(step: number, activeStep: number): string {
  if (step < activeStep) return "text-success";
  return step === activeStep ? "text-foreground" : "text-muted-foreground";
}

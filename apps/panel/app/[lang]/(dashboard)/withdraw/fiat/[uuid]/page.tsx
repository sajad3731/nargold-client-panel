"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Check, Circle, CircleAlert } from "lucide-react";

import { useApiRouterTypeFIATGetFiatWithdrawDetailNormalized } from "@nargold/data";
import { Alert, AlertDescription, Button, Separator, Skeleton, TomanIcon } from "@nargold/uikit";
import { formatBankCardNumber, formatIrt, formatSheba, maxIrt, subIrt } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import { formatJalaliDateTimeDash } from "@/lib/datetime/jalali";

function formatTomanLabel(value: string): string {
  return `${formatIrt(value)} تومان`;
}

function formatJalaliDateTime(isoString: string): string {
  try {
    return formatJalaliDateTimeDash(isoString);
  } catch {
    return isoString;
  }
}

type StepStatus = "done" | "current" | "pending" | "error";

interface StatusStep {
  label: string;
  status: StepStatus;
}

function isFailedStatus(statusType: string): boolean {
  const status = statusType.toUpperCase();
  return status === "REVERSED" || status === "ADMIN_REJECTED" || status === "FAILED";
}

function getStatusSteps(statusType: string): StatusStep[] {
  const status = statusType.toUpperCase();
  const labels = ["ثبت موفق", "بررسی نارگلد", "صف انتقال بانکی", "در حساب مقصد"] as const;

  const isReviewing = status === "PENDING" || status === "WAITING_FOR_ADMIN_APPROVAL";
  const isInQueue = status === "ADMIN_APPROVED" || status === "SENT";
  const isSuccessful = status === "SUCCESSFUL";

  if (isFailedStatus(statusType)) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "error" },
      { label: labels[2], status: "pending" },
      { label: labels[3], status: "pending" },
    ];
  }

  if (isReviewing) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "current" },
      { label: labels[2], status: "pending" },
      { label: labels[3], status: "pending" },
    ];
  }

  if (isInQueue) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "done" },
      { label: labels[2], status: "current" },
      { label: labels[3], status: "pending" },
    ];
  }

  if (isSuccessful) {
    return [
      { label: labels[0], status: "done" },
      { label: labels[1], status: "done" },
      { label: labels[2], status: "done" },
      { label: labels[3], status: "done" },
    ];
  }

  return [
    { label: labels[0], status: "done" },
    { label: labels[1], status: "current" },
    { label: labels[2], status: "pending" },
    { label: labels[3], status: "pending" },
  ];
}

interface WithdrawDetailPageProps {
  params: Promise<{ uuid: string; lang: string }>;
}

export default function WithdrawDetailPage({ params }: WithdrawDetailPageProps) {
  const { uuid } = React.use(params);
  const router = useRouter();
  const { userUuid } = useProfileUser();

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeFIATGetFiatWithdrawDetailNormalized(userUuid, uuid);

  const withdraw = data?.data;

  const amountToman = withdraw?.amount ?? "0";
  const serviceFeeToman = withdraw?.service_fee ?? "0";
  const finalAmountToman = maxIrt("0", subIrt(amountToman, serviceFeeToman));

  const steps = withdraw ? getStatusSteps(withdraw.withdraw_status_type) : [];
  const isFailed = withdraw ? isFailedStatus(withdraw.withdraw_status_type) : false;

  const detailRows = withdraw
    ? [
        {
          label: "حساب مقصد",
          value: destinationAccountLabel(
            withdraw.user_bank_account.card_number,
            withdraw.user_bank_account.sheba_number,
          ),
          mono: true,
        },
        {
          label: "مقدار برداشت",
          value: formatTomanLabel(amountToman),
          mono: false,
        },
        {
          label: "کارمزد",
          value: Number(serviceFeeToman) > 0 ? formatTomanLabel(serviceFeeToman) : "—",
          mono: false,
        },
        {
          label: "مبلغ نهایی",
          value: formatTomanLabel(finalAmountToman),
          mono: false,
        },
        {
          label: "زمان ثبت",
          value: formatJalaliDateTime(withdraw.created_at),
          mono: false,
        },
      ]
    : [];

  return (
    <div className="mx-auto w-full md:max-w-[1040px] md:px-4 md:pt-8">
      <div className="mx-auto w-full md:max-w-[412px]">
        <div className="overflow-hidden rounded-3xl border-border/70 bg-background md:shadow-card-md">
          <div className="flex min-h-dvh flex-col gap-6 p-6 md:min-h-auto" dir="rtl">
            {isLoading && (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 5 }, (_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-xl" />
                ))}
              </div>
            )}
            {!isLoading && isError && (
              <Alert variant="destructive" dir="rtl">
                <AlertDescription className="flex items-center justify-between gap-3">
                  <span>دریافت اطلاعات با خطا مواجه شد.</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void refetch()}
                    disabled={isFetching}
                  >
                    تلاش مجدد
                  </Button>
                </AlertDescription>
              </Alert>
            )}
            {!isLoading && !isError && withdraw && (
              <>
                <div className="flex flex-col items-center gap-2 py-2">
                  <div className="flex size-14 items-center justify-center rounded-full bg-brand">
                    <TomanIcon className="size-8 text-background" />
                  </div>

                  <div className="flex flex-col items-center gap-1 text-center">
                    <p className="text-xl font-bold tracking-tight text-foreground">
                      {formatTomanLabel(finalAmountToman)}
                    </p>
                    <p className="text-xs text-muted-foreground">برداشت</p>
                  </div>
                </div>

                {isFailed && (
                  <Alert variant="destructive" dir="rtl">
                    <CircleAlert className="h-4 w-4" />
                    <AlertDescription>
                      درخواست شما توسط ادمین نارگلد لغو شد. لطفا جهت اطلاعات بیشتر با پشتیبانی تماس
                      بگیرید یا مجددا تلاش کنید.
                    </AlertDescription>
                  </Alert>
                )}

                {steps.length > 0 && (
                  <div className="flex flex-col items-end gap-0" dir="rtl">
                    {steps.map((step, idx) => (
                      <div key={step.label} className="flex w-full flex-col items-start">
                        <div className="flex w-full items-center justify-start gap-2">
                          <div
                            className={`flex size-5 shrink-0 items-center justify-center rounded-full ${stepDotClass(step.status)}`}
                          >
                            {step.status === "done" && <Check className="size-3" strokeWidth={3} />}
                            {step.status === "current" && (
                              <Circle className="size-2 fill-foreground text-foreground" />
                            )}
                            {step.status === "error" && (
                              <CircleAlert className="size-5 text-destructive" strokeWidth={2} />
                            )}
                          </div>
                          <span className={stepLabelClass(step.status)}>
                            {step.label}
                            {step.status === "current" ? "..." : ""}
                          </span>
                        </div>
                        {idx < steps.length - 1 && <div className="mr-[10px] h-4 w-px bg-border" />}
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  {detailRows.map((row, idx) => (
                    <React.Fragment key={row.label}>
                      <div className="flex items-center justify-between py-3">
                        <span className="text-xs font-medium text-foreground">{row.label}</span>
                        <span
                          dir={row.mono ? "ltr" : "rtl"}
                          className={`text-xs text-muted-foreground ${row.mono ? "font-mono" : ""}`}
                        >
                          {row.value}
                        </span>
                      </div>
                      {idx < detailRows.length - 1 && <Separator />}
                    </React.Fragment>
                  ))}
                </div>

                <Button size="lg" className="mt-auto w-full" onClick={() => router.push("/wallet")}>
                  بازگشت به کیف پول
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function destinationAccountLabel(
  cardNumber: string | null | undefined,
  shebaNumber: string | null | undefined,
): string {
  if (cardNumber) return formatBankCardNumber(cardNumber);
  return shebaNumber ? formatSheba(shebaNumber) : "—";
}

function stepDotClass(status: StepStatus): string {
  switch (status) {
    case "error":
      return "border-0 text-destructive";
    case "done":
      return "border-2 border-green-500 bg-green-500 text-white dark:border-green-400 dark:bg-green-400";
    case "current":
      return "border-2 border-foreground bg-background";
    default:
      return "border-2 border-muted-foreground/30 bg-background";
  }
}

function stepLabelClass(status: StepStatus): string {
  switch (status) {
    case "done":
      return "text-xs font-medium text-green-600 dark:text-green-400";
    case "current":
      return "text-xs font-medium text-foreground";
    case "error":
      return "text-xs font-medium text-destructive";
    default:
      return "text-xs text-muted-foreground";
  }
}

"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, History, Wallet, XCircle, type LucideIcon } from "lucide-react";

import { useApiRouterTypeFIATGetFiatDepositDetailNormalized } from "@nargold/data";
import { Alert, AlertDescription, Button, cn } from "@nargold/uikit";
import { addIrt, formatBankCardNumber, formatIrt } from "@nargold/utils";

import { getBankFaLabel } from "@/app/[lang]/(dashboard)/withdraw/fiat/_data/submit-withdrawal";
import { useProfileUser } from "@/components/profile";
import { formatJalaliDateTimeDash } from "@/lib/datetime/jalali";

import { DepositDetailSkeleton } from "./_components/deposit-detail-skeleton";
import { SuccessCardDecoration } from "./_components/success-card-decoration";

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

function formatSheba(sheba: string | null | undefined): string {
  if (!sheba) return "—";
  const raw = String(sheba);
  return raw.startsWith("IR") ? raw : `IR${raw}`;
}

type StatusVariant = "success" | "pending" | "failed";

interface StatusMeta {
  variant: StatusVariant;
  title: string;
  description: string | null;
  showSupportNote: boolean;
}

// Status buckets mirror the strings the FIAT backend currently returns; the
// switch is intentionally loose so unknown values fall through to "pending".
function getStatusMeta(statusType: string): StatusMeta {
  switch (statusType.toUpperCase()) {
    case "SUCCESSFUL":
    case "ADMIN_APPROVED":
      return {
        variant: "success",
        title: "ثبت موفق",
        description: null,
        showSupportNote: false,
      };
    case "FAILED":
    case "CANCELLED":
    case "ADMIN_REJECTED":
      return {
        variant: "failed",
        title: "واریز ناموفق",
        description:
          "متأسفانه واریز شما ثبت نشد. در صورت کسر مبلغ، طی ۷۲ ساعت آینده به حسابتان بازگردانده می‌شود.",
        showSupportNote: false,
      };
    case "WAITING_FOR_ADMIN_APPROVAL":
    case "PENDING":
    case "PROCESSING":
    case "IN_BANK_QUEUE":
    case "BANK_QUEUE":
    default:
      return {
        variant: "pending",
        title: "ثبت موفق",
        description:
          "مبلغ واریزی شما تا حداکثر ۳۰ دقیقه پس از اولین سیکل پایا به حساب اضافه می‌شود.",
        showSupportNote: true,
      };
  }
}

const VARIANT_STYLES: Record<StatusVariant, { wrapper: string; icon: LucideIcon }> = {
  success: {
    wrapper: "text-green-500",
    icon: BadgeCheck,
  },
  pending: {
    wrapper: "text-brand",
    icon: BadgeCheck,
  },
  failed: {
    wrapper: "text-destructive",
    icon: XCircle,
  },
};

interface DepositDetailPageProps {
  params: Promise<{ uuid: string; lang: string }>;
}

export default function DepositDetailPage({ params }: DepositDetailPageProps) {
  const { uuid } = React.use(params);
  const router = useRouter();
  const { userUuid } = useProfileUser();

  const { data, isLoading, isError, refetch, isFetching } =
    useApiRouterTypeFIATGetFiatDepositDetailNormalized(userUuid, uuid);

  const deposit = data?.data;

  const amountToman = deposit?.amount ?? "0";
  const feeToman = deposit
    ? addIrt(deposit.service_fee ?? "0", deposit.payment_service_fee ?? "0")
    : "0";

  const statusMeta = getStatusMeta(deposit?.deposit_status_type ?? "");
  const variantStyle = VARIANT_STYLES[statusMeta.variant];
  const StatusIcon = variantStyle.icon;

  const userBankAccountName = getBankFaLabel(deposit?.user_bank_account?.bank_type);
  const userBankAccount = deposit?.user_bank_account?.card_number
    ? formatBankCardNumber(deposit?.user_bank_account.card_number)
    : formatSheba(deposit?.user_bank_account?.sheba_number);

  const detailRows: { label: string; value: string; mono?: boolean }[] = deposit
    ? [
        { label: userBankAccountName, value: userBankAccount, mono: true },
        { label: "مبلغ واریزی", value: formatTomanLabel(amountToman) },
        { label: "کارمزد", value: formatTomanLabel(feeToman) },
        ...(deposit.bank_transaction_id
          ? [
              {
                label: "شماره پیگیری",
                value: String(deposit.bank_transaction_id),
              },
            ]
          : []),
        { label: "زمان ثبت", value: formatJalaliDateTime(deposit.created_at) },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-[1040px] md:pt-8">
      <div className="mx-auto w-full md:max-w-[404px]">
        <div
          className="relative isolate flex min-h-svh flex-col gap-4 overflow-hidden bg-background p-6 md:min-h-auto md:rounded-3xl md:shadow-card-md"
          dir="rtl"
        >
          {/* Decorative gold glow + sparkles, matches Figma node 4035:5503 */}
          {!isLoading && !isError && deposit && <SuccessCardDecoration />}

          {isLoading && <DepositDetailSkeleton />}
          {!isLoading && isError && (
            <Alert variant="destructive" className="relative z-10">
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
          {!isLoading && !isError && deposit && (
            <>
              {/* Status block */}
              <div className="relative z-10 mt-10 flex flex-col items-center gap-4 py-4 md:mt-0">
                <div
                  className={cn(
                    "flex size-16 items-center justify-center rounded-full",
                    variantStyle.wrapper,
                  )}
                >
                  <StatusIcon className="size-16" strokeWidth={1} />
                </div>

                <div className="flex flex-col items-center gap-1 text-center">
                  <h1 className="text-xl leading-7 font-bold tracking-[-0.6px] text-foreground">
                    {statusMeta.title}
                  </h1>
                  {statusMeta.description && (
                    <p className="max-w-[260px] text-center text-xs leading-4 font-medium text-foreground">
                      {statusMeta.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Detail block */}
              <div className="relative z-10 flex w-full flex-col gap-4 rounded-xl bg-primary-foreground p-4">
                {detailRows.map((row, idx) => (
                  <React.Fragment key={row.label}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs leading-4 font-medium text-muted-foreground">
                        {row.label}
                      </span>
                      <span
                        className={cn(
                          "text-xs leading-4 font-medium text-muted-foreground",
                          row.mono && "font-mono",
                        )}
                        dir={row.mono ? "ltr" : "rtl"}
                      >
                        {row.value}
                      </span>
                    </div>
                    {idx < detailRows.length - 1 && <div className="h-px w-full bg-border" />}
                  </React.Fragment>
                ))}
              </div>

              {statusMeta.showSupportNote && (
                <p className="relative z-10 text-center text-[10px] leading-4 text-muted-foreground">
                  در غیر این صورت با پشتیبانی تماس بگیرید.
                </p>
              )}

              {/* Action buttons */}
              <div className="relative z-10 mt-auto flex flex-col gap-2.5 md:mt-4">
                <Button
                  size="lg"
                  className="h-14 w-full gap-1"
                  onClick={() => router.push("/wallet")}
                >
                  <Wallet className="size-4" strokeWidth={1.75} />
                  بازگشت به کیف پول
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  className="h-14 w-full gap-1"
                  onClick={() => router.push("/history")}
                >
                  <History className="size-4" strokeWidth={1.75} />
                  تاریخچه واریز
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

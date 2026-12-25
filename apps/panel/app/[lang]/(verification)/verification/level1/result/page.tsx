"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, ChevronLeft, CircleUser, CircleX, Clock, type LucideIcon } from "lucide-react";

import faPanel from "@nargold/i18n/locales/fa/panel.json";
import { Button, Spinner } from "@nargold/uikit";

import { useFiatDepositMethodModal } from "@/components/fiat-deposit-method";
import { useKycLevelOneStatus } from "@/lib/kyc";

const RESULT_STATUSES = ["success", "pending", "failed"] as const;
type ResultStatus = (typeof RESULT_STATUSES)[number];

const RESULT_VISUALS: Record<
  ResultStatus,
  { title: string; icon: LucideIcon; iconClass: string; glowColor: string }
> = {
  success: {
    title: "احراز هویت موفق",
    icon: BadgeCheck,
    iconClass: "text-green-500",
    glowColor: "#22c55e",
  },
  pending: {
    title: faPanel.verification.level1.pending.resultTitle,
    icon: Clock,
    iconClass: "text-brand",
    glowColor: "#FCD434",
  },
  failed: {
    title: "احراز هویت ناموفق",
    icon: CircleX,
    iconClass: "text-destructive",
    glowColor: "#ef4444",
  },
};

export default function VerificationLevel1ResultPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const urlStatus: ResultStatus | null =
    statusParam && RESULT_STATUSES.includes(statusParam as ResultStatus)
      ? (statusParam as ResultStatus)
      : null;

  // Same query the poller refreshes every 15 s while the review is open, so a
  // level flip turns this page green without a reload.
  const {
    apiUser,
    isLoading: isUserLoading,
    isApproved,
    phoneNumber,
    nationalCode,
    birthday,
  } = useKycLevelOneStatus();
  const status: ResultStatus | null = urlStatus === "pending" && isApproved ? "success" : urlStatus;

  const displayName = [apiUser?.first_name, apiUser?.last_name].filter(Boolean).join(" ");

  const handleGoHome = () => {
    router.push("/");
  };

  const { open: openFiatDepositMethodModal } = useFiatDepositMethodModal();

  const handleGoDeposit = () => {
    openFiatDepositMethodModal();
  };

  const handleGoStartLevel2 = () => {
    router.push("/verification/level2/onboarding");
  };

  // Only render page when status is filled (success | pending | failed)
  if (!status) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4" dir="rtl">
        <Spinner className="h-8 w-8 text-primary" />
        <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
      </div>
    );
  }

  const { title, icon: StatusIcon, iconClass, glowColor } = RESULT_VISUALS[status];

  return (
    <div className="relative flex h-full flex-col justify-between" dir="rtl">
      <div
        style={{
          position: "absolute",
          top: "-408px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "496px",
          height: "496px",
          backgroundColor: glowColor,
          borderRadius: "50%",
          filter: "blur(70px)",
          zIndex: 0,
        }}
        aria-hidden="true"
      />
      <div className="flex w-full flex-1 flex-col items-center">
        <StatusIcon className={`mt-16 h-16 w-16 ${iconClass}`} strokeWidth={0.5} />
        <h1 className="mt-4 text-xl font-bold text-foreground">{title}</h1>
        {isUserLoading ? (
          <div className="flex w-full items-center justify-center gap-2 py-8">
            <Spinner className="h-6 w-6 text-primary" />
            <span className="text-sm text-muted-foreground">در حال بارگذاری...</span>
          </div>
        ) : (
          <div className="mt-4 w-full rounded-lg bg-muted p-4">
            {displayName && (
              <div className="mb-4 flex items-center gap-2">
                <CircleUser className="h-6 w-6 shrink-0 text-muted-foreground" strokeWidth={1} />
                <p className="text-sm font-bold wrap-break-word text-foreground">{displayName}</p>
              </div>
            )}
            <div className="flex gap-2 text-right">
              <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg bg-transparent-bw-80 p-2">
                <p className="text-sm text-foreground">تاریخ تولد</p>
                <p className="text-sm text-muted-foreground">{birthday}</p>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg bg-transparent-bw-80 p-2">
                <p className="text-sm text-foreground">کد ملی</p>
                <p className="text-sm text-muted-foreground">{nationalCode}</p>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1 rounded-lg bg-transparent-bw-80 p-2">
                <p className="text-sm text-foreground">شماره موبایل</p>
                <p className="text-sm text-muted-foreground">{phoneNumber}</p>
              </div>
            </div>
          </div>
        )}
        <p className="mt-4 max-w-[216px] text-center text-xs text-foreground">
          {status === "success"
            ? "به جمع کاربران نارگلد خوش آمدید!"
            : "نتیجه احراز هویت در سریع ترین زمان ممکن از طریق پیامک به شما اطلاع داده می‌شود."}
        </p>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        {status === "success" ? (
          <>
            <Button size="lg" className="h-12 w-full" onClick={handleGoDeposit}>
              شروع واریز
              <ChevronLeft className="h-4 w-4 stroke-1" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 w-full"
              onClick={handleGoStartLevel2}
            >
              احراز هویت سطح ۲
            </Button>
          </>
        ) : (
          <Button size="lg" className="h-12 w-full" onClick={handleGoHome}>
            شروع کار با پنل
            <ChevronLeft className="h-4 w-4 stroke-1" />
          </Button>
        )}
      </div>
    </div>
  );
}

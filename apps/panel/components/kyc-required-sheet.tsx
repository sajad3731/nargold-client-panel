"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Clock, ShieldAlert } from "lucide-react";

import faPanel from "@nargold/i18n/locales/fa/panel.json";
import { Button } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useKycLevelOneStatus } from "@/lib/kyc";

const VERIFICATION_ONBOARDING_PATH = "/verification/level1/info";

interface KycRequiredSheetProps {
  open: boolean;
}

export function KycRequiredSheet({ open }: KycRequiredSheetProps) {
  const router = useRouter();
  // Callers only know "not level 1 yet"; whether that is "never started" or
  // "under review" is decided here, from the single KYC status source.
  const { status, resultHref } = useKycLevelOneStatus();
  const isPending = status === "pending";
  const pendingCopy = faPanel.verification.level1.pending;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={() => {}}
      dismissible={false}
      title=""
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col items-center gap-6 py-4 pb-2" dir="rtl">
        {isPending ? (
          <Clock className="size-10 text-amber-600" strokeWidth={1} />
        ) : (
          <ShieldAlert className="size-10 text-muted-foreground" strokeWidth={1} />
        )}

        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-xl font-bold tracking-tight text-foreground">
            {isPending ? pendingCopy.sheetTitle : "نیاز به احراز هویت"}
          </p>
          <p className="max-w-[265px] text-center text-xs leading-5 font-medium text-muted-foreground">
            {isPending
              ? pendingCopy.sheetDescription
              : "شما برای دسترسی به این بخش نیاز به احراز هویت دارید."}
          </p>
        </div>

        <Button
          size="lg"
          className="h-14 w-full gap-1"
          onClick={() => router.push(isPending ? resultHref : VERIFICATION_ONBOARDING_PATH)}
        >
          {isPending ? pendingCopy.viewStatus : "شروع احراز هویت"}
          <ChevronLeft className="size-4 stroke-1 text-primary-foreground" />
        </Button>
      </div>
    </DrawerOrModal>
  );
}

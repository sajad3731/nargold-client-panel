"use client";

/**
 * Verification leave guard
 * Intercepts browser Back and in-flow cancel actions during KYC, prompting
 * “انصراف از احراز هویت” before exiting to `/`. Disabled on result pages.
 */
import React, { createContext, useContext, useMemo } from "react";
import { usePathname } from "next/navigation";

import { Button } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useLeaveConfirmation } from "@/hooks/use-leave-confirmation";

interface VerificationLeaveContextValue {
  requestLeave: () => void;
}

const VerificationLeaveContext = createContext<VerificationLeaveContextValue | null>(null);

export function useVerificationLeave(): VerificationLeaveContextValue {
  const ctx = useContext(VerificationLeaveContext);
  if (!ctx) {
    throw new Error("useVerificationLeave must be used within VerificationLeaveGuard");
  }
  return ctx;
}

/** Safe variant for optional consumers (e.g. shared chrome). */
export function useVerificationLeaveOptional(): VerificationLeaveContextValue | null {
  return useContext(VerificationLeaveContext);
}

function isResultPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname.includes("/verification/level1/result") ||
    pathname.includes("/verification/level2/result")
  );
}

interface VerificationLeaveGuardProps {
  children: React.ReactNode;
}

export function VerificationLeaveGuard({ children }: VerificationLeaveGuardProps) {
  const pathname = usePathname();
  const enabled = !isResultPath(pathname);

  const { isConfirmOpen, requestLeave, confirmLeave, cancelLeave } = useLeaveConfirmation({
    exitHref: "/",
    enabled,
  });

  const value = useMemo(() => ({ requestLeave }), [requestLeave]);

  return (
    <VerificationLeaveContext.Provider value={value}>
      {children}
      <DrawerOrModal
        open={isConfirmOpen}
        onOpenChange={(open) => {
          if (!open) cancelLeave();
        }}
        title="انصراف از احراز هویت"
        dialogContentClassName="max-w-sm"
      >
        <div className="flex flex-col gap-4" dir="rtl">
          <p className="text-sm text-muted-foreground">
            در صورت انصراف، اطلاعات وارد‌شده در این مرحله ذخیره نمی‌شود. آیا می‌خواهید خارج شوید؟
          </p>
          <div className="flex flex-col gap-2">
            <Button size="lg" className="h-12 w-full" onClick={confirmLeave}>
              انصراف و خروج
            </Button>
            <Button size="lg" variant="outline" className="h-12 w-full" onClick={cancelLeave}>
              ادامه احراز هویت
            </Button>
          </div>
        </div>
      </DrawerOrModal>
    </VerificationLeaveContext.Provider>
  );
}

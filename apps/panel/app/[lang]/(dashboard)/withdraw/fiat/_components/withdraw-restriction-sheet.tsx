"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";

import { Button } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";

const REASON_LABELS: Record<string, string> = {
  FORGET_PASSWORD: "بازیابی رمز عبور",
  CHANGE_PASSWORD: "تغییر رمز عبور",
  CHANGE_PHONE_NUMBER: "تغییر شماره همراه",
  DISABLE_TWO_FACTOR: "غیرفعال‌سازی احراز هویت دو مرحله‌ای",
};

interface WithdrawRestrictionSheetProps {
  open: boolean;
  /** ISO timestamp the restriction lifts at. */
  expiresAt: string | null;
  reasonType: string | null;
  /** Fired once when the countdown reaches zero, so the caller can re-check. */
  onExpire?: () => void;
}

function formatCountdown(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

function secondsUntil(expiresAt: string | null): number {
  if (!expiresAt) return 0;
  const target = new Date(expiresAt).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.max(0, Math.ceil((target - Date.now()) / 1000));
}

export function WithdrawRestrictionSheet({
  open,
  expiresAt,
  reasonType,
  onExpire,
}: WithdrawRestrictionSheetProps) {
  const router = useRouter();
  // Derived from `expires_at` rather than a decrementing copy of
  // `remaining_seconds`: the server can report 0 seconds while the restriction
  // is still active, and a local counter drifts whenever the tab is throttled.
  const [remaining, setRemaining] = useState(() => secondsUntil(expiresAt));

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-seed the countdown when the server sends a new expiry
    setRemaining(secondsUntil(expiresAt));
  }, [expiresAt]);

  useEffect(() => {
    if (!open || !expiresAt) return;

    const tick = () => setRemaining(secondsUntil(expiresAt));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [open, expiresAt]);

  const hasExpired = Boolean(expiresAt) && remaining === 0;

  useEffect(() => {
    if (!open || !hasExpired) return;
    // Re-check server-side; the lock should lift without a manual reload.
    onExpire?.();
  }, [open, hasExpired, onExpire]);

  const reasonLabel = reasonType ? (REASON_LABELS[reasonType] ?? reasonType) : "";
  const description = useMemo(
    () =>
      reasonLabel
        ? `کاربر گرامی به دلیل حفظ امنیت دارایی شما، تا پایان مدت مقرر به دلیل ${reasonLabel} امکان برداشت تومانی را نخواهید داشت.`
        : "کاربر گرامی به دلیل حفظ امنیت دارایی شما، امکان برداشت تومانی را ندارید.",
    [reasonLabel],
  );

  const goToDashboard = useCallback(() => {
    router.push("/");
  }, [router]);

  return (
    <DrawerOrModal
      open={open}
      // The restriction is the whole point of this surface — dismissing it
      // would leave the form live behind a gate the user just closed.
      onOpenChange={() => {}}
      dismissible={false}
      showCloseButton={false}
      title=""
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col items-center gap-6 py-4 pb-2" dir="rtl">
        <div className="flex flex-col items-center gap-2">
          <LockKeyhole className="size-10 text-muted-foreground" strokeWidth={1.5} />
          {remaining > 0 && (
            <p className="text-xl font-bold tracking-tight text-muted-foreground" dir="ltr">
              {formatCountdown(remaining)}
            </p>
          )}
        </div>

        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-xl font-bold tracking-tight text-foreground">محدودیت برداشت</p>
          <p className="max-w-[265px] text-center text-xs leading-5 font-medium text-muted-foreground">
            {description}
          </p>
        </div>

        <Button variant="outline" size="lg" className="w-full" onClick={goToDashboard}>
          بازگشت به داشبورد
        </Button>
      </div>
    </DrawerOrModal>
  );
}

"use client";

import React, { useState } from "react";
import { ChevronRight } from "lucide-react";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useBackStack } from "@/lib/back-stack";

const GUIDE_ITEMS: ReadonlyArray<string> = [
  "کد هدیه را در کادر «کد هدیه» وارد کنید و دکمه دریافت هدیه را بزنید.",
  "پس از ثبت کد، جایزه به‌صورت خودکار به کیف پول شما واریز می‌شود.",
  "هر کد برای هر حساب کاربری تنها یک‌بار قابل استفاده است.",
  "برای دریافت هدیه باید احراز هویت خود را تکمیل کرده باشید.",
];

/**
 * The gift screen's own top bar. `ProfileBackButton` steps aside on this route
 * (see app/[lang]/profile/_components/profile-back-button.tsx) so Back and the
 * guide trigger can share one row, as the design has them.
 */
export function GiftTopBar() {
  const { goBack } = useBackStack();
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  return (
    <>
      <div className="flex w-full items-center justify-between sm:h-4" dir="rtl">
        <button
          type="button"
          onClick={() => void goBack()}
          className="flex items-center gap-1 text-xs leading-4 font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronRight className="size-4" />
          بازگشت
        </button>

        {/* Mobile keeps the guide as a bare icon, per the mobile design. */}
        {/* <button
          type="button"
          aria-label="راهنمای کد هدیه"
          onClick={() => setIsGuideOpen(true)}
          className="flex items-center gap-1 text-xs font-medium leading-4 text-muted-foreground transition-colors hover:text-foreground"
        >
          <CircleHelp className="size-6 sm:size-4" />
          <span className="hidden sm:inline">راهنمای کد هدیه</span>
        </button> */}
      </div>

      <DrawerOrModal
        open={isGuideOpen}
        onOpenChange={setIsGuideOpen}
        title="راهنمای کد هدیه"
        dialogContentClassName="max-w-sm"
      >
        <ul className="flex list-disc flex-col gap-3 ps-5 text-right" dir="rtl">
          {GUIDE_ITEMS.map((item) => (
            <li key={item} className="text-xs leading-5 font-medium text-muted-foreground">
              {item}
            </li>
          ))}
        </ul>
      </DrawerOrModal>
    </>
  );
}

"use client";

import React, { useState } from "react";
import { CreditCard, Plus } from "lucide-react";

import { Button } from "@nargold/uikit";

import { useProfileUser } from "@/components/profile";
import { AddBankAccountModal } from "@/components/profile/modals/add-bank-account-modal";

export function EmptyState() {
  const { userUuid } = useProfileUser();
  const [addOpen, setAddOpen] = useState(false);

  return (
    <>
      <div
        className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center"
        dir="rtl"
      >
        <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <CreditCard className="size-7 text-muted-foreground" />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold text-foreground">هنوز حساب بانکی ثبت نشده است.</p>
          <p className="max-w-[168px] text-center text-xs text-muted-foreground">
            برای شروع واریز و برداشت ابتدا باید حساب بانکی را ثبت کنید.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="gap-1.5"
          onClick={() => setAddOpen(true)}
          disabled={!userUuid}
        >
          <Plus className="size-4" />
          افزودن حساب جدید
        </Button>
      </div>

      {addOpen ? (
        <AddBankAccountModal open={addOpen} onOpenChange={setAddOpen} userUuid={userUuid} />
      ) : null}
    </>
  );
}

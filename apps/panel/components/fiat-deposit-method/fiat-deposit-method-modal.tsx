"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { BookCheck, ChevronLeft, Clock3, X } from "lucide-react";

import { Button, cn } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureBadge } from "@/components/features";
import { useFeature, type FeatureKey, type FeatureState } from "@/lib/features";

import { FIAT_DEPOSIT_METHODS } from "./constants";

interface FiatDepositMethodModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FiatDepositMethodModal({ open, onOpenChange }: FiatDepositMethodModalProps) {
  const router = useRouter();

  // DEPOSIT_FIAT_CARD / DEPOSIT_FIAT_ACCOUNT gate the two methods: HIDDEN omits
  // the option, DISABLED renders it inert with the API badge. Never re-derive
  // the parent DEPOSIT_FIAT state from these.
  const cardFeature = useFeature("DEPOSIT_FIAT_CARD");
  const accountFeature = useFeature("DEPOSIT_FIAT_ACCOUNT");
  const largeAmountFeature = useFeature("DEPOSIT_FIAT_LARGE_AMOUNTS");
  const featureByKey: Partial<Record<FeatureKey, FeatureState>> = {
    DEPOSIT_FIAT_CARD: cardFeature.state,
    DEPOSIT_FIAT_ACCOUNT: accountFeature.state,
    DEPOSIT_FIAT_LARGE_AMOUNTS: largeAmountFeature.state,
  };

  function handleSelect(href: string) {
    onOpenChange(false);
    router.push(href);
  }

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={
        <div className="flex w-full items-center justify-between">
          <div className="text-xl font-bold text-foreground">واریز تومان</div>
          <Button
            variant="ghost"
            className="h-6! w-6! p-0!"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            <X className="h-6! w-6! text-foreground" />
          </Button>
        </div>
      }
      showCloseButton={false}
      dialogContentClassName="max-w-[382px]"
    >
      <div className="flex flex-col gap-3 pb-1" dir="rtl">
        <p className="text-xs leading-5 text-muted-foreground">
          روش واریز مورد نظر خود را انتخاب کنید.
        </p>

        <div className="flex flex-col gap-2">
          {FIAT_DEPOSIT_METHODS.map((method) => {
            const Icon = method.icon;
            const state = featureByKey[method.feature];
            if (state?.displayType === "HIDDEN") {
              return null;
            }
            const disabled = state?.displayType === "DISABLED";
            const badge = state?.badge;
            return (
              <button
                key={method.key}
                type="button"
                disabled={disabled}
                onClick={disabled ? undefined : () => handleSelect(method.href)}
                className={cn(
                  "flex flex-col items-start justify-between gap-2 rounded-xl bg-primary-foreground p-4 transition-colors",
                  disabled
                    ? "cursor-not-allowed opacity-60"
                    : "hover:border-brand hover:bg-brand/10",
                )}
              >
                <div className="flex w-full items-center gap-2">
                  <Icon className="size-6 stroke-[1.5] text-brand" />
                  <span className="text-sm font-bold text-foreground">{method.label}</span>
                  {badge ? <FeatureBadge badge={badge} /> : null}
                  <ChevronLeft className="mr-auto size-4 text-muted-foreground" />
                </div>
                <div className="flex items-center gap-2">
                  <Clock3 className="size-4 text-muted-foreground" />
                  <span className="text-[10px] leading-4 text-muted-foreground">
                    {method.description}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <BookCheck className="size-4 text-muted-foreground" />
                  <span className="text-[10px] leading-4 text-muted-foreground">
                    {method.maxAmount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </DrawerOrModal>
  );
}

"use client";

import React from "react";
import { Info } from "lucide-react";

import { Separator } from "@nargold/uikit";
import { formatIrt, isZeroIrt, maxIrt, subIrt, type Irt } from "@nargold/utils";

import { calcServiceFee, type WithdrawFeeConfig } from "../_data/types";

function formatTomanLabel(value: Irt | string): string {
  return `${formatIrt(value)} تومان`;
}

interface SummarySectionProps {
  amountToman: Irt | null;
  dailyLimitToman: Irt | null;
  feeConfig: WithdrawFeeConfig;
}

export function SummarySection({ amountToman, dailyLimitToman, feeConfig }: SummarySectionProps) {
  const hasAmount = amountToman !== null && !isZeroIrt(amountToman);
  const fee = hasAmount ? calcServiceFee(amountToman, feeConfig) : ("0" as Irt);
  // Floor at zero: an amount below the minimum fee would otherwise render negative.
  const finalAmount = hasAmount ? maxIrt("0", subIrt(amountToman, fee)) : ("0" as Irt);

  return (
    <div className="flex flex-col gap-2 rounded-xl" dir="rtl">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-muted-foreground">کارمزد</span>
        <span className="text-muted-foreground">{formatTomanLabel(fee)}</span>
      </div>

      <Separator />

      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-foreground">مبلغ نهایی</span>
        <span className="font-bold text-foreground">{formatTomanLabel(finalAmount)}</span>
      </div>

      <Separator />

      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 text-muted-foreground">
          {/* TODO: open modal */}
          <span className="font-medium">سقف مجاز امروز</span>
          <Info className="size-4" />
        </div>
        <span className="text-muted-foreground">
          {dailyLimitToman === null ? "نامحدود" : formatTomanLabel(dailyLimitToman)}
        </span>
      </div>
    </div>
  );
}

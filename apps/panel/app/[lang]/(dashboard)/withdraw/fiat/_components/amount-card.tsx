"use client";

import React, { useCallback } from "react";

import { Slider } from "@nargold/uikit";
import {
  compareIrt,
  formatIrt,
  isAmountOverDailyRemaining,
  isZeroIrt,
  parseIrt,
  percentOfIrt,
  ratioToPercent,
  type Irt,
} from "@nargold/utils";

const PERCENTAGE_MARKS = [0, 25, 50, 75, 100];

interface AmountCardProps {
  amountToman: Irt | null;
  onAmountChange: (amount: Irt | null) => void;
  balanceToman: Irt;
  dailyLimitToman: Irt | null;
  minWithdrawToman: Irt;
}

export function AmountCard({
  amountToman,
  onAmountChange,
  balanceToman,
  dailyLimitToman,
  minWithdrawToman,
}: AmountCardProps) {
  const sliderPercent =
    amountToman !== null && !isZeroIrt(balanceToman)
      ? Math.round(ratioToPercent(amountToman, balanceToman))
      : 0;

  const exceedsBalance = amountToman !== null && compareIrt(amountToman, balanceToman) > 0;
  const exceedsDailyLimit =
    amountToman !== null &&
    !exceedsBalance &&
    isAmountOverDailyRemaining(amountToman, dailyLimitToman);
  const belowMinimum =
    amountToman !== null &&
    !isZeroIrt(amountToman) &&
    !isZeroIrt(minWithdrawToman) &&
    compareIrt(amountToman, minWithdrawToman) < 0;

  let errorMessage: string | null = null;
  if (exceedsBalance) {
    errorMessage = "موجودی شما کافی نیست.";
  } else if (exceedsDailyLimit) {
    errorMessage = "مبلغ وارد شده بیشتر از باقیمانده سقف حساب انتخاب شده است.";
  } else if (belowMinimum) {
    errorMessage = "مبلغ وارد شده کمتر از حداقل برداشت است.";
  }

  const inputValueColor =
    exceedsBalance || exceedsDailyLimit || belowMinimum ? "text-destructive" : "text-foreground";

  const placeholder = !isZeroIrt(minWithdrawToman) ? `حداقل ${formatIrt(minWithdrawToman)}` : "۰";

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      if (raw === "") {
        onAmountChange(null);
        return;
      }
      const parsed = parseIrt(raw);
      onAmountChange(isZeroIrt(parsed) ? null : parsed);
    },
    [onAmountChange],
  );

  const handleSliderChange = useCallback(
    (values: number[]) => {
      const pct = values[0] ?? 0;
      const amount = percentOfIrt(balanceToman, pct).split(".")[0] as Irt;
      onAmountChange(isZeroIrt(amount) ? null : amount);
    },
    [balanceToman, onAmountChange],
  );

  const handlePercentageClick = useCallback(
    (pct: number) => {
      const amount = percentOfIrt(balanceToman, pct).split(".")[0] as Irt;
      onAmountChange(isZeroIrt(amount) ? null : amount);
    },
    [balanceToman, onAmountChange],
  );

  return (
    <div className="flex flex-col gap-3" dir="rtl">
      <div className="flex flex-col gap-4 rounded-2xl bg-primary-foreground p-6">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="text-sm font-bold text-muted-foreground">مقدار</span>
          <span
            className={`text-xs font-medium ${exceedsBalance ? "text-destructive" : "text-muted-foreground"}`}
          >
            موجودی: {formatIrt(balanceToman)} تومان
          </span>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-muted px-3 py-2">
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-xs font-bold text-foreground">تومان</span>
          </div>

          <input
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={amountToman !== null ? formatIrt(amountToman) : ""}
            onChange={handleInputChange}
            placeholder={placeholder}
            className={`min-w-0 flex-1 bg-transparent text-left text-sm font-bold outline-none placeholder:text-muted-foreground placeholder:opacity-30 ${inputValueColor}`}
            aria-label="مقدار برداشت"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Slider
            value={[sliderPercent]}
            onValueChange={handleSliderChange}
            min={0}
            max={100}
            step={1}
            className="w-full"
            aria-label="درصد مقدار برداشت"
          />
          <div className="flex flex-row-reverse justify-between text-[10px] text-muted-foreground opacity-50">
            {PERCENTAGE_MARKS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => handlePercentageClick(pct)}
                className="transition-opacity hover:opacity-100"
                aria-label={`${pct} درصد`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {errorMessage && (
          <p className="text-right text-xs font-medium text-destructive">{errorMessage}</p>
        )}
      </div>
    </div>
  );
}

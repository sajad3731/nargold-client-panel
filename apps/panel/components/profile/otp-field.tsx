"use client";

import React from "react";

import { Button, cn, InputOTP, InputOTPGroup, InputOTPSlot, Label, Spinner } from "@nargold/uikit";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

interface OtpFieldProps {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  length?: number;
  /** Seconds remaining for resend cooldown. 0 means enabled. */
  remainingSeconds: number;
  onResend: () => void;
  isResending?: boolean;
  className?: string;
  disabled?: boolean;
}

/**
 * Reusable OTP input with resend countdown.
 * Consolidates the three nearly-identical copies across profile flows.
 */
export const OtpField = React.memo(function OtpField({
  value,
  onChange,
  label = "کد تایید یک بار مصرف",
  length = 6,
  remainingSeconds,
  onResend,
  isResending = false,
  className,
  disabled = false,
}: OtpFieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-sm font-medium">{label}</Label>
      <InputOTP
        maxLength={length}
        pattern={REGEXP_LOCALIZED_DIGITS}
        value={value}
        onChange={(next) => onChange(digitsOnly(next).slice(0, length))}
        className="w-full"
        disabled={disabled}
        pushPasswordManagerStrategy="none"
        name="otp"
      >
        <InputOTPGroup className="flex w-full flex-row-reverse gap-1">
          {Array.from({ length }, (_, i) => (
            <InputOTPSlot key={i} index={i} className="h-11 flex-1 rounded-md border" />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        disabled={remainingSeconds > 0 || isResending || disabled}
        onClick={onResend}
      >
        {isResending && <Spinner className="h-3 w-3" />}
        {!isResending &&
          (remainingSeconds > 0 ? `ارسال مجدد کد (${remainingSeconds})` : "ارسال مجدد کد")}
      </Button>
    </div>
  );
});

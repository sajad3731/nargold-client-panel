"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import {
  Button,
  Field,
  FieldLabel,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
} from "@nargold/uikit";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";

const OTP_LENGTH = 6;
const RESEND_COUNTDOWN_SECONDS = 120;

interface OtpSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  phoneNumber: string;
  onConfirm: (otpCode: string) => void;
  onResend?: () => void;
  isSubmitting?: boolean;
}

export function OtpSheet({
  open,
  onOpenChange,
  phoneNumber,
  onConfirm,
  onResend,
  isSubmitting = false,
}: OtpSheetProps) {
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN_SECONDS);
  const [canResend, setCanResend] = useState(false);

  const resetSheet = useCallback(() => {
    setOtp("");
    setCountdown(RESEND_COUNTDOWN_SECONDS);
    setCanResend(false);
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) resetSheet();
      onOpenChange(next);
    },
    [onOpenChange, resetSheet],
  );

  useEffect(() => {
    if (!open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the sheet when it closes
      resetSheet();
      return;
    }

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, resetSheet]);

  const handleResend = useCallback(() => {
    onResend?.();
    setOtp("");
    setCountdown(RESEND_COUNTDOWN_SECONDS);
    setCanResend(false);
  }, [onResend]);

  const handleConfirm = useCallback(
    (code?: string) => {
      const value = code ?? otp;
      if (value.length === OTP_LENGTH) {
        onConfirm(value);
      }
    },
    [otp, onConfirm],
  );

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={handleOpenChange}
      title="تایید شماره همراه"
      dialogContentClassName="max-w-sm"
    >
      <div className="flex flex-col gap-6 pb-4" dir="rtl">
        <div className="flex flex-col gap-6 pt-2">
          <Field className="w-full">
            <FieldLabel className="text-sm font-medium text-foreground" htmlFor="withdraw-otp">
              کد تایید یک بار مصرف
            </FieldLabel>
            <InputOTP
              // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose step: the code/phone field is the only thing to fill in
              autoFocus
              id="withdraw-otp"
              maxLength={OTP_LENGTH}
              pattern={REGEXP_LOCALIZED_DIGITS}
              className="w-full"
              value={otp}
              name="otp"
              pushPasswordManagerStrategy="none"
              onChange={(value) => setOtp(digitsOnly(value).slice(0, OTP_LENGTH))}
              onComplete={(value: string) => {
                if (!isSubmitting) {
                  handleConfirm(digitsOnly(value));
                }
              }}
              disabled={isSubmitting}
            >
              <InputOTPGroup className="flex w-full flex-row-reverse">
                <InputOTPSlot className="w-full" index={0} />
                <InputOTPSlot className="w-full" index={1} />
                <InputOTPSlot className="w-full" index={2} />
                <InputOTPSlot className="w-full" index={3} />
                <InputOTPSlot className="w-full" index={4} />
                <InputOTPSlot className="w-full" index={5} />
              </InputOTPGroup>
            </InputOTP>
          </Field>

          <p className="text-center text-xs text-muted-foreground" dir="rtl">
            کد تایید یک بار مصرف به شماره
            <span className="font-bold" dir="ltr">
              {phoneNumber}
            </span>
            ارسال شد.
          </p>

          <div className="flex flex-col items-center gap-3 pt-2">
            {canResend ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={handleResend}
                disabled={isSubmitting}
                className="h-auto gap-2 p-0"
                dir="rtl"
              >
                <RefreshCw className="h-4 w-4" />
                ارسال مجدد کد
              </Button>
            ) : (
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={handleResend}
                disabled={isSubmitting || countdown > 0}
                className="h-auto gap-2 p-0"
                dir="rtl"
              >
                {`ارسال مجدد کد${countdown > 0 ? ` (${countdown})` : ""}`}
              </Button>
            )}
          </div>
        </div>

        <Button
          className="w-full"
          size="lg"
          onClick={() => handleConfirm()}
          disabled={otp.length < OTP_LENGTH || isSubmitting}
        >
          {isSubmitting ? <Spinner className="size-4" /> : "تایید و برداشت"}
        </Button>
      </div>
    </DrawerOrModal>
  );
}

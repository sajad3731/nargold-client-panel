"use client";

import React, { useCallback, useEffect, useState } from "react";

import {
  getApiErrorMessage,
  useApiRouterTypePROFILEChangeEmail,
  useApiRouterTypePROFILERequestVerifyEmail,
  useApiRouterTypePROFILEVerifyEmailConfirm,
} from "@nargold/data";
import {
  Alert,
  AlertDescription,
  Button,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
} from "@nargold/uikit";
import { REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { numberOr } from "@/lib/auth/flow-utils";
import { useCountdown } from "@/lib/hooks/use-countdown";

type Step = "email" | "verify";

interface ChangeEmailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userUuid: string;
  currentEmail: string;
  onSuccess: () => void;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const ChangeEmailModal = React.memo(function ChangeEmailModal({
  open,
  onOpenChange,
  userUuid,
  currentEmail,
  onSuccess,
}: ChangeEmailModalProps) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [nonceCode, setNonceCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const {
    remaining: remainingSeconds,
    start: startCountdown,
    reset: resetCountdown,
  } = useCountdown();

  const changeEmail = useApiRouterTypePROFILEChangeEmail();
  const requestVerifyEmail = useApiRouterTypePROFILERequestVerifyEmail();
  const confirmVerifyEmail = useApiRouterTypePROFILEVerifyEmailConfirm();

  const resetForNextOpen = useCallback(() => {
    setStep("email");
    setEmail(currentEmail ?? "");
    setOtpCode("");
    setNonceCode("");
    setError(null);
    resetCountdown();
  }, [currentEmail, resetCountdown]);

  useEffect(() => {
    if (!open) return;
    resetForNextOpen();
  }, [open, resetForNextOpen]);

  const requestOtpCode = useCallback(() => {
    if (!userUuid) return;
    requestVerifyEmail.mutate(
      { userUuid },
      {
        onSuccess: (res) => {
          setNonceCode(res.data.nonce_code);
          setStep("verify");
          setOtpCode("");
          setError(null);
          startCountdown(numberOr(res.data.expires_in, 120));
        },
        onError: (err) => setError(getApiErrorMessage(err, "fa", "خطا در ارسال کد تایید ایمیل.")),
      },
    );
  }, [userUuid, requestVerifyEmail, startCountdown]);

  const handleSubmitEmail = useCallback(() => {
    setError(null);
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      setError("لطفا یک ایمیل معتبر وارد کنید.");
      return;
    }
    if (!userUuid) return;

    const normalizedCurrentEmail = normalizeEmail(currentEmail);
    if (normalizedEmail === normalizedCurrentEmail && normalizedCurrentEmail.length > 0) {
      requestOtpCode();
      return;
    }

    changeEmail.mutate(
      { userUuid, data: { new_email: normalizedEmail } },
      {
        onSuccess: () => requestOtpCode(),
        onError: (err) => setError(getApiErrorMessage(err, "fa", "خطا در ثبت ایمیل جدید.")),
      },
    );
  }, [email, userUuid, currentEmail, changeEmail, requestOtpCode]);

  const handleConfirmOtp = useCallback(() => {
    setError(null);
    if (!userUuid || !nonceCode || otpCode.length !== 6) return;
    confirmVerifyEmail.mutate(
      {
        userUuid,
        data: {
          otp_code: otpCode,
          nonce_code: nonceCode,
        },
      },
      {
        onSuccess: () => {
          onSuccess();
          onOpenChange(false);
        },
        onError: (err) => setError(getApiErrorMessage(err, "fa", "کد وارد شده صحیح نیست.")),
      },
    );
  }, [userUuid, nonceCode, otpCode, confirmVerifyEmail, onSuccess, onOpenChange]);

  const isPending =
    changeEmail.isPending || requestVerifyEmail.isPending || confirmVerifyEmail.isPending;

  const title = step === "email" ? "ایمیل" : "تایید ایمیل";
  const description =
    step === "email"
      ? "لطفا ایمیل خود را وارد کنید."
      : `کد ارسال شده به ایمیل ${normalizeEmail(email)} را وارد کنید.`;

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      dialogContentClassName="max-w-[372px]"
    >
      <div className="space-y-6">
        {step === "email" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>
            <Input
              type="email"
              placeholder="example@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 h-11"
              dir="ltr"
            />
            <Button
              className="h-11 w-full"
              disabled={!isValidEmail(normalizeEmail(email)) || isPending}
              onClick={handleSubmitEmail}
            >
              {changeEmail.isPending || requestVerifyEmail.isPending ? (
                <Spinner className="h-4 w-4" />
              ) : (
                "ارسال کد تایید"
              )}
            </Button>
          </>
        )}

        {step === "verify" && (
          <>
            <p className="text-xs text-muted-foreground">
              کد ارسال‌شده به ایمیل {normalizeEmail(email)} را وارد کنید.
            </p>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-foreground">کد یک بار مصرف</p>
              <InputOTP
                // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose step: the code/phone field is the only thing to fill in
                autoFocus
                id="digits-only"
                maxLength={6}
                pattern={REGEXP_LOCALIZED_DIGITS}
                className="w-full"
                value={otpCode}
                onChange={setOtpCode}
                onComplete={handleConfirmOtp}
                disabled={isPending}
                pushPasswordManagerStrategy="none"
                name="otp"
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
              <Button
                variant="ghost"
                size="sm"
                className="self-start text-muted-foreground"
                disabled={remainingSeconds > 0 || isPending}
                onClick={requestOtpCode}
              >
                {remainingSeconds > 0 ? `ارسال مجدد کد (${remainingSeconds})` : "ارسال مجدد کد"}
                {isPending ? <Spinner className="h-3 w-3" /> : null}
              </Button>
            </div>

            <Button
              className="h-11 w-full"
              disabled={otpCode.length !== 6 || isPending}
              onClick={handleConfirmOtp}
            >
              {confirmVerifyEmail.isPending ? <Spinner className="h-4 w-4" /> : "تایید ایمیل"}
            </Button>
          </>
        )}

        {error && (
          <Alert variant="destructive" dir="rtl">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </DrawerOrModal>
  );
});

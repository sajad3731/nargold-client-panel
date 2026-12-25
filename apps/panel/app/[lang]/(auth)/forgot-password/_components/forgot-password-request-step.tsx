"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, CircleAlert } from "lucide-react";

import {
  getApiErrorMessage,
  useApiRouterTypeAUTHENTICATIONRequestForgotPassword,
  useApiRouterTypeAUTHENTICATIONVerifyForgotPasswordOtp,
} from "@nargold/data";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  cn,
  Input,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Label,
  Spinner,
} from "@nargold/uikit";
import { formatPhoneNumberForDisplay, REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { normalizeIranianMobileInput, resolveOtpExpiryTimestamp } from "@/lib/auth/flow-utils";
import {
  clearAllForgotPasswordData,
  clearForgotPasswordOtpData,
  getForgotPasswordOtpData,
  getForgotPasswordOtpRemainingSeconds,
  isForgotPasswordOtpExpired,
  saveForgotPasswordOtpData,
  setForgotPasswordNewPasswordStep,
} from "@/lib/auth/forgot-password-storage";

export interface ForgotPasswordRequestStepProps {
  onVerified: () => void;
}

export function ForgotPasswordRequestStep({ onVerified }: ForgotPasswordRequestStepProps) {
  const router = useRouter();
  const requestForgotPasswordMutation =
    useApiRouterTypeAUTHENTICATIONRequestForgotPassword(SUPPRESS_ERROR_TOAST);
  const verifyForgotPasswordOtpMutation =
    useApiRouterTypeAUTHENTICATIONVerifyForgotPasswordOtp(SUPPRESS_ERROR_TOAST);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [requestError, setRequestError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    router.prefetch("/signin");
  }, [router]);

  useEffect(() => {
    const otpData = getForgotPasswordOtpData();
    if (otpData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore an in-progress OTP step from sessionStorage after hydration
      setPhoneNumber(formatPhoneNumberForDisplay(otpData.phoneNumber));
      setOtpSent(true);
      setRemainingSeconds(getForgotPasswordOtpRemainingSeconds());
    }
  }, []);

  useEffect(() => {
    if (!otpSent || remainingSeconds <= 0) return;
    countdownRef.current = setInterval(() => {
      const next = getForgotPasswordOtpRemainingSeconds();
      setRemainingSeconds(next);
      if (next <= 0 && countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    }, 1000);
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [otpSent, remainingSeconds]);

  const handlePhoneChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setPhoneNumber(normalizeIranianMobileInput(e.target.value));
  }, []);

  const sendOrResendOtp = useCallback(async () => {
    if (phoneNumber.length !== 11 || !phoneNumber.startsWith("09")) return;
    setIsSending(true);
    setRequestError(null);
    try {
      const response = await requestForgotPasswordMutation.mutateAsync({
        data: { phone_number: phoneNumber },
      });
      const { data: resData } = response;
      const expiredAt = resolveOtpExpiryTimestamp(resData.expires_in);

      if (
        saveForgotPasswordOtpData({
          phoneNumber: resData.phone_number ?? phoneNumber,
          nonceCode: resData.nonce_code,
          expiredAt,
        })
      ) {
        setOtpSent(true);
        setRemainingSeconds(Math.max(0, Math.floor((expiredAt - Date.now()) / 1000)));
      } else {
        setRequestError("خطا در ثبت کد یکبار مصرف. دوباره تلاش کنید.");
      }
    } catch (err: unknown) {
      const e = err as {
        detail?: { message_fa?: string; message_en?: string };
        data?: { detail?: { message_fa?: string; message_en?: string } };
      };
      const detail = e.detail ?? e.data?.detail;
      const message =
        detail?.message_fa ??
        detail?.message_en ??
        (err as Error).message ??
        "خطا در ارسال کد. دوباره تلاش کنید.";
      setRequestError(message);
    } finally {
      setIsSending(false);
    }
  }, [phoneNumber, requestForgotPasswordMutation]);

  const handleVerifyOtp = useCallback(async () => {
    if (otp.length !== 6) return;
    const otpData = getForgotPasswordOtpData();
    if (!otpData) {
      setVerifyError("کد یکبار مصرف منقضی شده است. لطفاً دوباره کد را دریافت کنید.");
      setOtp("");
      setOtpSent(false);
      setRemainingSeconds(0);
      return;
    }
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const response = await verifyForgotPasswordOtpMutation.mutateAsync({
        data: {
          phone_number: otpData.phoneNumber,
          totp_code: otp,
          nonce_code: otpData.nonceCode,
        },
      });
      const { signature, expires_in } = response.data;
      if (!signature) {
        setVerifyError("پاسخ نامعتبر از سرور دریافت شد. دوباره تلاش کنید.");
        return;
      }
      const signatureExpiredAt = resolveOtpExpiryTimestamp(expires_in);
      const persisted = setForgotPasswordNewPasswordStep({
        phoneNumber: otpData.phoneNumber,
        nonceCode: otpData.nonceCode,
        totpCode: otp,
        signature,
        signatureExpiredAt,
      });
      if (!persisted) {
        setVerifyError("خطا در ذخیره اطلاعات. لطفاً دوباره تلاش کنید.");
        return;
      }
      clearForgotPasswordOtpData();
      setOtp("");
      onVerified();
    } catch (err: unknown) {
      setVerifyError(getApiErrorMessage(err, "fa", "کد وارد شده نامعتبر است."));
    } finally {
      setIsVerifying(false);
    }
  }, [otp, verifyForgotPasswordOtpMutation, onVerified]);

  const handleBackFromRequest = useCallback(() => {
    clearAllForgotPasswordData();
    setOtpSent(false);
    setOtp("");
    setPhoneNumber("");
    router.push("/signin");
  }, [router]);

  const isRequestValid = phoneNumber.length === 11 && phoneNumber.startsWith("09");
  const phoneValidationError =
    phoneNumber.length > 0 && !/^09\d{9}$/.test(phoneNumber)
      ? "شماره موبایل را به صورت صحیح وارد کنید."
      : null;
  const isOtpExpired = isForgotPasswordOtpExpired();

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={handleBackFromRequest} className="gap-1">
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <h6 className="text-xl font-bold" dir="rtl">
          فراموشی رمز عبور
        </h6>
        <p className="mt-1 text-sm text-muted-foreground" dir="rtl">
          با وارد کردن شماره خود کد یکبار مصرف را دریافت و وارد کنید.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-row gap-2">
          <div className="flex-1">
            <Label htmlFor="fp-phone" className="mb-2 flex text-sm font-medium text-foreground">
              شماره موبایل
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="fp-phone"
                type="tel"
                inputMode="numeric"
                placeholder="09xxxxxxxx"
                value={phoneNumber}
                onChange={handlePhoneChange}
                className="h-10"
                dir="rtl"
                maxLength={11}
              />
              <Button
                type="button"
                size="lg"
                className="mb-0.5 h-9 shrink-0"
                disabled={!isRequestValid || isSending || (otpSent && remainingSeconds > 0)}
                onClick={sendOrResendOtp}
              >
                {isSending && <Spinner className="h-4 w-4" />}
                {!isSending &&
                  otpSent &&
                  (remainingSeconds > 0 ? `ارسال مجدد کد (${remainingSeconds})` : "ارسال مجدد کد")}
                {!isSending && !otpSent && "ارسال"}
              </Button>
            </div>

            {phoneValidationError && (
              <p className="mt-1 text-sm text-destructive" dir="rtl">
                {phoneValidationError}
              </p>
            )}
          </div>
        </div>

        <div>
          <Label
            className={cn(
              "text-sm font-medium text-foreground",
              !otpSent && "text-muted-foreground",
            )}
          >
            کد یک بار مصرف
          </Label>
          <InputOTP
            maxLength={6}
            pattern={REGEXP_LOCALIZED_DIGITS}
            value={otp}
            onChange={setOtp}
            onComplete={handleVerifyOtp}
            disabled={isVerifying || isOtpExpired}
            className="w-full"
            pushPasswordManagerStrategy="none"
            // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose step: the code/phone field is the only thing to fill in
            autoFocus
            name="otp"
          >
            <InputOTPGroup className="mt-2 flex w-full flex-row-reverse">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  className="h-12 flex-1 border first:rounded-l-md first:rounded-r-none last:rounded-l-none last:rounded-r-md"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        {verifyError && (
          <p className="text-sm text-destructive" dir="rtl">
            {verifyError}
          </p>
        )}
        <Button
          type="button"
          size="lg"
          className="h-12 w-full bg-brand text-amber-950 hover:bg-amber-400"
          disabled={otp.length !== 6 || isVerifying || isOtpExpired}
          onClick={() => handleVerifyOtp()}
        >
          {isVerifying ? <Spinner className="h-4 w-4" /> : "تایید"}
        </Button>
      </div>

      {requestError && (
        <Alert variant="destructive" dir="rtl">
          <AlertTitle>خطا</AlertTitle>
          <AlertDescription>{requestError}</AlertDescription>
        </Alert>
      )}

      <Alert
        variant={otpSent ? "info" : "default"}
        className={
          !otpSent ? "border-yellow-500 text-yellow-600 [&>svg]:text-yellow-600" : undefined
        }
        dir="rtl"
      >
        <CircleAlert className="h-4 w-4" />
        <AlertTitle>
          {otpSent ? "کد یکبار مصرف ارسال شد." : "محدودیت  برداشت تا 24 ساعت!"}
        </AlertTitle>
        <AlertDescription>
          {otpSent
            ? "کد ارسال شده به شماره موبایل را وارد کنید."
            : "به دلایل امنیتی با تغییر رمز عبور تا مدت 24 ساعت شما قادر به برداشت نخواهید بود."}
        </AlertDescription>
      </Alert>
    </div>
  );
}

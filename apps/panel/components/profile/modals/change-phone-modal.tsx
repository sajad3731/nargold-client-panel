"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import { toast } from "sonner";

import {
  getApiErrorDetail,
  getApiErrorMessage,
  useApiRouterTypeAUTHENTICATIONSendTotpByUser,
  useApiRouterTypePROFILEConfirmChangePhone,
  useApiRouterTypePROFILESubmitNewPhone,
  useApiRouterTypePROFILEVerifyChangePhoneCurrentTotp,
  UserTOTPType,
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
  Spinner,
} from "@nargold/uikit";
import { digitsOnly, formatPhoneNumberForDisplay, REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { numberOr } from "@/lib/auth/flow-utils";
import { useCountdown } from "@/lib/hooks/use-countdown";

type Step = "verify-current" | "new-phone" | "verify-new";

interface ChangePhoneModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPhone: string;
  userUuid: string;
  onSuccess: () => void;
}

export const ChangePhoneModal = React.memo(function ChangePhoneModal({
  open,
  onOpenChange,
  currentPhone,
  userUuid,
  onSuccess,
}: ChangePhoneModalProps) {
  const [step, setStep] = useState<Step>("verify-current");
  const [otp, setOtp] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  /** Field-scoped message for VALIDATION errors on the new-phone step. */
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const [nonceCode, setNonceCode] = useState("");
  const [signature, setSignature] = useState("");
  const [submitNewNonce, setSubmitNewNonce] = useState("");
  const [submitNewSignature, setSubmitNewSignature] = useState("");
  const [submitNewPhoneNumber, setSubmitNewPhoneNumber] = useState("");

  const { remaining: remainingSeconds, start: startCountdown } = useCountdown();

  const sendTotp = useApiRouterTypeAUTHENTICATIONSendTotpByUser();
  const verifyCurrent = useApiRouterTypePROFILEVerifyChangePhoneCurrentTotp();
  const submitNewPhone = useApiRouterTypePROFILESubmitNewPhone();
  const confirmPhone = useApiRouterTypePROFILEConfirmChangePhone();

  const displayPhone = formatPhoneNumberForDisplay(currentPhone);
  const displayNewPhone = formatPhoneNumberForDisplay(submitNewPhoneNumber || newPhone);

  const resetForNextOpen = useCallback(() => {
    setStep("verify-current");
    setOtp("");
    setNewPhone("");
    setError(null);
    setPhoneError(null);
    setNonceCode("");
    setSignature("");
    setSubmitNewNonce("");
    setSubmitNewSignature("");
    setSubmitNewPhoneNumber("");
  }, []);

  useEffect(() => {
    if (!open) return;
    resetForNextOpen();
  }, [open, resetForNextOpen]);

  const didSendOnOpen = useRef(false);
  useEffect(() => {
    if (!open) {
      didSendOnOpen.current = false;
      return;
    }
    if (!userUuid || didSendOnOpen.current) return;
    didSendOnOpen.current = true;
    sendTotp.mutate(
      {
        userUuid,
        data: { totp_type: UserTOTPType.CHANGE_PHONE_NUMBER },
      },
      {
        onSuccess: (res) => {
          setNonceCode(res.data.nonce_code);
          startCountdown(numberOr(res.data.expires_in, 120));
        },
        onError: (err) => {
          toast.error(getApiErrorMessage(err, "fa", "خطا در ارسال کد"));
          didSendOnOpen.current = false;
        },
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send the code once per open; mutation and countdown identities are unstable
  }, [open, userUuid]);

  const handleResendCurrent = useCallback(() => {
    if (!userUuid) return;
    sendTotp.mutate(
      { userUuid, data: { totp_type: UserTOTPType.CHANGE_PHONE_NUMBER } },
      {
        onSuccess: (res) => {
          setNonceCode(res.data.nonce_code);
          startCountdown(numberOr(res.data.expires_in, 120));
          setError(null);
          setOtp("");
        },
        onError: (err) => toast.error(getApiErrorMessage(err, "fa", "خطا در ارسال کد")),
      },
    );
  }, [userUuid, sendTotp, startCountdown]);

  const handleVerifyCurrent = useCallback(
    (code?: string) => {
      setError(null);
      if (!userUuid || !nonceCode) return;
      verifyCurrent.mutate(
        { userUuid, data: { totp_code: code ?? otp, nonce_code: nonceCode } },
        {
          onSuccess: (res) => {
            setSignature(res.data.signature);
            setStep("new-phone");
            setOtp("");
          },
          onError: (err) => toast.error(getApiErrorMessage(err, "fa", "کد نادرست است")),
        },
      );
    },
    [userUuid, nonceCode, otp, verifyCurrent],
  );

  const handleSubmitNewPhone = useCallback(() => {
    setError(null);
    const raw = digitsOnly(newPhone);
    if (raw.length !== 11 || !raw.startsWith("09") || !userUuid || !signature) {
      return;
    }
    submitNewPhone.mutate(
      {
        userUuid,
        data: { new_phone_number: formatPhoneNumberForDisplay(raw), signature },
      },
      {
        onSuccess: (res) => {
          setSubmitNewNonce(res.data.nonce_code);
          setSubmitNewSignature(res.data.signature);
          setSubmitNewPhoneNumber(res.data.phone_number);
          setStep("verify-new");
          setOtp("");
          startCountdown(numberOr(res.data.expires_in, 120));
        },
        onError: (err) => {
          const detail = getApiErrorDetail(err);
          if (detail?.display_type === "VALIDATION") {
            setPhoneError(getApiErrorMessage(err, "fa", "کد ملی با شماره همراه تطابق ندارد"));
            return;
          }
          if (detail?.display_type === "ALERT") {
            setError(getApiErrorMessage(err, "fa", "خطا در ثبت شماره همراه جدید."));
            return;
          }
          toast.error(getApiErrorMessage(err, "fa", "خطا در ارسال کد به شماره جدید"));
        },
      },
    );
  }, [newPhone, userUuid, signature, submitNewPhone, startCountdown]);

  const handleResendNew = useCallback(() => {
    const raw = submitNewPhoneNumber || digitsOnly(newPhone);
    if (!userUuid || !signature || raw.length !== 11) return;
    submitNewPhone.mutate(
      { userUuid, data: { new_phone_number: raw, signature } },
      {
        onSuccess: (res) => {
          setSubmitNewNonce(res.data.nonce_code);
          setSubmitNewSignature(res.data.signature);
          startCountdown(numberOr(res.data.expires_in, 120));
          setOtp("");
        },
        onError: (err) => toast.error(getApiErrorMessage(err, "fa", "خطا در ارسال مجدد کد")),
      },
    );
  }, [submitNewPhoneNumber, newPhone, userUuid, signature, submitNewPhone, startCountdown]);

  const handleConfirmNew = useCallback(
    (code?: string) => {
      setError(null);
      const rawPhone = submitNewPhoneNumber || digitsOnly(newPhone);
      if (!userUuid || !submitNewNonce || !submitNewSignature || rawPhone.length !== 13) {
        return;
      }
      confirmPhone.mutate(
        {
          userUuid,
          data: {
            new_phone_number: rawPhone,
            totp_code: code ?? otp,
            nonce_code: submitNewNonce,
            signature: submitNewSignature,
          },
        },
        {
          onSuccess: () => {
            onSuccess();
            onOpenChange(false);
          },
          onError: (err) => toast.error(getApiErrorMessage(err, "fa", "کد نادرست است")),
        },
      );
    },
    [
      userUuid,
      submitNewNonce,
      submitNewSignature,
      submitNewPhoneNumber,
      newPhone,
      otp,
      confirmPhone,
      onSuccess,
      onOpenChange,
    ],
  );

  const isPending =
    sendTotp.isPending ||
    verifyCurrent.isPending ||
    submitNewPhone.isPending ||
    confirmPhone.isPending;

  const newPhoneTitle = step === "new-phone" ? "شماره همراه جدید" : "تایید شماره همراه جدید";
  const title = step === "verify-current" ? "تایید شماره همراه فعلی" : newPhoneTitle;
  const newPhoneDescription =
    step === "new-phone"
      ? `شماره همراه جدید خود را وارد کنید.`
      : `کد ارسال شده به شماره ${displayNewPhone} را وارد کنید.`;
  const description =
    step === "verify-current"
      ? `کد ارسال شده به شماره ${displayPhone} را وارد کنید.`
      : newPhoneDescription;

  const newPhoneDigits = digitsOnly(newPhone);

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      dialogContentClassName="max-w-[372px]"
    >
      <div className="space-y-4">
        {step === "verify-current" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>

            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-foreground">کد تایید یک بار مصرف</p>
              <InputOTP
                // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose step: the code/phone field is the only thing to fill in
                autoFocus
                id="digits-only"
                maxLength={6}
                pattern={REGEXP_LOCALIZED_DIGITS}
                className="w-full"
                value={otp}
                onChange={(value) => setOtp(digitsOnly(value).slice(0, 6))}
                onComplete={(value: string) => handleVerifyCurrent(digitsOnly(value))}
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
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="self-start text-muted-foreground"
              disabled={remainingSeconds > 0 || isPending}
              onClick={handleResendCurrent}
            >
              {remainingSeconds > 0 ? `ارسال مجدد کد (${remainingSeconds})` : "ارسال مجدد کد"}
              {isPending ? <Spinner className="h-3 w-3" /> : null}
            </Button>

            <Alert variant="destructive" dir="rtl">
              <CircleAlert className="h-4 w-4" />
              <AlertTitle className="text-sm font-bold">محدودیت برداشت تا 24 ساعت!</AlertTitle>
              <AlertDescription className="text-xs">
                به دلایل امنیتی با تغییر رمز عبور تا مدت 24 ساعت شما قادر به برداشت نخواهید بود.
              </AlertDescription>
            </Alert>

            <Button
              className="h-11 w-full"
              disabled={otp.length !== 6 || isPending}
              onClick={() => handleVerifyCurrent()}
            >
              {isPending ? <Spinner className="h-4 w-4" /> : "ثبت"}
            </Button>
          </>
        )}

        {step === "new-phone" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>
            <Input
              type="tel"
              inputMode="numeric"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              value={newPhone}
              onChange={(e) => {
                setNewPhone(digitsOnly(e.target.value).slice(0, 11));
                setPhoneError(null);
              }}
              aria-invalid={phoneError ? true : undefined}
              className={cn("mt-2 h-11", phoneError && "border-destructive")}
              dir="rtl"
            />
            {phoneError && <p className="mt-1 text-xs text-destructive">{phoneError}</p>}
            <Button
              className="h-11 w-full"
              disabled={
                newPhoneDigits.length !== 11 || !newPhoneDigits.startsWith("09") || isPending
              }
              onClick={handleSubmitNewPhone}
            >
              {submitNewPhone.isPending ? <Spinner className="h-4 w-4" /> : "ارسال کد تایید"}
            </Button>
          </>
        )}

        {step === "verify-new" && (
          <>
            <p className="text-xs text-muted-foreground">{description}</p>
            <InputOTP
              // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose step: the code/phone field is the only thing to fill in
              autoFocus
              id="digits-only"
              maxLength={6}
              pattern={REGEXP_LOCALIZED_DIGITS}
              className="w-full"
              value={otp}
              onChange={(value) => setOtp(digitsOnly(value).slice(0, 6))}
              onComplete={(value: string) => handleConfirmNew(digitsOnly(value))}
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
              onClick={handleResendNew}
            >
              {remainingSeconds > 0 ? `ارسال مجدد کد (${remainingSeconds})` : "ارسال مجدد کد"}
              {isPending ? <Spinner className="h-3 w-3" /> : null}
            </Button>
            <Button className="h-11 w-full" disabled={isPending} onClick={() => handleConfirmNew()}>
              {isPending ? <Spinner className="h-4 w-4" /> : "ثبت"}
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

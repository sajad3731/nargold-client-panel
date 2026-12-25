"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import {
  getApiErrorMessage,
  useApiRouterTypeAUTHENTICATIONConfirmChangePassword,
  useApiRouterTypeAUTHENTICATIONRequestChangePassword,
  useApiRouterTypeAUTHENTICATIONSendTotpByUser,
  UserTOTPType,
} from "@nargold/data";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Label,
  PasswordInput,
  Spinner,
} from "@nargold/uikit";

import { PasswordStrengthChecker } from "@/components/auth";
import { useProfileUser } from "@/components/profile";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { useAuthStore } from "@/lib/auth";
import { numberOr } from "@/lib/auth/flow-utils";
import { useCountdown } from "@/lib/hooks/use-countdown";

const ChangePasswordOtpModal = dynamic(
  () =>
    import("./_components/change-password-otp-modal").then((m) => ({
      default: m.ChangePasswordOtpModal,
    })),
  {
    ssr: false,
    loading: () => <div className="h-32 w-full animate-pulse rounded-md bg-muted" />,
  },
);

const PASSWORD_REQUIREMENTS = [
  { label: "حداقل 8 کاراکتر", check: (p: string) => p.length >= 8 },
  {
    label: "حاوی حداقل یک عدد و حروف کوچک و بزرگ انگلیسی",
    check: (p: string) => /\d/.test(p) && /[A-Z]/.test(p) && /[a-z]/.test(p),
  },
  {
    label: "حداقل یک کاراکتر ویژه (مثلا: !@#$%؟&*)",
    check: (p: string) => /[!@#$%?&*]/.test(p),
  },
];

function isPasswordValid(p: string) {
  return (
    p.length >= 8 &&
    /[A-Z]/.test(p) &&
    /[a-z]/.test(p) &&
    /\d/.test(p) &&
    /[!@#$%?&*]/.test(p) &&
    !/[آ-ی]/.test(p)
  );
}

export default function ChangePasswordPage() {
  const router = useRouter();
  const { userUuid } = useProfileUser();
  const logout = useAuthStore((s) => s.logout);

  const requestMutation = useApiRouterTypeAUTHENTICATIONRequestChangePassword(SUPPRESS_ERROR_TOAST);
  const confirmMutation = useApiRouterTypeAUTHENTICATIONConfirmChangePassword(SUPPRESS_ERROR_TOAST);
  const sendTotp = useApiRouterTypeAUTHENTICATIONSendTotpByUser(SUPPRESS_ERROR_TOAST);

  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [otp, setOtp] = useState("");
  const [signature, setSignature] = useState("");
  const [nonceCode, setNonceCode] = useState("");

  useEffect(() => {
    router.prefetch("/password-change/result");
  }, [router]);

  const { remaining: remainingSeconds, start: startCountdown } = useCountdown();

  const canSubmitForm = isPasswordValid(newPassword) && currentPassword.length >= 1;

  const handleRequestChange = useCallback(() => {
    setError(null);
    if (!canSubmitForm || !userUuid) return;
    requestMutation.mutate(
      {
        userUuid,
        data: { current_password: currentPassword, new_password: newPassword },
      },
      {
        onSuccess: (res) => {
          setSignature(res.data.signature);
          setNonceCode(res.data.nonce_code);
          startCountdown(numberOr(res.data.expires_in, 120));
          setIsOtpModalOpen(true);
          setOtp("");
        },
        onError: (err) =>
          setError(getApiErrorMessage(err, "fa", "خطا در ارسال درخواست تغییر رمز عبور.")),
      },
    );
  }, [canSubmitForm, userUuid, currentPassword, newPassword, requestMutation, startCountdown]);

  const handleConfirmChange = useCallback(
    (otpCode?: string) => {
      const finalOtp = otpCode ?? otp;
      setError(null);
      if (finalOtp.length !== 6 || !userUuid || !signature || !nonceCode) return;
      confirmMutation.mutate(
        {
          userUuid,
          data: { signature, totp_code: finalOtp, nonce_code: nonceCode },
        },
        {
          onSuccess: () => {
            toast.success("رمز عبور با موفقیت تغییر کرد. لطفا دوباره وارد شوید.");
            logout();
            router.replace("/password-change/result");
            setIsOtpModalOpen(false);
            setCurrentPassword("");
            setNewPassword("");
            setOtp("");
            setSignature("");
            setNonceCode("");
          },
          onError: (err) => setError(getApiErrorMessage(err, "fa", "کد تأیید نادرست است.")),
        },
      );
    },
    [otp, userUuid, signature, nonceCode, confirmMutation, logout, router],
  );

  const handleResend = useCallback(() => {
    if (!userUuid) return;
    sendTotp.mutate(
      { userUuid, data: { totp_type: UserTOTPType.CHANGE_PASSWORD } },
      {
        onSuccess: (res) => {
          startCountdown(numberOr(res.data.expires_in, 120));
          setOtp("");
          setError(null);
        },
        onError: (err) => setError(getApiErrorMessage(err, "fa", "خطا در ارسال مجدد کد.")),
      },
    );
  }, [userUuid, sendTotp, startCountdown]);

  const isPending = requestMutation.isPending || confirmMutation.isPending || sendTotp.isPending;

  const isSamePassword = currentPassword === newPassword && currentPassword !== "";

  return (
    <div className="mx-auto flex max-w-[392px] flex-col gap-6 lg:p-4" dir="rtl">
      <p className="text-xl font-bold text-foreground">تغییر رمز عبور</p>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium">رمز عبور فعلی</Label>
          <div className="relative mt-1">
            <PasswordInput
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-11"
              showPassword={showCurrent}
              checkEnglishKeyboard
            />
            <button
              type="button"
              className="absolute end-3 top-2.5"
              onClick={() => setShowCurrent(!showCurrent)}
              aria-label={showCurrent ? "مخفی کردن رمز" : "نمایش رمز"}
            >
              {showCurrent ? (
                <EyeOff className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium">رمز عبور جدید</Label>
          <div className="relative mt-1">
            <PasswordInput
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-11"
              showPassword={showNew}
              checkEnglishKeyboard
            />
            <button
              type="button"
              className="absolute end-3 top-2.5"
              onClick={() => setShowNew(!showNew)}
              aria-label={showNew ? "مخفی کردن رمز" : "نمایش رمز"}
            >
              {showNew ? (
                <EyeOff className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>
          {newPassword.length > 0 && /[آ-ی]/.test(newPassword) && (
            <p className="mt-1.5 text-xs text-destructive">
              استفاده از حروف فارسی در رمز عبور مجاز نیست
            </p>
          )}
          {isSamePassword && (
            <p className="mt-1.5 text-xs text-destructive">
              رمز عبور جدید نباید با رمز عبور فعلی یکسان باشد.
            </p>
          )}
        </div>

        <PasswordStrengthChecker password={newPassword} requirements={PASSWORD_REQUIREMENTS} />

        <Alert dir="rtl" variant="destructive">
          <CircleAlert className="h-4 w-4" />
          <AlertTitle>محدودیت برداشت تا 24 ساعت!</AlertTitle>
          <AlertDescription>
            به دلایل امنیتی با تغییر رمز عبور تا مدت 24 ساعت شما قادر به برداشت نخواهید بود.
          </AlertDescription>
        </Alert>

        <Button
          className="h-11 w-full"
          disabled={!canSubmitForm || isPending || isSamePassword}
          onClick={handleRequestChange}
        >
          {requestMutation.isPending ? <Spinner className="h-4 w-4" /> : "ثبت و ادامه"}
        </Button>
      </div>

      {isOtpModalOpen && (
        <ChangePasswordOtpModal
          open={isOtpModalOpen}
          onOpenChange={(open) => {
            setIsOtpModalOpen(open);
            if (!open) {
              setOtp("");
              setError(null);
            }
          }}
          otp={otp}
          onOtpChange={setOtp}
          onConfirm={handleConfirmChange}
          onResend={handleResend}
          remainingSeconds={remainingSeconds}
          isPending={isPending}
          isConfirmPending={confirmMutation.isPending}
          isResendPending={sendTotp.isPending}
          error={error}
        />
      )}

      {error && !isOtpModalOpen && (
        <Alert variant="destructive" dir="rtl">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}

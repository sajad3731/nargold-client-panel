"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, CircleAlert, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { getApiErrorMessage, useApiRouterTypeAUTHENTICATIONSetForgotPassword } from "@nargold/data";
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
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import {
  clearAllForgotPasswordData,
  getForgotPasswordSignatureRemainingSeconds,
  type ForgotPasswordNewPasswordData,
} from "@/lib/auth/forgot-password-storage";

export interface ForgotPasswordNewPasswordFormProps {
  onBack: () => void;
  stepData: ForgotPasswordNewPasswordData | null;
}

const schema = {
  password: (v: string) =>
    v.length >= 8 &&
    /[A-Z]/.test(v) &&
    /[a-z]/.test(v) &&
    /\d/.test(v) &&
    /[!@#$%?&*]/.test(v) &&
    !/[آ-ی]/.test(v),
  confirm: (v: string, p: string) => v === p && v.length >= 8,
};

export function ForgotPasswordNewPasswordForm({
  onBack,
  stepData,
}: ForgotPasswordNewPasswordFormProps) {
  const router = useRouter();
  const setForgotPasswordMutation =
    useApiRouterTypeAUTHENTICATIONSetForgotPassword(SUPPRESS_ERROR_TOAST);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    router.prefetch("/signin");
  }, [router]);

  const [signatureRemaining, setSignatureRemaining] = useState<number>(() =>
    getForgotPasswordSignatureRemainingSeconds(),
  );

  useEffect(() => {
    if (stepData?.signatureExpiredAt == null || stepData.signatureExpiredAt === 0) return;
    const tick = () => setSignatureRemaining(getForgotPasswordSignatureRemainingSeconds());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stepData?.signatureExpiredAt]);

  const isSignatureExpired = signatureRemaining <= 0;

  const passwordRequirements = [
    {
      label: "حداقل 8 کاراکتر",
      check: (p: string) => p.length >= 8,
    },
    {
      label: "حاوی حداقل یک عدد و حروف کوچک و بزرگ انگلیسی",
      check: (p: string) => /\d/.test(p) && /[A-Z]/.test(p) && /[a-z]/.test(p),
    },
    {
      label: "حداقل یک کاراکتر ویژه (مثلا: !@#$%؟&*)",
      check: (p: string) => /[!@#$%?&*]/.test(p),
    },
  ];

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});

  const PASSWORD_MISMATCH_MSG = "رمز عبور وارد شده و تکرار آن یکسان نیستند.";

  const isPasswordValid = schema.password(password);
  const isConfirmValid = password === confirmPassword && confirmPassword.length >= 8;
  const canSubmit =
    isPasswordValid && isConfirmValid && !isSignatureExpired && !!stepData?.signature;

  const confirmError =
    errors.confirm ??
    (confirmPassword.length > 0 && password !== confirmPassword
      ? PASSWORD_MISMATCH_MSG
      : undefined);

  const handleSubmit = useCallback(
    async (e: React.SyntheticEvent) => {
      e.preventDefault();
      if (!stepData?.signature) {
        setSubmitError("اطلاعات تایید یافت نشد. لطفاً از ابتدا فرآیند را انجام دهید.");
        return;
      }
      if (isSignatureExpired) {
        setSubmitError(
          "مهلت تعیین رمز عبور به پایان رسیده است. لطفاً از ابتدا فرآیند را انجام دهید.",
        );
        return;
      }
      if (!canSubmit) return;

      setErrors({});
      setSubmitError(null);
      if (!schema.password(password)) {
        setErrors((x) => ({ ...x, password: "رمز عبور معتبر نیست." }));
        return;
      }
      if (password !== confirmPassword) {
        setErrors((x) => ({ ...x, confirm: PASSWORD_MISMATCH_MSG }));
        return;
      }
      setIsSubmitting(true);
      let succeeded = false;
      try {
        await setForgotPasswordMutation.mutateAsync({
          data: {
            signature: stepData.signature,
            new_password: password,
            confirm_password: confirmPassword,
          },
        });
        succeeded = true;
        clearAllForgotPasswordData();
        setPassword("");
        setConfirmPassword("");
        toast.success("رمز عبور جدید با موفقیت ثبت شد.");
        router.replace("/signin");
      } catch (err: unknown) {
        setSubmitError(
          getApiErrorMessage(err, "fa", "خطا در ثبت رمز عبور جدید. دوباره تلاش کنید."),
        );
      } finally {
        if (!succeeded) setIsSubmitting(false);
      }
    },
    [
      password,
      confirmPassword,
      canSubmit,
      isSignatureExpired,
      router,
      stepData,
      setForgotPasswordMutation,
    ],
  );

  const handleRestart = useCallback(() => {
    clearAllForgotPasswordData();
    onBack();
  }, [onBack]);

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1">
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <h6 className="text-xl font-bold" dir="rtl">
          تعیین رمز عبور جدید
        </h6>
        <p className="mt-1 text-xs text-muted-foreground" dir="rtl">
          رمز عبور جدید خود را وارد کنید.
        </p>
      </div>

      {isSignatureExpired && (
        <Alert variant="destructive" dir="rtl">
          <CircleAlert className="h-4 w-4" />
          <AlertTitle>مهلت تعیین رمز عبور به پایان رسیده است</AlertTitle>
          <AlertDescription className="flex flex-col gap-2">
            <span>برای ادامه، فرآیند فراموشی رمز عبور را از ابتدا انجام دهید.</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="self-start"
              onClick={handleRestart}
            >
              شروع مجدد فرآیند
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <Label htmlFor="new-password" className="text-sm font-medium text-foreground">
            رمز عبور جدید
          </Label>
          <div className="relative mt-1">
            <PasswordInput
              id="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="رمز عبور جدید"
              className="h-10"
              showPassword={showPassword}
              checkEnglishKeyboard
              disabled={isSignatureExpired || isSubmitting}
            />
            <button
              type="button"
              className="absolute end-3 top-2"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {(errors.password || (password.length > 0 && /[آ-ی]/.test(password))) && (
            <p className="mt-1 text-sm text-destructive">
              {errors.password || "استفاده از حروف فارسی در رمز عبور مجاز نیست"}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="confirm-password" className="text-sm font-medium text-foreground">
            تکرار رمز عبور جدید
          </Label>
          <div className="relative mt-1">
            <PasswordInput
              id="confirm-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="تکرار رمز عبور جدید"
              className="h-10"
              showPassword={showConfirmPassword}
              checkEnglishKeyboard
              disabled={isSignatureExpired || isSubmitting}
            />
            <button
              type="button"
              className="absolute end-3 top-2"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {confirmError && (
            <p className="mt-1 text-sm text-destructive" dir="rtl">
              {confirmError}
            </p>
          )}
        </div>

        {submitError && (
          <Alert variant="destructive" dir="rtl">
            <AlertTitle>خطا</AlertTitle>
            <AlertDescription>{submitError}</AlertDescription>
          </Alert>
        )}

        <Button
          type="submit"
          size="lg"
          className="h-12 w-full"
          disabled={!canSubmit || isSubmitting}
        >
          {isSubmitting ? <Spinner className="h-4 w-4" /> : "ثبت رمز عبور جدید"}
        </Button>

        <div className="mt-2 flex flex-col gap-4">
          <p className="text-sm font-medium text-foreground">شرط های لازم برای ایجاد رمز عبور</p>
          <PasswordStrengthChecker password={password} requirements={passwordRequirements} />
        </div>
      </form>
    </div>
  );
}

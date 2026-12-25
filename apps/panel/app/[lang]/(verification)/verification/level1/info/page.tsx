"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addYears, isBefore, startOfDay, subYears } from "date-fns";
import { CalendarDays, ChevronRight, CircleAlert } from "lucide-react";

import { dispatchApiError, useApiRouterTypeKYCFirstKyc } from "@nargold/data";
import { useLanguage } from "@nargold/i18n";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Input,
  Label,
  Spinner,
} from "@nargold/uikit";
import { Calendar } from "@nargold/uikit/calendar";
import { digitsOnly, isValidIranianNationalCode } from "@nargold/utils";

import { useVerificationLeave } from "@/components/verification/verification-leave-guard";
import { useInvalidateAfterKyc } from "@/lib/api";
import { getGenericApiErrorMessage } from "@/lib/api/generic-message";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { formatJalaliDate, formatJalaliDateDashed } from "@/lib/datetime/jalali";
import { useKycLevelOneStatus, useLevelOnePendingStore } from "@/lib/kyc";

export default function VerificationLevel1InfoPage() {
  const router = useRouter();
  const invalidateAfterKyc = useInvalidateAfterKyc();
  const user = useAuthStore((s) => s.user);
  const firstKycMutation = useApiRouterTypeKYCFirstKyc();
  const { locale } = useLanguage();
  const { requestLeave } = useVerificationLeave();
  const { isPending: isReviewPending, resultHref } = useKycLevelOneStatus();
  const markQueued = useLevelOnePendingStore((s) => s.markQueued);

  // A submission is already under review: there is nothing to fill in again.
  // Also catches the post-login redirects that land here unconditionally.
  useEffect(() => {
    if (isReviewPending) router.replace(resultHref);
  }, [isReviewPending, resultHref, router]);

  const [nationalCode, setNationalCode] = useState("");
  const [birthday, setBirthday] = useState<Date | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [alertError, setAlertError] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const isSubmitting = firstKycMutation.isPending;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isEmailValid = !email.trim() || emailRegex.test(email.trim());
  const showEmailError = email.trim().length > 0 && !emailRegex.test(email.trim());

  const isAtLeast18 = birthday
    ? !isBefore(startOfDay(new Date()), startOfDay(addYears(birthday, 18)))
    : true;
  const showBirthdayAgeError = birthday && !isAtLeast18;

  // Selectable range for the birth-date picker. `defaultBirthMonth` only sets
  // the initial calendar view — it does not affect the selectable age.
  const maxBirthDate = startOfDay(subYears(new Date(), 18));
  const minBirthDate = startOfDay(subYears(new Date(), 100));
  const defaultBirthMonth = subYears(new Date(), 19);

  const handleBack = useCallback(() => {
    requestLeave();
  }, [requestLeave]);

  const handleSubmit = useCallback(
    async (e: React.SyntheticEvent) => {
      e.preventDefault();
      setAlertError(null);
      if (
        !nationalCode.trim() ||
        !birthday ||
        !isValidIranianNationalCode(nationalCode) ||
        !isAtLeast18 ||
        !isEmailValid
      )
        return;
      const userUuid = user?.id ?? getStoredUserUuid();
      if (!userUuid) {
        setAlertError({
          title: "خطا",
          description: "لطفاً ابتدا وارد شوید.",
        });
        return;
      }
      const birthDateStr = formatJalaliDateDashed(birthday);
      try {
        const response = await firstKycMutation.mutateAsync({
          userUuid,
          data: {
            national_code: nationalCode.trim(),
            date_of_birth: birthDateStr,
            email: email.trim() || null,
          },
        });
        // A level change also lifts the transaction ceilings and can clear an
        // account restriction, not just the user record the guards read.
        await invalidateAfterKyc();
        if (response.data.queued === true) {
          // Remember the review client-side before navigating: the result page
          // and every CTA read this marker (see use-kyc-level-one-status.ts).
          markQueued(userUuid);
          router.push(resultHref);
        } else {
          router.push("/verification/level1/result?status=success");
        }
      } catch (err) {
        // Unified dispatch. KYC first_kyc can return MISMATCH_* (ALERT),
        // NATIONAL_CODE_ALREADY_EXISTS / INVALID_KYC_TYPE_BASIC (ACTION),
        // KYC_JIBIT_PROVIDER_ERROR (TOAST), and dynamic Jibit codes (ALERT) —
        // several undeclared in the OpenAPI `responses=` (docs/API_ERRORS.md §8, §12.2).
        // The title keys off the error `code`; the previous code compared against
        // `display_type` (always ALERT) and a corrupted `…_AND_BTMNHDATE` constant,
        // so neither branch ever matched.
        const kycTitle = (code?: string): string => {
          switch (code) {
            case "MISMATCH_NATIONAL_CODE":
              return "عدم تطابق کد ملی";
            case "MISMATCH_NATIONAL_CODE_AND_BIRTHDATE":
              return "عدم تطابق تاریخ تولد";
            default:
              return "خطا";
          }
        };
        dispatchApiError(err, locale, getGenericApiErrorMessage(locale), {
          toast: () => {}, // surfaced globally by the QueryClient toaster
          alert: (description, detail) =>
            setAlertError({ title: kycTitle(detail.code), description }),
          validation: (description) => setAlertError({ title: "خطا", description }),
          // TODO: handle action error — wire NATIONAL_CODE_ALREADY_EXISTS /
          // INVALID_KYC_TYPE_BASIC via the action registry when those flows land.
          action: (description, detail) =>
            setAlertError({ title: kycTitle(detail.code), description }),
          fallback: (description) => setAlertError({ title: "خطا", description }),
        });
      }
    },
    [
      nationalCode,
      birthday,
      email,
      user?.id,
      router,
      firstKycMutation,
      isAtLeast18,
      isEmailValid,
      locale,
      invalidateAfterKyc,
      markQueued,
      resultHref,
    ],
  );

  return (
    <div className="flex h-full flex-col gap-6" dir="rtl">
      {isSubmitting && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 rounded-lg backdrop-blur-2xl"
          aria-live="polite"
          aria-busy="true"
        >
          <Spinner className="h-10 w-10 text-primary" />
          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-sm font-medium text-foreground">در حال پردازش...</p>
            <p className="text-xs text-muted-foreground">چند لحظه صبر کنید</p>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={handleBack} className="gap-1">
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <h1 className="text-xl font-bold text-foreground">احراز هویت</h1>
      </div>

      {alertError && (
        <Alert variant="destructive">
          <AlertTitle className="flex items-center gap-2">
            <CircleAlert className="h-4 w-4" />
            {alertError.title}
          </AlertTitle>
          <AlertDescription>{alertError.description}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="flex h-full flex-col gap-4">
        <div>
          <Label htmlFor="national-code" className="text-sm font-medium text-foreground">
            کد ملی
          </Label>
          <Input
            id="national-code"
            type="text"
            inputMode="numeric"
            placeholder="00123456789"
            value={nationalCode}
            onChange={(e) => setNationalCode(digitsOnly(e.target.value).slice(0, 10))}
            className={`mt-1 h-10 ${nationalCode && !isValidIranianNationalCode(nationalCode) ? "border-destructive" : ""}`}
            maxLength={10}
            aria-invalid={nationalCode ? !isValidIranianNationalCode(nationalCode) : undefined}
          />
          {nationalCode && !isValidIranianNationalCode(nationalCode) ? (
            <div className="mt-1 text-xs text-destructive">کد ملی وارد شده معتبر نیست.</div>
          ) : (
            <div className="mt-1 text-xs text-muted-foreground">
              کد ملی باید متعلق به مالک شماره موبایل باشد.
            </div>
          )}
        </div>

        <div>
          <Label htmlFor="birthday" className="text-sm font-medium text-foreground">
            تاریخ تولد
          </Label>
          <Button
            id="birthday"
            type="button"
            variant="outline"
            className={`mt-1 h-10 w-full justify-start text-start font-normal ${birthday ? "text-foreground" : "text-muted-foreground"} ${showBirthdayAgeError ? "border-destructive" : ""}`}
            aria-invalid={showBirthdayAgeError ? true : undefined}
            aria-haspopup="dialog"
            aria-expanded={birthdayOpen}
            onClick={() => setBirthdayOpen(true)}
          >
            {birthday ? formatJalaliDate(birthday) : "انتخاب کنید"}
            <CalendarDays className="mr-auto h-6 w-6" />
          </Button>
          {/* Centered dialog so the picker is not clipped by the card's overflow-hidden. */}
          <Dialog open={birthdayOpen} onOpenChange={setBirthdayOpen}>
            <DialogContent className="w-auto max-w-[calc(100vw-2rem)] bg-background p-4 [&>button]:hidden">
              <DialogTitle className="sr-only">تاریخ تولد</DialogTitle>
              <Calendar
                mode="single"
                captionLayout="dropdown"
                selected={birthday}
                onSelect={(date) => {
                  setBirthday(date);
                  setBirthdayOpen(false);
                }}
                // Without a range the year dropdown falls back to
                // react-day-picker's default window and under-18 dates stay
                // clickable — only caught after the fact by the inline error.
                defaultMonth={birthday ?? defaultBirthMonth}
                startMonth={minBirthDate}
                endMonth={maxBirthDate}
                disabled={{ after: maxBirthDate }}
                size="default"
              />
            </DialogContent>
          </Dialog>
          {showBirthdayAgeError && (
            <p className="mt-2 text-xs text-destructive" role="alert">
              سن باید ۱۸ سال یا بیشتر باشد.
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="email" className="text-sm font-medium text-foreground">
            ایمیل (اختیاری)
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`mt-1 h-10 ${showEmailError ? "border-destructive" : ""}`}
            aria-invalid={showEmailError ? true : undefined}
          />
          {showEmailError && (
            <p className="mt-1 text-xs text-destructive" role="alert">
              فرمت ایمیل معتبر نیست.
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-auto h-12 w-full"
          disabled={
            nationalCode.length !== 10 || !birthday || !isAtLeast18 || !isEmailValid || isSubmitting
          }
        >
          {isSubmitting ? <Spinner className="h-4 w-4" /> : "ثبت و ادامه"}
        </Button>
      </form>
    </div>
  );
}

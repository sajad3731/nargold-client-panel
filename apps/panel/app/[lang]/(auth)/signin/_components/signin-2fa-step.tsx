"use client";

import React, { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, CircleAlert, MessageCircleMore, Phone } from "lucide-react";

import {
  getApiErrorMessage,
  useApiRouterTypeAUTHENTICATIONVerify2fa,
  useContentGetSiteContent,
} from "@nargold/data";
import { useLanguage } from "@nargold/i18n";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Spinner,
} from "@nargold/uikit";
import { REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

import { mobileBridge, useAuthStore } from "@/lib/auth";

import { openGoftino } from "../../../_components/goftino";

const stripHtml = (value?: string) => (value ? value.replace(/<[^>]*>/g, "").trim() : "");

export interface Signin2faStepProps {
  tempToken: string;
  phoneNumber: string;
  onBack: () => void;
}

export function Signin2faStep({ tempToken, phoneNumber, onBack }: Signin2faStepProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLanguage();
  const completeLogin = useAuthStore((s) => s.completeLogin);
  const setPostAuthRedirect = useAuthStore((s) => s.setPostAuthRedirect);
  const verify2faMutation = useApiRouterTypeAUTHENTICATIONVerify2fa();
  const { data: phoneContent } = useContentGetSiteContent("phonenumber");
  const phoneNumberValue = stripHtml(phoneContent?.data?.body_html) || "-";

  const [otp, setOtp] = useState("");
  const [twoFaError, setTwoFaError] = useState<string | null>(null);

  const handleVerify2fa = useCallback(async () => {
    if (!tempToken || otp.length !== 6) return;
    setTwoFaError(null);

    try {
      const response = await verify2faMutation.mutateAsync({
        data: {
          temp_token: tempToken,
          totp_code: otp,
        },
      });

      const { data: resData } = response;

      const redirect = searchParams.get("redirect");
      const isSafeToRedirect = redirect ? redirect?.startsWith("/") : false;

      setPostAuthRedirect(isSafeToRedirect ? redirect : null);

      await mobileBridge.storeTokens({
        userUuid: resData.user_uuid ?? "",
        accessToken: resData.access_token,
        refreshToken: resData.refresh_token,
      });

      completeLogin({
        id: resData.user_uuid ?? "",
        phoneNumber,
        createdAt: Date.now(),
      });

      router.push("/verification/level1/info");
    } catch (error) {
      setTwoFaError(getApiErrorMessage(error, locale, "کد تایید معتبر نیست. دوباره تلاش کنید."));
    }
  }, [
    tempToken,
    otp,
    verify2faMutation,
    completeLogin,
    phoneNumber,
    router,
    locale,
    searchParams,
    setPostAuthRedirect,
  ]);

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1">
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div className="space-y-2" dir="rtl">
        <h6 className="text-xl font-bold">ورود دو مرحله‌ای</h6>
        <p className="text-xs text-muted-foreground">
          حساب شما توسط ورود دو عاملی ایمن شده است. کد دو عاملی را از طریق Google Authenticator وارد
          کنید.
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-foreground">کد ورود دو عاملی</p>
        <InputOTP
          maxLength={6}
          pattern={REGEXP_LOCALIZED_DIGITS}
          value={otp}
          onChange={(value) => {
            setOtp(value);
            if (twoFaError) setTwoFaError(null);
          }}
          onComplete={handleVerify2fa}
          disabled={verify2faMutation.isPending}
          className="w-full"
          pushPasswordManagerStrategy="none"
          // eslint-disable-next-line jsx-a11y/no-autofocus -- single-purpose step: the code/phone field is the only thing to fill in
          autoFocus
          name="otp"
        >
          <InputOTPGroup className="flex w-full flex-row-reverse">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <InputOTPSlot
                key={i}
                index={i}
                className="h-12 w-full border first:rounded-l-md first:rounded-r-none last:rounded-l-none last:rounded-r-md"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>

      {twoFaError && (
        <Alert variant="destructive" dir="rtl">
          <CircleAlert className="h-4 w-4" />
          <AlertTitle>خطا</AlertTitle>
          <AlertDescription>{twoFaError}</AlertDescription>
        </Alert>
      )}

      <div className="fixed right-0 bottom-0 left-0 z-10 mb-0 p-4 lg:static lg:mb-[inherit] lg:p-0">
        <Button
          type="button"
          size="lg"
          className="h-12 w-full bg-brand text-base font-semibold text-amber-950 hover:bg-amber-400"
          disabled={otp.length !== 6 || verify2faMutation.isPending}
          onClick={handleVerify2fa}
        >
          {verify2faMutation.isPending ? <Spinner className="mr-2 h-4 w-4" /> : "تایید و ورود"}
        </Button>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <p className="text-xs text-foreground">نیاز به پشتیبانی دارید؟</p>
        <div className="flex gap-2">
          <Button variant="outline" className="flex flex-1 justify-between" asChild>
            <a href={`tel:${phoneNumberValue}`}>
              <div className="flex min-w-max items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">تماس</span>
              </div>
              <span className="text-xs text-muted-foreground">{phoneNumberValue}</span>
            </a>
          </Button>

          <Button onClick={openGoftino} variant="outline" className="flex-1">
            <MessageCircleMore className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">گفتگوی آنلاین</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

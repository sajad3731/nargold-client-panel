"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Loader } from "lucide-react";

import {
  getApiErrorMessage,
  useApiRouterTypeKYCInqueryPostalCode,
  useApiRouterTypeKYCKycAddressInfo,
} from "@nargold/data";
import { useLanguage } from "@nargold/i18n";
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Label,
  Progress,
  Spinner,
  Textarea,
} from "@nargold/uikit";
import { digitsOnly, isValidIranianPostalCode } from "@nargold/utils";

import { useProfileUser } from "@/components/profile";
import { useInvalidateAfterKyc } from "@/lib/api";
import { useAuthStore } from "@/lib/auth/auth-store";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";

export default function VerificationLevel2PostalPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const inqueryPostalCodeMutation = useApiRouterTypeKYCInqueryPostalCode();
  const addressInfoMutation = useApiRouterTypeKYCKycAddressInfo();
  const { locale } = useLanguage();
  const { kycInfo } = useProfileUser();
  const invalidateAfterKyc = useInvalidateAfterKyc();

  const [postalCode, setPostalCode] = useState("");
  const [addressFromApi, setAddressFromApi] = useState<string | null>(null);
  const [homePhone, setHomePhone] = useState("");
  const [addressExtra, setAddressExtra] = useState("");
  const [extraOpen, setExtraOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [postalCodeApiError, setPostalCodeApiError] = useState<string | null>(null);

  const userUuid = user?.id ?? getStoredUserUuid();
  const addressLoading = inqueryPostalCodeMutation.isPending;
  const isSubmitting = addressInfoMutation.isPending;
  const address = addressFromApi;
  const isPostalCodeValid = postalCode.length === 10 && isValidIranianPostalCode(postalCode);
  const showPostalCodeError = postalCode.length === 10 && !isValidIranianPostalCode(postalCode);

  useEffect(() => {
    if (kycInfo?.address) {
      router.replace("/verification/level2/national-card");
    }
  }, [kycInfo, router]);

  // Fetch address when postal code is valid (10 digits and passes validation)
  useEffect(() => {
    if (!isPostalCodeValid || !userUuid) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clear the looked-up address when the postal code stops being valid
      setAddressFromApi(null);
      setPostalCodeApiError(null);
      return;
    }
    let cancelled = false;
    setPostalCodeApiError(null);
    inqueryPostalCodeMutation
      .mutateAsync({ userUuid, data: { postal_code: postalCode } })
      .then((res) => {
        if (!cancelled) {
          setAddressFromApi(res.data.address);
          setPostalCodeApiError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAddressFromApi(null);
          // KYC inquery_postal_code returns Jibit-mapped ALERT + dynamic codes
          // (docs/API_ERRORS.md §8); shown inline at the postal-code field.
          setPostalCodeApiError(getApiErrorMessage(err, locale, "خطایی رخ داد. دوباره تلاش کنید."));
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only refetch when postalCode or userUuid changes
  }, [postalCode, userUuid, isPostalCodeValid]);

  const handleBack = useCallback(() => {
    router.replace("/verification/level2/onboarding");
  }, [router]);

  const handleNext = useCallback(
    async (e: React.SyntheticEvent) => {
      e.preventDefault();
      setSubmitError(null);
      if (!isPostalCodeValid || !address) return;
      if (!userUuid) {
        setSubmitError("لطفاً ابتدا وارد شوید.");
        return;
      }
      try {
        await addressInfoMutation.mutateAsync({
          userUuid,
          data: {
            postal_code: postalCode,
            address,
            extra_address: addressExtra.trim() || null,
            landline_number: homePhone.trim() || null,
          },
        });
        await invalidateAfterKyc();
        router.push("/verification/level2/national-card");
      } catch (err) {
        setSubmitError(getApiErrorMessage(err, locale, "خطایی رخ داد. دوباره تلاش کنید."));
      }
    },
    [
      isPostalCodeValid,
      address,
      addressExtra,
      homePhone,
      userUuid,
      router,
      addressInfoMutation,
      invalidateAfterKyc,
      locale,
      postalCode,
    ],
  );

  return (
    <div className="flex h-full flex-col gap-6" dir="rtl">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={handleBack} className="gap-1">
          <ChevronRight className="h-4 w-4 stroke-1" />
          بازگشت
        </Button>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-foreground">اطلاعات پستی</h1>
          <p className="text-base font-bold text-muted-foreground">1/3</p>
        </div>
        <Progress value={25} className="mt-2 h-2 rtl:rotate-180" />
      </div>

      <form onSubmit={handleNext} className="flex h-full flex-col gap-4">
        <div className="rounded-md bg-muted p-4">
          <Label htmlFor="postal-code" className="pb-2 text-sm font-medium text-foreground">
            کد پستی
          </Label>
          <InputGroup className="mt-1">
            <InputGroupInput
              id="postal-code"
              type="text"
              inputMode="numeric"
              placeholder="۱۲۳۴۵۶۷۸۹۰"
              value={postalCode}
              onChange={(e) => setPostalCode(digitsOnly(e.target.value).slice(0, 10))}
              className={`mt-1 h-10 bg-muted ${showPostalCodeError || postalCodeApiError ? "border-destructive" : ""}`}
              maxLength={10}
              aria-invalid={showPostalCodeError || !!postalCodeApiError ? true : undefined}
            />
            {addressLoading && (
              <InputGroupAddon align="inline-end">
                <Loader className="h-4 w-4 animate-spin text-muted-foreground" />
              </InputGroupAddon>
            )}
          </InputGroup>
          {showPostalCodeError && (
            <p className="mt-2 text-xs text-destructive">کد پستی وارد شده معتبر نیست.</p>
          )}
          {postalCodeApiError && (
            <p className="mt-2 text-xs text-destructive" role="alert">
              {postalCodeApiError}
            </p>
          )}
          {!showPostalCodeError &&
            !postalCodeApiError &&
            !address &&
            (addressLoading ? (
              <p className="mt-2 text-xs text-muted-foreground">در حال جستجو...</p>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">
                کد پستی ۱۰ رقمی خود را وارد کنید.
              </p>
            ))}
          {address && !addressLoading && (
            <p className="mt-2 text-xs text-muted-foreground">آدرس: {address}</p>
          )}
          {address && !addressLoading && (
            <Collapsible open={extraOpen} onOpenChange={setExtraOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="mt-8 h-4 w-full justify-between bg-muted px-0 py-0 text-xs text-muted-foreground"
                >
                  توضیحات تکمیلی آدرس
                  {extraOpen ? (
                    <ChevronDown className="h-4 w-4 stroke-1" />
                  ) : (
                    <ChevronRight className="h-4 w-4 rotate-180 stroke-1" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div>
                  <Label className="sr-only text-sm font-medium text-foreground">
                    توضیحات تکمیلی آدرس
                  </Label>
                  <Textarea
                    placeholder="توضیحات را اینجا وارد کنید..."
                    value={addressExtra}
                    onChange={(e) => setAddressExtra(e.target.value)}
                    className="mt-1 min-h-[80px] bg-muted"
                    dir="rtl"
                  />
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>

        <div>
          <Label htmlFor="home-phone" className="text-sm font-medium text-foreground">
            شماره تلفن ثابت (اختیاری)
          </Label>
          <Input
            id="home-phone"
            type="tel"
            inputMode="tel"
            placeholder="۰۲۱۴۵۶۷۸۹۰۱"
            value={homePhone}
            onChange={(e) => setHomePhone(digitsOnly(e.target.value).slice(0, 11))}
            className="mt-1 h-10"
            dir="rtl"
          />
        </div>

        {submitError && (
          <div className="text-sm text-destructive" role="alert">
            {submitError}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="mt-auto h-12 w-full"
          disabled={!isPostalCodeValid || !address || addressLoading || isSubmitting}
        >
          {isSubmitting ? <Spinner className="h-4 w-4" /> : "مرحله بعد"}
        </Button>
      </form>
    </div>
  );
}

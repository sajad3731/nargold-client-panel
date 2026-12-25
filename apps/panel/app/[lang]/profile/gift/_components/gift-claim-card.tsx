"use client";

import React, { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Clipboard } from "lucide-react";
import { toast } from "sonner";

import {
  dispatchApiError,
  getMarketingSearchGiftCodePayoutsQueryKey,
  useMarketingClaimGiftCode,
} from "@nargold/data";
import { useLanguage } from "@nargold/i18n";
import { Button, cn, Input, Spinner } from "@nargold/uikit";

import { useProfileUser } from "@/components/profile";
import { API_PATH, useInvalidatePaths } from "@/lib/api";
import { getGenericApiErrorMessage } from "@/lib/api/generic-message";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";

import { GiftDecoration } from "./gift-decoration";

interface GiftClaimCardProps {
  /** Claiming is gated behind KYC; the page shows the verification sheet instead. */
  disabled?: boolean;
}

export function GiftClaimCard({ disabled = false }: GiftClaimCardProps) {
  const { userUuid } = useProfileUser();
  const { locale } = useLanguage();
  const queryClient = useQueryClient();
  const invalidatePaths = useInvalidatePaths();

  const [code, setCode] = useState("");
  const [inputError, setInputError] = useState("");

  // The envelope is surfaced inline (under the field) rather than as a toast:
  // every failure here is about the code the user just typed. TOAST-typed
  // errors are left to the global QueryClient handler — except it is muted for
  // this mutation, so route them inline too rather than swallowing them.
  const { mutate, isPending } = useMarketingClaimGiftCode(SUPPRESS_ERROR_TOAST);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setCode(text.trim());
        setInputError("");
      }
    } catch {
      toast.error("امکان خواندن کلیپ‌بورد وجود ندارد.");
    }
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmed = code.trim();
    if (!trimmed || !userUuid) return;

    mutate(
      { userUuid, data: { code: trimmed } },
      {
        onSuccess: () => {
          toast.success("هدیه شما دریافت شد.");
          setCode("");
          setInputError("");
          void queryClient.invalidateQueries({
            queryKey: getMarketingSearchGiftCodePayoutsQueryKey(userUuid),
          });
          // The claim credits the wallet, so the payouts list is not the only
          // stale read — every ledger query is.
          void invalidatePaths([...API_PATH.LEDGER]);
        },
        onError: (error) => {
          const fallback = getGenericApiErrorMessage(locale);
          const showInline = (message: string) => setInputError(message);
          dispatchApiError(error, locale, fallback, {
            toast: showInline,
            alert: showInline,
            validation: showInline,
            action: showInline,
            fallback: showInline,
          });
        },
      },
    );
  }, [code, userUuid, mutate, queryClient, invalidatePaths, locale]);

  const isSubmitDisabled = disabled || isPending || code.trim() === "";

  return (
    // Mobile drops the card chrome and the illustration entirely — the design
    // there is a plain form on the page background.
    <section className="relative w-full overflow-hidden sm:rounded-xl sm:border sm:border-muted sm:bg-background sm:px-6 sm:py-8 lg:h-[278px]">
      <GiftDecoration />

      <div className="relative z-10 flex flex-col items-start gap-4 sm:gap-8">
        <div className="flex w-full flex-col items-start gap-2 text-right sm:w-[345px]">
          <h1 className="text-base leading-6 font-bold text-foreground">دریافت هدیه</h1>
          <p className="hidden w-full text-xs leading-4 font-normal text-muted-foreground sm:block">
            کد هدیه دریافتی خود را در کادر زیر وارد کنید
          </p>
        </div>

        <div className="flex w-full flex-col gap-4 sm:w-[344px]">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="profile-gift-code-input"
              className="text-sm leading-5 font-medium text-foreground"
            >
              <span className="sm:hidden">کد هدیه را وارد کنید</span>
              <span className="hidden sm:inline">کد هدیه</span>
            </label>

            <div
              className={cn(
                "flex h-10 items-center gap-2 overflow-hidden rounded-md border bg-background pl-3",
                inputError ? "border-destructive" : "border-input",
              )}
            >
              <Input
                id="profile-gift-code-input"
                value={code}
                disabled={disabled || isPending}
                onChange={(event) => {
                  setCode(event.target.value);
                  setInputError("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !isSubmitDisabled) handleSubmit();
                }}
                aria-invalid={Boolean(inputError)}
                aria-describedby={inputError ? "profile-gift-code-error" : undefined}
                autoComplete="off"
                className="h-full border-none! bg-transparent p-0! pr-3! text-sm! shadow-none! outline-none! focus-visible:ring-0!"
              />
              <button
                type="button"
                aria-label="جای‌گذاری از کلیپ‌بورد"
                className="shrink-0 text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
                disabled={disabled || isPending}
                onClick={handlePaste}
              >
                <Clipboard className="size-4" />
              </button>
            </div>

            {!!inputError && (
              <p
                id="profile-gift-code-error"
                role="alert"
                className="text-xs font-medium text-destructive"
              >
                {inputError}
              </p>
            )}
          </div>

          <Button
            className="h-11 w-full rounded-lg text-sm font-medium"
            disabled={isSubmitDisabled}
            onClick={handleSubmit}
          >
            {isPending ? <Spinner /> : "دریافت هدیه"}
          </Button>
        </div>
      </div>
    </section>
  );
}

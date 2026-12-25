"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, X } from "lucide-react";

import {
  KYCAssessStatusType,
  KYCLevelType,
  useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized,
} from "@nargold/data";
import { Button, Spinner } from "@nargold/uikit";

import { ThemedImage } from "@/app/[lang]/_components/themed-image";
import { useProfileUser } from "@/components/profile";
import { useVerificationLeave } from "@/components/verification/verification-leave-guard";
import {
  getOnboardingFiatDepositBullet,
  getOnboardingFiatWithdrawBullet,
  type OnboardingLimitBullet,
} from "@/lib/kyc/limitation-copy";

const POSTAL = "/verification/level2/postal";
const NATIONAL_CARD = "/verification/level2/national-card";
const PERSONAL_IMAGE = "/verification/level2/personal-image";
const RESULT = "/verification/level2/result";

/** A document step needs action when it hasn't been submitted yet or was rejected. */
function needsAction(status: KYCAssessStatusType | null | undefined): boolean {
  return status == null || status === KYCAssessStatusType.REJECTED;
}

/**
 * Resolve which step a returning user should resume at, based on their KYC
 * state, or `null` to stay on the onboarding intro (a brand-new user who hasn't
 * started anything yet). Steps in flow order: postal -> national-card ->
 * personal-image -> result.
 */
function resolveResumeStep(
  hasAddress: boolean,
  nationalCard: KYCAssessStatusType | null | undefined,
  consentDocument: KYCAssessStatusType | null | undefined,
): string | null {
  // Brand-new user (nothing done): show the onboarding intro.
  if (!hasAddress && nationalCard == null && consentDocument == null) {
    return null;
  }
  // Otherwise send them to the first step that still needs action.
  if (!hasAddress) return POSTAL;
  if (needsAction(nationalCard)) return NATIONAL_CARD;
  if (needsAction(consentDocument)) return PERSONAL_IMAGE;
  // Both documents already submitted/approved -> show the (under review) result.
  return RESULT;
}

function LimitBullet({ prefix, emphasis, suffix }: OnboardingLimitBullet) {
  return (
    <div className="flex items-center gap-2">
      <CircleCheck className="h-5 w-5 fill-green-500 text-background" />
      <p className="flex gap-1 text-xs text-foreground">
        {prefix}
        <span className="font-bold">{emphasis}</span>
        {suffix}
      </p>
    </div>
  );
}

export default function VerificationLevel2OnboardingPage() {
  const router = useRouter();
  const { kycInfo, apiUser, isLoading } = useProfileUser();
  const { requestLeave } = useVerificationLeave();
  const {
    data: configsData,
    isLoading: isLoadingConfigs,
    isError: isConfigsError,
  } = useApiRouterTypeFIATGetKycLimitationConfigsPublicNormalized();

  const ready = !isLoading && Boolean(apiUser);

  const resumeStep = ready
    ? resolveResumeStep(
        Boolean(kycInfo?.address),
        kycInfo?.national_card_assess_type,
        kycInfo?.consent_document_assess_type,
      )
    : null;

  // Auto-route returning users to the step they need.
  useEffect(() => {
    if (ready && resumeStep) {
      router.replace(resumeStep);
    }
  }, [ready, resumeStep, router]);

  const handleStart = () => {
    if (kycInfo?.address) {
      router.push("/verification/level2/national-card");
    } else {
      router.push("/verification/level2/postal");
    }
  };

  const levelTwo = configsData?.data?.[KYCLevelType.TWO];
  const depositBullet = getOnboardingFiatDepositBullet(
    levelTwo?.fiat_maximum_deposit_amount_24h_irt,
  );
  const withdrawBullet = getOnboardingFiatWithdrawBullet(
    levelTwo?.fiat_maximum_withdraw_amount_24h_irt,
  );

  // Wait for user data, configs (unless they failed — then use hardcoded
  // fallbacks), or while redirecting a returning user to their step.
  if (!ready || resumeStep || (isLoadingConfigs && !isConfigsError)) {
    return (
      <div className="flex h-full items-center justify-center" dir="rtl">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col md:h-[600px]" dir="rtl">
      <Button variant="ghost" size="sm" className="mb-6 max-w-max" onClick={requestLeave}>
        <X className="h-4 w-4" />
        لغو فرایند
      </Button>
      <p className="text-xs text-muted-foreground">به نارگلد خوش آمدید!</p>
      <h6 className="mt-1 mb-4 text-xl font-bold text-foreground">با احراز هویت سطح 2</h6>
      <div className="mb-6 flex flex-col gap-4">
        <LimitBullet {...depositBullet} />
        <LimitBullet {...withdrawBullet} />

        {/* Crypto withdraw is not a product surface yet.
        <LimitBullet
          prefix="تا"
          emphasis="300 میلیون تومان"
          suffix="برداشت رمز ارزی کنید!"
        /> */}
      </div>

      <Button size="lg" className="z-10 mt-auto h-12 w-full" onClick={handleStart}>
        شروع مراحل
      </Button>

      <ThemedImage
        src="/assets/images/verification/level2/onboarding.webp"
        className="absolute bottom-0 left-0 z-0 md:rounded-b-3xl"
        alt="onboarding"
        width={419}
        height={419}
      />
    </div>
  );
}

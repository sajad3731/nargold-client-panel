"use client";

/**
 * Forgot Password Page
 * Step 1 (request) and step 2 (new-password) are code-split so only the
 * active step's InputOTP / PasswordInput graph loads initially.
 */
import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";

import { cn, Skeleton } from "@nargold/uikit";

import {
  clearAllForgotPasswordData,
  getForgotPasswordNewPasswordStep,
  isForgotPasswordSignatureExpired,
} from "@/lib/auth/forgot-password-storage";

const stepSkeleton = (
  <div className="flex h-full flex-col space-y-6" dir="rtl">
    <Skeleton className="h-8 w-20" />
    <div className="space-y-2">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-4 w-72" />
    </div>
    <div className="flex flex-col gap-4">
      <Skeleton className="h-10 w-full" />
      <div className="flex w-full flex-row-reverse gap-0">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton
            key={i}
            className={cn(
              "h-12 flex-1 animate-pulse border bg-muted",
              i === 0 && "rounded-l-md rounded-r-none",
              i === 5 && "rounded-l-none rounded-r-md",
              i !== 0 && i !== 5 && "rounded-none",
            )}
          />
        ))}
      </div>
      <Skeleton className="h-12 w-full" />
    </div>
  </div>
);

const ForgotPasswordRequestStep = dynamic(
  () =>
    import("./_components/forgot-password-request-step").then((m) => ({
      default: m.ForgotPasswordRequestStep,
    })),
  {
    ssr: false,
    loading: () => stepSkeleton,
  },
);

const ForgotPasswordNewPasswordForm = dynamic(
  () =>
    import("./_components/forgot-password-new-password-form").then((m) => ({
      default: m.ForgotPasswordNewPasswordForm,
    })),
  {
    ssr: false,
    loading: () => <div className="h-64 w-full animate-pulse rounded-md bg-muted" />,
  },
);

type Step = "request" | "new-password";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("request");
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    const newPasswordData = getForgotPasswordNewPasswordStep();
    const hasValidSignature =
      !!newPasswordData?.phoneNumber &&
      !!newPasswordData?.signature &&
      !isForgotPasswordSignatureExpired();

    if (hasValidSignature) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resume the new-password step from sessionStorage after hydration
      setStep("new-password");
    }
    setIsHydrating(false);
  }, []);

  const handleVerified = useCallback(() => {
    setStep("new-password");
  }, []);

  const handleBackFromNewPassword = useCallback(() => {
    clearAllForgotPasswordData();
    setStep("request");
  }, []);

  if (isHydrating) {
    return stepSkeleton;
  }

  if (step === "new-password") {
    return (
      <ForgotPasswordNewPasswordForm
        onBack={handleBackFromNewPassword}
        stepData={getForgotPasswordNewPasswordStep()}
      />
    );
  }

  return <ForgotPasswordRequestStep onVerified={handleVerified} />;
}

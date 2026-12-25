"use client";

/**
 * Sign Up Page
 * Flow: form (send-totp) → OTP (register) → TOTP (create-totp → verify-totp).
 * OTP step is code-split so InputOTP / register APIs load only after form success.
 */
import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { Button } from "@nargold/uikit";

import { SignupForm } from "@/components/auth/signup-form";
import { clearSignupOtpData, getSignupOtpData } from "@/lib/auth/signup-otp-storage";

const SignupOtpInput = dynamic(
  () =>
    import("@/components/auth/signup-otp-input").then((m) => ({
      default: m.SignupOtpInput,
    })),
  {
    ssr: false,
    loading: () => <div className="h-48 w-full animate-pulse rounded-md bg-muted" />,
  },
);

export default function SignupPage() {
  const router = useRouter();

  const [step, setStep] = useState<"form" | "otp" | "totp">("form");

  useEffect(() => {
    const otpData = getSignupOtpData();
    if (otpData) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resume the OTP step from sessionStorage after hydration
      setStep("otp");
    }
  }, []);

  useEffect(() => {
    router.prefetch("/signin");
    router.prefetch("/verification/level1/info");
  }, [router]);

  const handleSignupSuccess = useCallback(() => {
    setStep("otp");
  }, []);

  const handleOtpBack = useCallback(() => {
    clearSignupOtpData();
    setStep("form");
  }, []);

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        {step === "form" ? (
          <>
            <div className="flex flex-col">
              <h6 className="text-xl font-bold">ثبت نام</h6>
              <p className="text-xs text-muted-foreground">به نارگلد خوش آمدید!</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/signin")}
              className="w-16"
            >
              ورود
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (step === "totp") {
                setStep("otp");
              } else {
                handleOtpBack();
              }
            }}
            className="gap-1"
          >
            <ChevronRight className="h-4 w-4 stroke-1" />
            بازگشت
          </Button>
        )}
      </div>

      {step === "form" && <SignupForm onSuccess={handleSignupSuccess} />}

      {step === "otp" && <SignupOtpInput onBack={handleOtpBack} />}
    </div>
  );
}

"use client";

/**
 * Sign In Page
 * User login with phone number and password
 * Uses POST /api/v1/auth/login via @nargold/data
 * 2FA / OTP step is code-split and only loaded after credentials succeed.
 * Biometric (app WebView) and passkey (web) sign-in sit in the bottom bar and
 * share the post-login path with password sign-in.
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Info } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import {
  useApiRouterTypeAUTHENTICATIONGetSecurityAlert,
  useApiRouterTypeAUTHENTICATIONUserLogin,
  type UserLoginOutputDTOV1,
} from "@nargold/data";
import {
  Alert,
  AlertDescription,
  Button,
  cn,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  PasswordInput,
  Spinner,
  useIsClient,
} from "@nargold/uikit";

import { FormErrorAlert } from "@/components/api-error";
import { useApiFormError } from "@/lib/api/use-api-form-error";
import { mobileBridge, useAuthStore } from "@/lib/auth";
import { normalizeIranianMobileInput } from "@/lib/auth/flow-utils";
import { useBiometric } from "@/lib/native";
import { markPasskeyNudgePending } from "@/lib/passkey";

import { BiometricLoginButton } from "../_components/biometric-login-button";
import { PasskeyLoginButton } from "../_components/passkey-login-button";

interface SigninFormData {
  phoneNumber: string;
  password: string;
}

type SigninStep = "signin" | "verify-2fa";

const Signin2faStep = dynamic(
  () =>
    import("./_components/signin-2fa-step").then((m) => ({
      default: m.Signin2faStep,
    })),
  {
    ssr: false,
    loading: () => <div className="h-64 w-full animate-pulse rounded-md bg-muted" />,
  },
);

export default function SigninPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<SigninStep>("signin");
  const [twoFaTempToken, setTwoFaTempToken] = useState<string | null>(null);
  const [twoFaPhoneNumber, setTwoFaPhoneNumber] = useState<string | null>(null);
  const [credentialAlert, setCredentialAlert] = useState<string | null>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const isClient = useIsClient();
  const {
    isNativeApp,
    isLoading: isBiometricLoading,
    isSupported: isBiometricSupported,
    isEnabled: isBiometricEnabled,
    credential: biometricCredential,
  } = useBiometric();
  const canBiometricLogin =
    isBiometricSupported && isBiometricEnabled && biometricCredential !== null;
  const completeLogin = useAuthStore((s) => s.completeLogin);
  const setPostAuthRedirect = useAuthStore((s) => s.setPostAuthRedirect);

  const loginMutation = useApiRouterTypeAUTHENTICATIONUserLogin();
  const { data: securityAlertResponse } = useApiRouterTypeAUTHENTICATIONGetSecurityAlert();

  const searchParams = useSearchParams();

  useEffect(() => {
    router.prefetch("/signup");
    router.prefetch("/forgot-password");
    router.prefetch("/verification/level1/info");
  }, [router]);

  // The website focuses the phone field on arrival. Inside the app, wait until
  // biometric login has either started or been ruled out — focusing earlier
  // raises the keyboard under the system prompt. `isClient` skips the
  // hydration render, where the shell flag is still the server value.
  useEffect(() => {
    if (!isClient || step !== "signin") return;
    if (isNativeApp && (isBiometricLoading || canBiometricLogin)) return;
    phoneInputRef.current?.focus();
  }, [canBiometricLogin, isBiometricLoading, isClient, isNativeApp, step]);

  const passwordSchema = z
    .string()
    .min(8, "رمز عبور باید حداقل 8 کاراکتر باشد")
    .regex(/[A-Z]/, "رمز عبور باید حداقل یک حرف بزرگ انگلیسی باشد")
    .regex(/[a-z]/, "رمز عبور باید حداقل یک حرف کوچک انگلیسی باشد")
    .regex(/\d/, "رمز عبور باید حداقل یک عدد باشد")
    .refine((val) => !/[آ-ی]/.test(val), "استفاده از حروف فارسی در رمز عبور مجاز نیست")
    .regex(/[!@#$%?&*]/, "رمز عبور باید حداقل دارای یک کاراکتر ویژه (مثلا: !@#$%؟&*) باشد");

  const signinSchema = z.object({
    phoneNumber: z
      .string()
      .min(1, "شماره موبایل اجباری است")
      .regex(/^09\d{9}$/, "شماره موبایل را به صورت صحیح وارد کنید."),
    password: passwordSchema,
  });

  const form = useForm<SigninFormData>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      phoneNumber: "",
      password: "",
    },
    mode: "onChange",
  });

  const apiError = useApiFormError(form, { alertTitle: "خطای ورود!" });

  const password = useWatch({ control: form.control, name: "password" });
  const phoneNumber = useWatch({ control: form.control, name: "phoneNumber" });

  const handlePhoneChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, onChange: (value: string) => void) => {
      onChange(normalizeIranianMobileInput(e.target.value));
    },
    [],
  );

  /**
   * Shared by password, biometric and passkey login. No refresh token means the
   * account wants a 2FA code; `phone` is empty for biometric and passkey, which
   * never ask for it.
   */
  const completeSignin = useCallback(
    async (resData: UserLoginOutputDTOV1, phone: string) => {
      if (!resData.refresh_token) {
        setTwoFaTempToken(resData.access_token);
        setTwoFaPhoneNumber(phone);
        setStep("verify-2fa");
        return;
      }

      const redirect = searchParams.get("redirect");
      const isSafeToRedirect = redirect ? redirect.startsWith("/") : false;

      setPostAuthRedirect(isSafeToRedirect ? redirect : null);

      await mobileBridge.storeTokens({
        userUuid: resData.user_uuid ?? "",
        accessToken: resData.access_token,
        refreshToken: resData.refresh_token,
      });
      completeLogin({
        id: resData.user_uuid ?? "",
        phoneNumber: phone,
        createdAt: Date.now(),
      });

      router.push("/verification/level1/info");
    },
    [completeLogin, router, searchParams, setPostAuthRedirect],
  );

  const submitSignin = async (data: SigninFormData) => {
    apiError.clearAlert();
    setCredentialAlert(null);
    try {
      const response = await loginMutation.mutateAsync({
        data: {
          phone_number: data.phoneNumber,
          password: data.password,
        },
      });
      // Only a password sign-in earns the "set up a passkey" nudge on the
      // landing page; passkey and biometric logins do not.
      markPasskeyNudgePending();
      await completeSignin(response.data, data.phoneNumber);
    } catch (error) {
      apiError.handleError(error);
    }
  };

  const handleCredentialLogin = useCallback(
    (resData: UserLoginOutputDTOV1) => {
      setCredentialAlert(null);
      void completeSignin(resData, "");
    },
    [completeSignin],
  );

  const handleCredentialError = useCallback(
    (message: string) => {
      apiError.clearAlert();
      setCredentialAlert(message);
    },
    [apiError],
  );

  const focusPhoneInput = useCallback(() => {
    phoneInputRef.current?.focus();
  }, []);

  const handleBackFrom2fa = useCallback(() => {
    setStep("signin");
    setTwoFaTempToken(null);
    setTwoFaPhoneNumber(null);
  }, []);

  const isFormValid =
    phoneNumber.length === 11 &&
    phoneNumber.startsWith("09") &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[!@#$%?&*]/.test(password);
  const securityAlertMessage =
    securityAlertResponse?.data?.message ?? "مطمئن شوید در آدرس example.com هستید.";

  if (step === "verify-2fa" && twoFaTempToken !== null && twoFaPhoneNumber !== null) {
    return (
      <Signin2faStep
        tempToken={twoFaTempToken}
        phoneNumber={twoFaPhoneNumber}
        onBack={handleBackFrom2fa}
      />
    );
  }

  return (
    <div className="flex h-full flex-col space-y-6">
      <div className="flex items-center justify-between">
        <h6 className="text-xl font-bold">ورود</h6>
        <Button variant="outline" size="sm" onClick={() => router.push("/signup")}>
          ثبت نام
        </Button>
      </div>

      <FormErrorAlert
        alert={
          apiError.alert ??
          (credentialAlert === null ? null : { title: "خطای ورود!", message: credentialAlert })
        }
      />

      <Form {...form}>
        <form
          onSubmit={(event) => void form.handleSubmit(submitSignin)(event)}
          className="space-y-6"
        >
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel htmlFor="phoneNumber">شماره موبایل</FormLabel>
                <FormControl id="phoneNumber">
                  <Input
                    {...field}
                    ref={phoneInputRef}
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    placeholder="09xxxxxxxx"
                    className=""
                    dir="rtl"
                    maxLength={11}
                    onChange={(e) => handlePhoneChange(e, field.onChange)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel htmlFor="password">رمز عبور</FormLabel>
                <FormControl id="password">
                  <div className="relative">
                    <PasswordInput
                      {...field}
                      showPassword={showPassword}
                      placeholder="رمز عبور خود را اینجا وارد کنید."
                      className={cn("h-10")}
                      style={
                        !showPassword && password
                          ? {
                              fontFamily: "monospace",
                              letterSpacing: "0.1em",
                            }
                          : undefined
                      }
                      checkEnglishKeyboard
                      locale="fa"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute end-3 top-2 text-xs text-primary hover:underline"
                    >
                      {showPassword ? (
                        <EyeOff strokeWidth={1} className="h-6 w-6" />
                      ) : (
                        <Eye strokeWidth={1} className="h-6 w-6" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="fixed right-0 bottom-0 left-0 z-10 mb-0 bg-background p-4 lg:static lg:mb-[inherit] lg:p-0">
            <BiometricLoginButton
              onLoginResponse={handleCredentialLogin}
              onError={handleCredentialError}
            />
            <Button
              type="submit"
              size="lg"
              className="h-12 w-full bg-brand text-base font-semibold text-amber-950 hover:bg-amber-400"
              disabled={!isFormValid || loginMutation.isPending}
            >
              {loginMutation.isPending ? <Spinner className="mr-2 h-4 w-4" /> : "ورود"}
            </Button>
            <PasskeyLoginButton
              onNoHintContinue={focusPhoneInput}
              onLoginResponse={handleCredentialLogin}
              onError={handleCredentialError}
            />
          </div>
          <div className="text-center text-xs">
            <span className="text-muted-foreground">رمز عبور خود را فراموش کرده‌اید؟</span>
            <Button
              variant="link"
              size="sm"
              onClick={() => router.push("/forgot-password")}
              className="font-medium text-primary hover:underline"
              type="button"
            >
              بازیابی رمز عبور
            </Button>
          </div>
        </form>
      </Form>
      <Alert variant="info" dir="rtl" className="mt-auto flex items-center gap-2">
        <Info className="h-4 w-4" />
        <AlertDescription>{securityAlertMessage}</AlertDescription>
      </Alert>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronLeft,
  CircleAlert,
  CircleCheck,
  Eye,
  EyeOff,
  Fingerprint,
  History,
  KeyRound,
  LockKeyhole,
  ScanFace,
  ShieldCheck,
  ShieldPlus,
  TabletSmartphone,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  ActivationStatusType,
  getApiErrorMessage,
  getApiRouterTypeUSERGetUserQueryKey,
  useApiRouterTypeAUTHENTICATIONDisable2fa,
} from "@nargold/data";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  cn,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Label,
  PasswordInput,
  Spinner,
} from "@nargold/uikit";
import { digitsOnly, REGEXP_LOCALIZED_DIGITS } from "@nargold/utils";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useProfileUser } from "@/components/profile";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { useBiometric } from "@/lib/native";
import { passkeyMessages, usePasskeyAvailability, usePasskeys } from "@/lib/passkey";

import { BiometricDisableSheet } from "./_components/biometric-disable-sheet";

interface SecurityItem {
  key: string;
  title: string;
  href: string;
  icon: LucideIcon;
}

const SECURITY_ITEMS: ReadonlyArray<SecurityItem> = [
  {
    key: "two-factor",
    title: "ورود دو عاملی",
    href: "/profile/security/two-factor",
    icon: ShieldPlus,
  },
  {
    key: "change-password",
    title: "تغییر رمز عبور",
    href: "/profile/security/change-password",
    icon: LockKeyhole,
  },
  {
    key: "activity",
    title: "تاریخچه فعالیت‌ها",
    href: "/profile/security/activity",
    icon: History,
  },
  {
    key: "sessions",
    title: "دستگاه‌های متصل",
    href: "/profile/security/sessions",
    icon: TabletSmartphone,
  },
];

export default function ProfileSecurityPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { apiUser, isLoading, userUuid } = useProfileUser();
  const is2FAActive = apiUser?.two_factor_status === ActivationStatusType.ACTIVE;
  const disable2fa = useApiRouterTypeAUTHENTICATIONDisable2fa(SUPPRESS_ERROR_TOAST);

  const [isDisableModalOpen, setIsDisableModalOpen] = useState(false);
  const [disableStep, setDisableStep] = useState<"ask" | "credentials">("ask");
  const [disablePassword, setDisablePassword] = useState("");
  const [disableOtp, setDisableOtp] = useState("");
  const [disableError, setDisableError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const isDisablePending = disable2fa.isPending;

  // Biometric login is app-only: `isSupported` is false in a browser, which
  // keeps the row off the website.
  const {
    isSupported: isBiometricSupported,
    isLoading: isBiometricLoading,
    isEnabled: isBiometricEnabled,
    capability: biometricCapability,
    copy: biometricCopy,
    credential: biometricCredential,
    invalidate: invalidateBiometric,
  } = useBiometric(userUuid);
  const [isBiometricSheetOpen, setIsBiometricSheetOpen] = useState(false);

  // Passkeys are web-only and fail closed on the toggle; the active/activate
  // chip waits for the list so it never flashes the wrong state.
  const { isAvailable: isPasskeyAvailable } = usePasskeyAvailability();
  const { items: passkeyItems, list: passkeyList } = usePasskeys(
    isPasskeyAvailable ? userUuid : null,
  );
  const isPasskeyStatusUnknown = passkeyList.isLoading || passkeyList.isError;

  useEffect(() => {
    router.prefetch("/profile/security/change-password");
    router.prefetch("/profile/security/activity");
    router.prefetch("/profile/security/sessions");
    router.prefetch("/profile/security/two-factor");
  }, [router]);

  useEffect(() => {
    if (isBiometricSupported) router.prefetch("/profile/security/biometric");
  }, [isBiometricSupported, router]);

  useEffect(() => {
    if (isPasskeyAvailable) router.prefetch("/profile/security/passkeys");
  }, [isPasskeyAvailable, router]);

  // Order: two-factor, biometric (app) or passkey (web), then the
  // always-present items. The two never show together: passkeys are hidden
  // inside the app WebView.
  const securityItems = useMemo<ReadonlyArray<SecurityItem>>(() => {
    const extra: SecurityItem[] = [];
    if (!isBiometricLoading && isBiometricSupported) {
      extra.push({
        key: "biometric",
        title: biometricCopy.menuTitle,
        href: "/profile/security/biometric",
        icon: biometricCapability.kind === "face" ? ScanFace : Fingerprint,
      });
    }
    if (isPasskeyAvailable) {
      extra.push({
        key: "passkey",
        title: passkeyMessages.menuTitle,
        href: "/profile/security/passkeys",
        icon: KeyRound,
      });
    }
    if (extra.length === 0) return SECURITY_ITEMS;
    return [...SECURITY_ITEMS.slice(0, 1), ...extra, ...SECURITY_ITEMS.slice(1)];
  }, [
    biometricCapability.kind,
    biometricCopy.menuTitle,
    isBiometricLoading,
    isBiometricSupported,
    isPasskeyAvailable,
  ]);

  const handleBiometricDisabled = useCallback(() => {
    invalidateBiometric();
    toast.success(biometricCopy.disabledToast);
  }, [biometricCopy.disabledToast, invalidateBiometric]);

  const handleDisableModalOpenChange = useCallback(
    (open: boolean) => {
      if (!open && isDisablePending) return;
      setIsDisableModalOpen(open);
      if (!open) {
        setDisableStep("ask");
        setDisablePassword("");
        setDisableOtp("");
        setDisableError(null);
      }
    },
    [isDisablePending],
  );

  const handleDisable2FA = useCallback(
    (code?: string) => {
      setDisableError(null);
      const totpCode = code ?? disableOtp;
      if (!userUuid || totpCode.length !== 6 || !disablePassword) return;

      disable2fa.mutate(
        { userUuid, data: { password: disablePassword, totp_code: totpCode } },
        {
          onSuccess: () => {
            void queryClient.invalidateQueries({
              queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
            });
            setIsDisableModalOpen(false);
            setDisableStep("ask");
            setDisablePassword("");
            setDisableOtp("");
            toast.custom(() => (
              <div className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 shadow-lg">
                <CircleCheck className="h-5 w-5 text-green-600" />
                <p className="text-sm font-medium text-green-600">ورود دو عاملی غیرفعال شد.</p>
              </div>
            ));
          },
          onError: (err) => {
            setDisableError(getApiErrorMessage(err, "fa", "خطا در غیرفعال‌سازی."));
          },
        },
      );
    },
    [disable2fa, disableOtp, disablePassword, queryClient, userUuid],
  );

  const open2faDisable = () => {
    setDisableError(null);
    setDisableStep("ask");
    setDisableOtp("");
    setDisablePassword("");
    setIsDisableModalOpen(true);
  };

  return (
    <div
      className="mx-auto flex w-[calc(100vw-32px)] max-w-[686px] flex-col gap-6 py-2 lg:px-4"
      dir="rtl"
    >
      <p className="text-xl font-bold text-foreground">امنیت و رمز عبور</p>

      {/* Navigation items */}
      <nav className="flex flex-col" aria-label="امنیت و رمز عبور">
        {securityItems.map(({ key, title, href, icon: Icon }) =>
          (key === "biometric" && isBiometricEnabled) || (key === "two-factor" && is2FAActive) ? (
            <button
              key={key}
              type="button"
              className="flex w-full items-center gap-3 py-4 text-right"
              onClick={key === "biometric" ? () => setIsBiometricSheetOpen(true) : open2faDisable}
            >
              <Icon className="h-6 w-6 stroke-1 text-muted-foreground" />
              <span className="truncate text-xs font-medium text-foreground">{title}</span>
              <div className="mr-auto flex items-center gap-2">
                {(key === "biometric" || !isLoading) && (
                  <p className="flex items-center gap-2 text-xs font-medium text-green-500">
                    <ShieldCheck className="h-4 w-4" />
                    فعال
                  </p>
                )}
                <ChevronLeft className="h-4 w-4 stroke-1 text-muted-foreground" />
              </div>
            </button>
          ) : (
            <Link key={key} href={href} className={cn("flex items-center gap-3 py-4")}>
              <Icon className="h-6 w-6 stroke-1 text-muted-foreground" />
              <span className="truncate text-xs font-medium text-foreground">{title}</span>
              <div className="mr-auto flex items-center gap-2">
                {key === "two-factor" &&
                  !isLoading &&
                  (is2FAActive ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-green-500">
                      <ShieldCheck className="h-4 w-4" />
                      فعال
                    </p>
                  ) : (
                    <p className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-background">
                      فعال سازی
                    </p>
                  ))}

                {key === "biometric" && (
                  <p className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-background">
                    فعال سازی
                  </p>
                )}

                {key === "passkey" &&
                  !isPasskeyStatusUnknown &&
                  (passkeyItems.length > 0 ? (
                    <p className="flex items-center gap-2 text-xs font-medium text-green-500">
                      <ShieldCheck className="h-4 w-4" />
                      فعال
                    </p>
                  ) : (
                    <p className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-background">
                      فعال سازی
                    </p>
                  ))}

                <ChevronLeft className="h-4 w-4 stroke-1 text-muted-foreground" />
              </div>
            </Link>
          ),
        )}
      </nav>

      {isBiometricSupported && biometricCredential !== null && (
        <BiometricDisableSheet
          open={isBiometricSheetOpen}
          onOpenChange={setIsBiometricSheetOpen}
          copy={biometricCopy}
          userUuid={userUuid}
          credentialUuid={biometricCredential.credentialUuid}
          onDisabled={handleBiometricDisabled}
        />
      )}

      <DrawerOrModal
        open={isDisableModalOpen}
        onOpenChange={handleDisableModalOpenChange}
        title={disableStep === "ask" ? "ورود دو عاملی شما فعال است." : "غیرفعال سازی ورود دو عاملی"}
        dialogContentClassName="max-w-[382px]"
      >
        {disableStep === "ask" ? (
          <div className="space-y-4" dir="rtl">
            <div className="">
              <p className="text-sm text-muted-foreground">
                حساب شما با ورود دو عاملی ایمن شده است.
              </p>
              <p className="text-sm text-muted-foreground">آیا میخواهید آن را غیر فعال کنید؟</p>
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Button
                className="flex-1"
                onClick={() => setIsDisableModalOpen(false)}
                disabled={isDisablePending}
              >
                بازگشت
              </Button>
              <Button
                variant="ghost"
                className="flex-1 text-destructive"
                onClick={() => {
                  setDisableError(null);
                  setDisableStep("credentials");
                }}
                disabled={isDisablePending}
              >
                غیرفعال سازی
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4" dir="rtl">
            <div>
              <Label className="text-sm font-medium">رمز عبور فعلی</Label>
              <div className="relative mt-1">
                <PasswordInput
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                  className="h-10"
                  showPassword={showPassword}
                  checkEnglishKeyboard
                />
                <button
                  type="button"
                  className="absolute end-3 top-2"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label className="text-sm font-medium">کد ورود دو عاملی</Label>
              <InputOTP
                maxLength={6}
                pattern={REGEXP_LOCALIZED_DIGITS}
                className="w-full"
                value={disableOtp}
                onChange={(value) => setDisableOtp(digitsOnly(value).slice(0, 6))}
                onComplete={(value: string) => handleDisable2FA(digitsOnly(value))}
                disabled={isDisablePending}
                pushPasswordManagerStrategy="none"
                name="otp"
              >
                <InputOTPGroup className="flex w-full flex-row-reverse">
                  <InputOTPSlot className="w-full" index={0} />
                  <InputOTPSlot className="w-full" index={1} />
                  <InputOTPSlot className="w-full" index={2} />
                  <InputOTPSlot className="w-full" index={3} />
                  <InputOTPSlot className="w-full" index={4} />
                  <InputOTPSlot className="w-full" index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>

            <Alert dir="rtl" variant="destructive">
              <CircleAlert className="h-4 w-4" />
              <AlertTitle>محدودیت برداشت تا 24 ساعت!</AlertTitle>
              <AlertDescription>
                به دلایل امنیتی با غیرفعال سازی ورود دو عاملی تا مدت 24 ساعت شما قادر به برداشت
                نخواهید بود.
              </AlertDescription>
            </Alert>

            {disableError && <p className="text-sm text-destructive">{disableError}</p>}

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setDisableStep("ask");
                  setDisableOtp("");
                  setDisablePassword("");
                  setDisableError(null);
                }}
                disabled={isDisablePending}
              >
                بازگشت
              </Button>
              <Button
                className="flex-1"
                onClick={() => handleDisable2FA()}
                disabled={!disablePassword || disableOtp.length !== 6 || isDisablePending}
              >
                {isDisablePending ? <Spinner className="h-4 w-4" /> : "غیرفعال‌سازی"}
              </Button>
            </div>
          </div>
        )}
      </DrawerOrModal>
    </div>
  );
}

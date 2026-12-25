"use client";

/**
 * Two-step disable flow for biometric login:
 *   1. confirm  — "… فعال است." + بازگشت / غیرفعال سازی
 *   2. password — current password, then a destructive غیرفعال سازی
 *
 * Password check is `POST .../verify-password` with type
 * `revoke_auth_credential`. The returned signature authorises
 * `DELETE .../credentials/{auth_credential_uuid}`. That path is
 * `credentialUuid`, not the public-key hash. A 404 / `AUTH_CREDENTIAL_NOT_FOUND`
 * there means it is already gone, which is the outcome we wanted. Either way
 * the device key is deleted afterwards.
 *
 * Mirrors the 2FA disable flow on the same page so the two read alike.
 */
import React, { useCallback, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import {
  getApiErrorDetail,
  getApiErrorMessage,
  getApiErrorStatus,
  useApiRouterTypeAUTHENTICATIONRevokeAuthCredential,
  useApiRouterTypeAUTHENTICATIONVerifyPassword,
  VerifyPasswordType,
} from "@nargold/data";
import { Button, Label, PasswordInput, Spinner } from "@nargold/uikit";

import { DrawerOrModal } from "@/components/drawer-or-modal";
import { useInvalidateAuthCredentials } from "@/lib/api/invalidation";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import { biometricMessages, removeBiometricCredential, type BiometricCopy } from "@/lib/native";

const m = biometricMessages.common;

const ALREADY_GONE_CODES: ReadonlySet<string> = new Set(["AUTH_CREDENTIAL_NOT_FOUND", "NOT_FOUND"]);

type Step = "confirm" | "password";

interface BiometricDisableSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  copy: BiometricCopy;
  userUuid: string;
  credentialUuid: string;
  /** Called after the server credential and the device key are both gone. */
  onDisabled: () => void;
}

export function BiometricDisableSheet({
  open,
  onOpenChange,
  copy,
  userUuid,
  credentialUuid,
  onDisabled,
}: BiometricDisableSheetProps) {
  const verifyPassword = useApiRouterTypeAUTHENTICATIONVerifyPassword(SUPPRESS_ERROR_TOAST);
  const revokeCredential = useApiRouterTypeAUTHENTICATIONRevokeAuthCredential(SUPPRESS_ERROR_TOAST);
  const invalidateCredentials = useInvalidateAuthCredentials();

  const [step, setStep] = useState<Step>("confirm");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Reset on close (not in an effect) so the sheet never reopens mid-flow.
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next && isPending) return;
      if (!next) {
        setStep("confirm");
        setPassword("");
        setShowPassword(false);
        setError(null);
      }
      onOpenChange(next);
    },
    [isPending, onOpenChange],
  );

  const handleDisable = useCallback(async () => {
    if (!password || !userUuid || !credentialUuid || isPending) return;
    let revoked = false;
    setError(null);
    setIsPending(true);
    try {
      const verified = await verifyPassword.mutateAsync({
        userUuid,
        data: {
          password,
          type: VerifyPasswordType.revoke_auth_credential,
        },
      });

      try {
        await revokeCredential.mutateAsync({
          userUuid,
          authCredentialUuid: credentialUuid,
          data: { signature: verified.data.signature },
        });
      } catch (err) {
        const code = getApiErrorDetail(err)?.code;
        const alreadyGone =
          getApiErrorStatus(err) === 404 || (code !== undefined && ALREADY_GONE_CODES.has(code));
        if (!alreadyGone) throw err;
      }
      revoked = true;
      void invalidateCredentials();

      const removed = await removeBiometricCredential({ userUuid });
      if (!removed) {
        setError(m.saveFailed);
        return;
      }

      onDisabled();
      handleOpenChange(false);
    } catch (err) {
      const code = getApiErrorDetail(err)?.code;
      if (code === "CANNOT_REVOKE_LAST_AUTH_METHOD") {
        setError(m.lastMethod);
      } else if (code === "INVALID_CURRENT_PASSWORD") {
        setError(m.invalidPassword);
      } else {
        setError(getApiErrorMessage(err, "fa", revoked ? m.failed : m.invalidPassword));
      }
    } finally {
      setIsPending(false);
    }
  }, [
    credentialUuid,
    handleOpenChange,
    invalidateCredentials,
    isPending,
    onDisabled,
    password,
    revokeCredential,
    userUuid,
    verifyPassword,
  ]);

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={handleOpenChange}
      title={step === "confirm" ? copy.activeTitle : copy.disableTitle}
      dialogContentClassName="max-w-[382px]"
    >
      {step === "confirm" ? (
        <div className="space-y-6" dir="rtl">
          <p className="text-xs text-foreground">{copy.activeQuestion}</p>
          <div className="flex flex-col gap-2">
            <Button
              className="h-12 w-full text-sm font-medium"
              size="lg"
              onClick={() => handleOpenChange(false)}
              data-attr="profile-security-biometric-btn-cancel-disable"
              id="profile-security-biometric-btn-cancel-disable"
            >
              {m.back}
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="h-12 w-full text-sm font-medium text-destructive"
              onClick={() => {
                setError(null);
                setStep("password");
              }}
              data-attr="profile-security-biometric-btn-start-disable"
              id="profile-security-biometric-btn-start-disable"
            >
              {m.disable}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6" dir="rtl">
          <div>
            <Label className="text-sm font-medium">{m.passwordLabel}</Label>
            <div className="relative mt-2">
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-10"
                showPassword={showPassword}
                checkEnglishKeyboard
                disabled={isPending}
                id="profile-security-biometric-password-input-enter-password"
                data-attr="profile-security-biometric-password-input-enter-password"
              />
              <button
                type="button"
                className="absolute end-3 top-2"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
                aria-label={showPassword ? m.hidePassword : m.showPassword}
                data-attr="profile-security-biometric-password-visibility-btn-toggle-password"
                id="profile-security-biometric-password-visibility-btn-toggle-password"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            variant="destructive"
            className="w-full"
            onClick={handleDisable}
            disabled={!password || isPending}
            data-attr="profile-security-biometric-btn-confirm-disable"
            id="profile-security-biometric-btn-confirm-disable"
          >
            {isPending ? <Spinner className="h-4 w-4" /> : m.disable}
          </Button>
        </div>
      )}
    </DrawerOrModal>
  );
}

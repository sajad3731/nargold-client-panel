"use client";

/**
 * Enable biometric login (fingerprint or face, whichever the device reports).
 *
 * APP-ONLY. The sensor lives behind the native bridge, so in a browser this
 * route has nothing to offer and sends the user back to the security menu —
 * the entry point is hidden there too, so this is only reachable by URL.
 *
 * Flow: password → verify-password → registration/begin → OS prompt (the shell
 * creates a key and signs the challenge) → registration/finish → save
 * `credentialId` (hash of the public key) and `credentialUuid` (server id)
 * on the device.
 */
import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import {
  apiRouterTypeAUTHENTICATIONSearchAuthCredentials,
  CredentialType,
  getApiErrorDetail,
  getApiErrorMessage,
  getApiErrorStatus,
  useApiRouterTypeAUTHENTICATIONBeginBiometricRegistration,
  useApiRouterTypeAUTHENTICATIONFinishBiometricRegistration,
  useApiRouterTypeAUTHENTICATIONRevokeAuthCredential,
  useApiRouterTypeAUTHENTICATIONVerifyPassword,
  VerifyPasswordType,
} from "@nargold/data";
import { Button, Label, PasswordInput, Spinner } from "@nargold/uikit";

import { useProfileUser } from "@/components/profile";
import { useInvalidateAuthCredentials } from "@/lib/api/invalidation";
import { SUPPRESS_ERROR_TOAST } from "@/lib/api/query-client";
import {
  biometricMessages,
  credentialIdFromPublicKey,
  registerBiometricKey,
  removeBiometricCredential,
  saveBiometricCredential,
  useBiometric,
} from "@/lib/native";

import { BiometricScanView } from "../_components/biometric-scan-view";

const m = biometricMessages.common;
const ENABLE_FAILED = m.enableFailed;
const ALREADY_REGISTERED = "AUTH_CREDENTIAL_ALREADY_EXISTS";
const ALREADY_GONE_CODES: ReadonlySet<string> = new Set(["AUTH_CREDENTIAL_NOT_FOUND", "NOT_FOUND"]);

function isAlreadyGone(err: unknown): boolean {
  const code = getApiErrorDetail(err)?.code;
  return getApiErrorStatus(err) === 404 || (code !== undefined && ALREADY_GONE_CODES.has(code));
}

export default function BiometricLoginPage() {
  const router = useRouter();
  const { userUuid } = useProfileUser();
  const { isNativeApp, isSupported, isLoading, capability, copy, isEnabled, invalidate } =
    useBiometric(userUuid);

  const verifyPassword = useApiRouterTypeAUTHENTICATIONVerifyPassword(SUPPRESS_ERROR_TOAST);
  const beginRegistration =
    useApiRouterTypeAUTHENTICATIONBeginBiometricRegistration(SUPPRESS_ERROR_TOAST);
  const finishRegistration =
    useApiRouterTypeAUTHENTICATIONFinishBiometricRegistration(SUPPRESS_ERROR_TOAST);
  const revokeCredential = useApiRouterTypeAUTHENTICATIONRevokeAuthCredential(SUPPRESS_ERROR_TOAST);
  const invalidateCredentials = useInvalidateAuthCredentials();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Nothing to do here on the web, or once it is already on.
  useEffect(() => {
    if (isLoading) return;
    if (!isNativeApp || isEnabled) router.replace("/profile/security");
  }, [isEnabled, isLoading, isNativeApp, router]);

  const handleEnable = useCallback(async () => {
    if (!password || !userUuid || isVerifying || isScanning) return;
    setError(null);
    setIsVerifying(true);

    let proof: string;
    try {
      const verified = await verifyPassword.mutateAsync({
        userUuid,
        data: {
          password,
          type: VerifyPasswordType.register_biometric,
        },
      });
      proof = verified.data.signature;
    } catch (err) {
      setIsVerifying(false);
      setError(getApiErrorMessage(err, "fa", m.invalidPassword));
      return;
    }

    setIsVerifying(false);
    setIsScanning(true);
    let keyCreated = false;
    try {
      // A second pass runs only when the server still has this device's
      // credential (revoke did not clear it, or a previous attempt saved one
      // and then the device key was dropped). One replacement, then stop.
      let registrationProof = proof;
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const started = await beginRegistration.mutateAsync({
          userUuid,
          data: {
            signature: registrationProof,
            ...(capability.deviceUuid ? { device_uuid: capability.deviceUuid } : {}),
          },
        });

        const key = await registerBiometricKey({
          challenge: started.data.challenge,
          userUuid,
        });
        if (!key.ok) {
          // A dismissed prompt is not an error. Anything else may have staged a
          // key the server does not know about — drop it.
          if (!key.cancelled) {
            await removeBiometricCredential({ userUuid });
            setError(key.message);
          }
          return;
        }

        keyCreated = true;

        try {
          const done = await finishRegistration.mutateAsync({
            userUuid,
            data: {
              temp_token: started.data.temp_token,
              public_key: key.publicKey,
              signature: key.signature,
              device_uuid: key.deviceUuid,
              ...(key.algorithm ? { signature_algorithm: key.algorithm } : {}),
            },
          });
          const credentialId = credentialIdFromPublicKey(key.publicKey);

          const saved = await saveBiometricCredential({
            userUuid,
            credentialId,
            credentialUuid: done.data.auth_credential_uuid,
          });
          if (!saved) {
            await removeBiometricCredential({ userUuid });
            setError(ENABLE_FAILED);
            return;
          }

          invalidate();
          void invalidateCredentials();
          toast.success(copy.enabledToast);
          return;
        } catch (err) {
          const canReplace = attempt === 0 && getApiErrorDetail(err)?.code === ALREADY_REGISTERED;
          if (!canReplace) throw err;
          const cleared = await revokeBiometricOnDevice(userUuid, password, key.deviceUuid);
          if (!cleared) throw err;
          const again = await verifyPassword.mutateAsync({
            userUuid,
            data: {
              password,
              type: VerifyPasswordType.register_biometric,
            },
          });
          registrationProof = again.data.signature;
        }
      }
    } catch (err) {
      if (keyCreated) await removeBiometricCredential({ userUuid });
      setError(getApiErrorMessage(err, "fa", ENABLE_FAILED));
    } finally {
      setIsScanning(false);
    }

    async function revokeBiometricOnDevice(
      accountId: string,
      accountPassword: string,
      deviceUuid: string,
    ): Promise<boolean> {
      const listed = await apiRouterTypeAUTHENTICATIONSearchAuthCredentials(accountId, {
        credential_types: [CredentialType.NATIVE_BIOMETRIC],
        device_uuid: deviceUuid,
        include_inactive: true,
      });
      const items = listed.data.items;
      if (items.length === 0) return false;

      for (const item of items) {
        const verified = await verifyPassword.mutateAsync({
          userUuid: accountId,
          data: {
            password: accountPassword,
            type: VerifyPasswordType.revoke_auth_credential,
          },
        });
        try {
          await revokeCredential.mutateAsync({
            userUuid: accountId,
            authCredentialUuid: item.auth_credential_uuid,
            data: { signature: verified.data.signature },
          });
        } catch (err) {
          if (!isAlreadyGone(err)) throw err;
        }
      }
      return true;
    }
  }, [
    beginRegistration,
    capability.deviceUuid,
    copy.enabledToast,
    finishRegistration,
    invalidate,
    invalidateCredentials,
    isScanning,
    isVerifying,
    password,
    revokeCredential,
    userUuid,
    verifyPassword,
  ]);

  if (!isNativeApp || isEnabled) return null;

  return (
    <div
      className="mx-auto flex h-[calc(100dvh-80px)] w-[calc(100vw-32px)] max-w-[686px] flex-col gap-4 py-2 lg:px-4"
      dir="rtl"
    >
      {isScanning ? (
        <BiometricScanView kind={capability.kind} title={copy.scanningTitle} />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            <p className="text-xl font-bold tracking-[-0.6px] text-foreground">
              {copy.enableTitle}
            </p>
            <p className="text-xs text-muted-foreground">{copy.enableHint}</p>
          </div>

          {isLoading && (
            <div className="flex justify-center py-10">
              <Spinner className="h-5 w-5" />
            </div>
          )}
          {!isLoading && !isSupported && (
            <p className="py-10 text-center text-sm text-muted-foreground">{m.unsupported}</p>
          )}
          {!isLoading && isSupported && (
            <>
              <div>
                <Label className="text-sm font-medium">{m.passwordLabel}</Label>
                <div className="relative mt-2">
                  <PasswordInput
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10"
                    showPassword={showPassword}
                    checkEnglishKeyboard
                    disabled={isVerifying}
                    id="profile-security-biometric-enable-input-enter-password"
                    data-attr="profile-security-biometric-enable-input-enter-password"
                  />
                  <button
                    type="button"
                    className="absolute end-3 top-2"
                    onClick={() => setShowPassword((v) => !v)}
                    tabIndex={-1}
                    aria-label={showPassword ? m.hidePassword : m.showPassword}
                    data-attr="profile-security-biometric-enable-btn-toggle-password"
                    id="profile-security-biometric-enable-btn-toggle-password"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <Button
                className="mt-auto h-12 w-full bg-brand text-base font-semibold text-amber-950 hover:bg-amber-400"
                onClick={handleEnable}
                disabled={!password || !userUuid || isVerifying}
                data-attr="profile-security-biometric-enable-btn-activate"
                id="profile-security-biometric-enable-btn-activate"
              >
                {isVerifying ? <Spinner className="h-4 w-4" /> : m.activate}
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Native-shell module.
 *
 * `isNativeApp()` / `useIsNativeApp()` answer "is this page inside the Nargold
 * app WebView?" — the gate for every app-only feature. `useBiometric()` builds
 * on it for biometric login.
 */

export { biometricMessages } from "./messages";
export type { BiometricMessages } from "./messages";

export {
  isNativeApp,
  getNativeAppInfo,
  getNativeBridge,
  hasBiometricKeyMethods,
  waitForNativeBridge,
} from "./native-app";
export type {
  NativeAppInfo,
  NativePlatform,
  NativeBridge,
  BiometricKeyRegistrationRequest,
  BiometricCredentialRef,
  BiometricSignRequest,
  BiometricCredentialQuery,
} from "./native-app";

export { useIsNativeApp, useNativeAppInfo } from "./use-native-app";

export {
  getBiometricCapability,
  getBiometricCopy,
  credentialIdFromPublicKey,
  registerBiometricKey,
  saveBiometricCredential,
  signBiometricChallenge,
  getStoredBiometricCredential,
  removeBiometricCredential,
  BIOMETRIC_UNAVAILABLE,
} from "./biometric";
export type {
  BiometryKind,
  BiometricCapability,
  BiometricCopy,
  BiometricBridgeCode,
  BiometricBridgeFailure,
  BiometricKeyResult,
  BiometricSignResult,
  StoredBiometricCredential,
} from "./biometric";

export { useBiometric, biometricCredentialQueryKey } from "./use-biometric";
export type { UseBiometricResult } from "./use-biometric";

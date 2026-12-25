"use client";

import { useCallback } from "react";

import { API_PATH, useInvalidatePaths } from "./use-invalidate-paths";

/**
 * Registering or revoking a passkey or biometric key changes every credentials
 * search at once: the passkey list, its count in the security menu, and the
 * biometric hook's per-device lookup (each with its own params, so no single
 * key factory covers them).
 */
export function useInvalidateAuthCredentials() {
  const invalidatePaths = useInvalidatePaths();

  return useCallback(() => invalidatePaths([...API_PATH.CREDENTIALS]), [invalidatePaths]);
}

"use client";

import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";

import {
  getApiRouterTypeUSERGetUserQueryKey,
  KYCLevelType,
  useApiRouterTypeUSERGetUser,
} from "@nargold/data";
import { formatPhoneNumberForDisplay } from "@nargold/utils";

import { useAuthStore } from "@/lib/auth";
import { getStoredUserUuid } from "@/lib/auth/mobile-bridge";
import { formatJalaliDate } from "@/lib/datetime/jalali";

/**
 * Returns a callback that invalidates the current user's info query, forcing a
 * refetch. Call this after any verification/KYC mutation so the rest of the app
 * (dashboard alert, KYC cards, verification guard, …) sees the new state
 * instead of a stale snapshot.
 */
export function useInvalidateProfileUser() {
  const queryClient = useQueryClient();
  const authUser = useAuthStore((s) => s.user);

  return useCallback(() => {
    const userUuid = authUser?.id ?? getStoredUserUuid() ?? "";
    return queryClient.invalidateQueries({
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
    });
  }, [queryClient, authUser?.id]);
}

const KYC_LABELS: Record<KYCLevelType, { fa: string; en: string }> = {
  [KYCLevelType.ZEROTH]: { fa: "بدون احراز هویت", en: "No verification" },
  [KYCLevelType.BASIC]: { fa: "پایه", en: "Basic" },
  [KYCLevelType.ONE]: { fa: "سطح یک", en: "Level 1" },
  [KYCLevelType.TWO]: { fa: "سطح دو", en: "Level 2" },
  [KYCLevelType.VIP]: { fa: "سطح ویژه", en: "Level VIP" },
};

/**
 * Centralized hook that returns current user + derived display values.
 * React Query deduplicates the request across consumers, so using this
 * in layout + child pages does not trigger duplicate network calls.
 */
export function useProfileUser() {
  const authUser = useAuthStore((s) => s.user);
  const userUuid = authUser?.id ?? getStoredUserUuid() ?? "";

  const query = useApiRouterTypeUSERGetUser(userUuid, {
    query: {
      queryKey: getApiRouterTypeUSERGetUserQueryKey(userUuid),
      // Profile is mounted in many always-present places (header, dashboard,
      // guards). Cache for 5 minutes and rely on useInvalidateProfileUser after
      // KYC/profile mutations instead of refetching on every remount.
      staleTime: 5 * 60 * 1000,
    },
  });

  const apiUser = query.data?.data;

  const derived = useMemo(() => {
    const fullName =
      [apiUser?.first_name, apiUser?.last_name].filter(Boolean).join(" ") || "اطلاعات کاربری";
    const phoneNumberRaw = apiUser?.phone_number ?? "";
    const phoneNumber = phoneNumberRaw ? formatPhoneNumberForDisplay(phoneNumberRaw) : "—";
    const email = apiUser?.email ?? "";
    const nationalCode = apiUser?.national_code ?? "—";
    const birthday = apiUser?.date_of_birth ? formatJalaliDate(apiUser.date_of_birth) : "—";
    const address = apiUser?.kyc_info?.address ?? "";
    const kycLevel = apiUser?.kyc_level_type ?? KYCLevelType.BASIC;
    // Level 1 is the bar for anything that moves value on the user's behalf
    // (claiming a gift code, …). TWO clears it too — the levels are ordered.
    const hasKycLevelOne = kycLevel === KYCLevelType.ONE || kycLevel === KYCLevelType.TWO;
    const kycLabelFa = KYC_LABELS[kycLevel]?.fa ?? kycLevel;
    const kycLabelEn = KYC_LABELS[kycLevel]?.en ?? "";
    const emailVerificationStatusType = apiUser?.email_verification_status_type;

    return {
      fullName,
      phoneNumber,
      phoneNumberRaw,
      email,
      nationalCode,
      birthday,
      address,
      kycLevel,
      hasKycLevelOne,
      kycLabelFa,
      kycLabelEn,
      emailVerificationStatusType,
      kycInfo: apiUser?.kyc_info,
    };
  }, [apiUser]);

  return {
    userUuid,
    apiUser,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    ...derived,
  };
}

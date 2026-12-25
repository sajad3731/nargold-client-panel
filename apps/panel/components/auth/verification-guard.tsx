"use client";

/**
 * Verification Guard Component
 * Client-side "middleware" that gates the KYC verification flows.
 *
 * Because auth + user data live client-side (localStorage token + React Query),
 * these rules cannot run in Next.js middleware.ts — they run here instead, on top
 * of the AuthGuard that already wraps the (verification) layout.
 *
 * Design principle: every redirect this guard performs EXITS the flow (to `/`
 * or profile/info when the user is on the wrong KYC level). The guard never
 * bounces the user between two in-flow pages — that's what previously broke the
 * back button. Routing a user *into* a specific step is done by the entry points
 * that link into the flow ("redirect from click"), not by this guard.
 *
 * Level 1 flow:
 *  - kyc_level_type must be BASIC, otherwise redirect to /profile/info.
 *  - If a level-1 submission is under review (client-side marker, see
 *    `useKycLevelOneStatus`), the user can't work on the flow -> redirect to
 *    the level-1 result page (which is excluded from the guard, like level 2's).
 *
 * Level 2 flow:
 *  - kyc_level_type must be ONE, otherwise redirect to /profile/info.
 *  - If national_card AND consent_document are both PENDING (under review),
 *    the user can't work on the flow -> redirect to result.
 *  - If national_card is APPROVED, the user can't be on the national-card page
 *    -> exit the flow to `/`.
 *  - If consent_document is APPROVED, the user can't be on the personal-image
 *    page -> exit the flow to `/`.
 */
import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { KYCAssessStatusType, KYCLevelType } from "@nargold/data";
import { Spinner } from "@nargold/uikit";

import { useKycLevelOneStatus } from "@/lib/kyc";

const PROFILE_INFO = "/profile/info";
const LEVEL1_RESULT = "/verification/level1/result";
const NATIONAL_CARD = "/verification/level2/national-card";
const PERSONAL_IMAGE = "/verification/level2/personal-image";
const RESULT = "/verification/level2/result";

/** Default page when exiting the flow. */
const DEFAULT_EXIT = "/";

/**
 * Sentinel returned by resolveRedirect meaning "leave the verification flow".
 */
const EXIT = "__EXIT__";

interface VerificationGuardProps {
  children: React.ReactNode;
  /** Which verification flow this guard protects */
  level: 1 | 2;
}

/** Match a route ignoring the locale prefix (e.g. /fa/... or /en/...). */
function isRoute(pathname: string | null, route: string): boolean {
  if (!pathname) return false;
  return pathname === route || pathname.endsWith(route);
}

/**
 * Resolve where the user should be redirected, or `null` if they're allowed to
 * stay. A return value of `EXIT` means "leave the flow" (always `/`); any other
 * string is a concrete path.
 */
function resolveRedirect(
  level: 1 | 2,
  kycLevel: KYCLevelType,
  nationalCard: KYCAssessStatusType | null | undefined,
  consentDocument: KYCAssessStatusType | null | undefined,
  pathname: string | null,
  levelOnePending: boolean,
  levelOneResultHref: string,
): string | null {
  if (level === 1) {
    // Level 1 is only for BASIC users.
    if (kycLevel !== KYCLevelType.BASIC) return PROFILE_INFO;
    // Submission under review -> nothing to do here.
    if (levelOnePending && !isRoute(pathname, LEVEL1_RESULT)) return levelOneResultHref;
    return null;
  }

  // Level 2 is only for ONE users.
  if (kycLevel !== KYCLevelType.ONE) return PROFILE_INFO;

  // Both documents under review -> nothing to do here.
  if (
    nationalCard === KYCAssessStatusType.PENDING &&
    consentDocument === KYCAssessStatusType.PENDING
  ) {
    return RESULT;
  }

  // An approved document means its step is done: the user must not sit on it.
  // Exit the flow rather than bouncing to another in-flow page.
  if (isRoute(pathname, NATIONAL_CARD) && nationalCard === KYCAssessStatusType.APPROVED) {
    return EXIT;
  }
  if (isRoute(pathname, PERSONAL_IMAGE) && consentDocument === KYCAssessStatusType.APPROVED) {
    return EXIT;
  }

  return null;
}

export function VerificationGuard({ children, level }: VerificationGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { apiUser, kycLevel, kycInfo, isLoading, isPending, hydrated, resultHref } =
    useKycLevelOneStatus();

  // Only evaluate once the user data has loaded and the persisted level-1
  // marker has been read back — before that "pending" is simply unknown.
  const ready = !isLoading && Boolean(apiUser) && hydrated;

  const redirectTo =
    ready &&
    window.location.pathname !== "/verification/level2/result" &&
    window.location.pathname !== LEVEL1_RESULT
      ? resolveRedirect(
          level,
          kycLevel,
          kycInfo?.national_card_assess_type,
          kycInfo?.consent_document_assess_type,
          pathname,
          isPending,
          resultHref,
        )
      : null;

  useEffect(() => {
    if (!redirectTo) return;

    const target = redirectTo === EXIT ? DEFAULT_EXIT : redirectTo;
    // Deferred past this commit's effects on purpose. `VerificationLeaveGuard`
    // (a parent) pushes a history sentinel from its own effect, which runs after
    // this one, and Next treats that external `pushState` as a navigation that
    // discards any `router.replace` still in flight — the redirect would fetch
    // the target and then silently never commit, leaving the spinner up.
    const timer = setTimeout(() => router.replace(target), 0);
    return () => clearTimeout(timer);
  }, [redirectTo, router]);

  // Wait for user data, or while a redirect is pending. Because every redirect
  // here exits the flow, there's no in-flow ping-pong to worry about.
  if (!ready || redirectTo) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background md:h-auto md:min-h-[calc(100dvh-356px)]">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" />
          <p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

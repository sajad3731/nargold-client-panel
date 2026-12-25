import type { ReadonlyURLSearchParams } from "next/navigation";

import {
  clearCookie,
  normalizeReferralCode,
  readCookie,
  readReferralFromSearch,
  REFERRAL_COOKIE,
} from "@nargold/utils";

/**
 * Must match the domain the landing site wrote the cookie with. Mirrors
 * `lib/auth/session-cookie.ts`: an empty CI build-arg behaves like unset.
 */
const rawCookieDomain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN;
const COOKIE_DOMAIN =
  rawCookieDomain === undefined || rawCookieDomain === "" ? undefined : rawCookieDomain;

/**
 * Referral code a visitor arrived with: `?ref=` (canonical), then the older
 * `?referral=`, then the `nargold_ref` cookie the landing site set when the
 * invite link was opened. `null` when none is present or valid.
 */
export function readIncomingReferralCode(
  searchParams: URLSearchParams | ReadonlyURLSearchParams,
): string | null {
  const fromQuery = readReferralFromSearch(new URLSearchParams(searchParams.toString()));
  if (fromQuery !== null) return fromQuery;
  return normalizeReferralCode(readCookie(REFERRAL_COOKIE));
}

/** Drops the captured code once a registration has consumed it. */
export function clearIncomingReferralCode(): void {
  clearCookie(REFERRAL_COOKIE, { domain: COOKIE_DOMAIN });
}

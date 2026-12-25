/**
 * Referral code carried from an invite link (`/?ref=CODE`, or the older
 * `?referral=CODE`) to the panel sign-up form.
 *
 * Landing and panel live on different origins, so storage is not shared. The
 * code is kept in the `nargold_ref` cookie — scoped to the shared parent domain
 * when `NEXT_PUBLIC_COOKIE_DOMAIN` is set, so the panel can read it directly —
 * and, as a belt-and-braces path for browsers that block the cookie, it is also
 * re-attached as `?ref=` on every sign-up link. The panel's `SignupForm` reads
 * both and prefills the invite-code input.
 */
import {
  isSecureContext,
  normalizeReferralCode,
  readCookie,
  readReferralFromSearch,
  REFERRAL_COOKIE,
  writeCookie,
} from "@nargold/utils";

/** A stale code should not attribute a sign-up months later. */
const MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

/** Same-tab change signal; cookies have no native change event at all. */
export const REFERRAL_CHANGE_EVENT = "nargold:referral-change";

/**
 * Mirrors the panel's `NEXT_PUBLIC_COOKIE_DOMAIN` handling: CI passes an empty
 * build-arg when the variable is not configured, which must behave like unset
 * (host-only cookie, fine on localhost where ports share cookies).
 */
const rawCookieDomain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN;
const COOKIE_DOMAIN =
  rawCookieDomain === undefined || rawCookieDomain === "" ? undefined : rawCookieDomain;

/** The stored referral code, or `null` when absent or malformed. */
export function readReferralCode(): string | null {
  return normalizeReferralCode(readCookie(REFERRAL_COOKIE));
}

/** Saves the code from the current URL, if it carries one. Latest link wins. */
export function captureReferralFromUrl(): void {
  if (typeof window === "undefined") return;
  const code = readReferralFromSearch(new URLSearchParams(window.location.search));
  if (code === null) return;
  writeCookie(REFERRAL_COOKIE, code, {
    domain: COOKIE_DOMAIN,
    maxAgeSeconds: MAX_AGE_SECONDS,
    secure: isSecureContext(),
    sameSite: "Lax",
  });
  window.dispatchEvent(new Event(REFERRAL_CHANGE_EVENT));
}

/** Appends `ref=` to `url`'s query when a code is known. */
export function withReferral(url: string, code: string | null): string {
  if (code === null || code === "") return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}ref=${encodeURIComponent(code)}`;
}

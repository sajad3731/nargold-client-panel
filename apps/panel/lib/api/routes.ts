/**
 * Pathname helpers for locale derivation and 401 reconciliation.
 *
 * `fa` (default locale) rewrites in place — no URL prefix; `en` is served under
 * `/en` (see `@nargold/i18n` middleware). The global QueryClient toaster and the
 * route-aware `onUnauthorized` both need to read locale/route from the raw
 * pathname because they run above the React `LanguageProvider`.
 */
import { defaultLocale, locales, type Locale } from "@nargold/i18n";

/** Public (auth) route first segments. A 401 here is an in-form credential error. */
const AUTH_SEGMENTS = ["signin", "signup", "forgot-password"];

function segments(pathname: string): string[] {
  return pathname.split("/").filter(Boolean);
}

/** Locale encoded in a pathname (`/en/...` → `en`, otherwise the default `fa`). */
export function localeFromPathname(pathname: string): Locale {
  const first = segments(pathname)[0];
  return locales.includes(first as Locale) ? (first as Locale) : defaultLocale;
}

/**
 * True for `(auth)` routes (signin/signup/forgot-password), where a 401 is a
 * credential/OTP error to render in-form — NOT session expiry. Everywhere else a
 * 401 means the session expired → logout + redirect. See docs/API_ERRORS.md §1.
 */
export function isAuthRoute(pathname: string): boolean {
  const segs = segments(pathname);
  const rest = locales.includes(segs[0] as Locale) ? segs.slice(1) : segs;
  return AUTH_SEGMENTS.includes(rest[0] ?? "");
}

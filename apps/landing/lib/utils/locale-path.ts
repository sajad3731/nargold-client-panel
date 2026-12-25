import { defaultLocale, type Locale } from "@nargold/i18n";

/**
 * Build a public URL path for the given locale.
 * - `fa` (default): no locale prefix → `/`, `/about`
 * - `en`: always prefixed → `/en`, `/en/about`
 */
export function localePath(locale: Locale, path = ""): string {
  const [pathnamePart, queryPart] = path.split("?");
  const normalized = pathnamePart.replace(/^\/+/, "").replace(/\/+$/, "");
  const query = queryPart ? `?${queryPart}` : "";

  if (locale === defaultLocale) {
    return `${normalized ? `/${normalized}` : "/"}${query}`;
  }

  return `${normalized ? `/${locale}/${normalized}` : `/${locale}`}${query}`;
}

/**
 * Absolute public URL for the given locale.
 */
export function localeUrl(baseUrl: string, locale: Locale, path = ""): string {
  const origin = baseUrl.replace(/\/+$/, "");
  const href = localePath(locale, path);
  return href === "/" ? origin : `${origin}${href}`;
}

/**
 * Canonical + hreflang entries. English is not published yet, so only fa and
 * x-default are advertised.
 */
export function localeAlternates(baseUrl: string, locale: Locale, path = "") {
  return {
    canonical: localeUrl(baseUrl, locale, path),
    languages: {
      "fa-IR": localeUrl(baseUrl, "fa", path),
      "x-default": localeUrl(baseUrl, "fa", path),
    },
  };
}

/**
 * Strip a leading locale segment from a pathname (if present).
 */
export function stripLocalePrefix(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "en" || segments[0] === "fa") {
    return segments.slice(1).join("/");
  }
  return segments.join("/");
}

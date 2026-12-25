import { NextResponse } from "next/server";
import { match as matchLocale } from "@formatjs/intl-localematcher";
import Negotiator from "negotiator";

import { defaultCookieOptions, defaultLocale, isValidLocale, locales } from "./config";
import type { Locale } from "./types";

/**
 * Structural request shape used by the i18n middleware.
 *
 * Avoid importing `NextRequest` in the public signature — monorepos can resolve
 * multiple physical `next` copies (different peer graphs), and NextRequest is
 * branded with an internal symbol that makes those copies incompatible.
 */
export type I18nMiddlewareRequest = {
  url: string;
  cookies: {
    get: (name: string) => { value: string } | undefined;
  };
  headers: {
    forEach: (callback: (value: string, key: string) => void) => void;
  };
  nextUrl: {
    pathname: string;
    search: string;
  };
};

/**
 * Get the preferred locale from the request
 *
 * Priority:
 * 1. Cookie (NEXT_LOCALE)
 * 2. Accept-Language header
 * 3. Default locale
 */
function getLocale(request: I18nMiddlewareRequest): Locale {
  // Check cookie first
  const cookieLocale = request.cookies.get(defaultCookieOptions.name)?.value;
  if (cookieLocale && isValidLocale(cookieLocale)) {
    return cookieLocale;
  }

  // Try to get from Accept-Language header
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));

  const languages = new Negotiator({ headers: negotiatorHeaders }).languages();

  try {
    const matchedLocale = matchLocale(languages, locales, defaultLocale);
    return matchedLocale as Locale;
  } catch {
    return defaultLocale;
  }
}

/**
 * Check if the pathname starts with a locale
 */
function pathnameHasLocale(pathname: string): boolean {
  return locales.some((locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`);
}

/**
 * Paths that should be excluded from locale routing
 */
const excludedPaths = [
  "/api",
  "/_next",
  "/static",
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.json",
];

export interface CreateI18nMiddlewareOptions {
  /** Custom excluded paths */
  excludePaths?: string[];
  /** Whether to set locale cookie on redirect */
  setCookie?: boolean;
  /**
   * - `always`: keep a locale prefix on every URL (`/fa/about`, `/en/about`)
   * - `as-needed`: omit the default locale (`/about`, `/en/about`); `/fa/about`
   *   is redirected to `/about`. Unprefixed paths are always the default locale.
   */
  localePrefix?: "always" | "as-needed";
}

/**
 * Create i18n middleware for Next.js
 *
 * @example
 * ```ts
 * // middleware.ts
 * import { createI18nMiddleware } from "@nargold/i18n/middleware";
 *
 * export const middleware = createI18nMiddleware();
 *
 * export const config = {
 *   matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
 * };
 * ```
 */
function withLocaleCookie(
  response: NextResponse,
  locale: Locale,
  setCookie: boolean,
): NextResponse {
  if (!setCookie) {
    return response;
  }
  response.cookies.set({
    name: defaultCookieOptions.name,
    value: locale,
    maxAge: defaultCookieOptions.maxAge,
    path: defaultCookieOptions.path,
    sameSite: defaultCookieOptions.sameSite,
    secure: defaultCookieOptions.secure,
  });
  return response;
}

function rewriteToLocale(
  request: I18nMiddlewareRequest,
  locale: Locale,
  pathname: string,
  setCookie: boolean,
): NextResponse {
  const rewriteUrl = new URL(`/${locale}${pathname === "/" ? "" : pathname}`, request.url);
  rewriteUrl.search = request.nextUrl.search;
  return withLocaleCookie(NextResponse.rewrite(rewriteUrl), locale, setCookie);
}

export function createI18nMiddleware(options: CreateI18nMiddlewareOptions = {}) {
  const { excludePaths = [], setCookie = true, localePrefix = "always" } = options;
  const allExcludedPaths = [...excludedPaths, ...excludePaths];

  return function middleware(request: I18nMiddlewareRequest): NextResponse | undefined {
    const { pathname } = request.nextUrl;

    // Skip excluded paths
    if (allExcludedPaths.some((path) => pathname.startsWith(path)) || pathname.includes(".")) {
      return;
    }

    const pathLocale = pathname.split("/")[1];
    const hasLocale = pathnameHasLocale(pathname);

    if (hasLocale && isValidLocale(pathLocale)) {
      // Default locale must never appear in the public URL when as-needed.
      if (localePrefix === "as-needed" && pathLocale === defaultLocale) {
        const stripped = pathname.replace(new RegExp(`^/${defaultLocale}(?=/|$)`), "") || "/";
        const url = new URL(stripped, request.url);
        url.search = request.nextUrl.search;
        return withLocaleCookie(NextResponse.redirect(url, 308), defaultLocale, setCookie);
      }

      const response = NextResponse.next();
      return withLocaleCookie(response, pathLocale, setCookie);
    }

    // Unprefixed path.
    // as-needed: URL is the source of truth — unprefixed is always default locale.
    // always: detect from cookie / Accept-Language, then rewrite or redirect.
    if (localePrefix === "as-needed" || pathname === "/") {
      return rewriteToLocale(request, defaultLocale, pathname, setCookie);
    }

    const locale = getLocale(request);

    if (locale === defaultLocale) {
      return rewriteToLocale(request, locale, pathname, setCookie);
    }

    const newUrl = new URL(`/${locale}${pathname}`, request.url);
    newUrl.search = request.nextUrl.search;
    return withLocaleCookie(NextResponse.redirect(newUrl), locale, setCookie);
  };
}

/**
 * Middleware config matcher for i18n routes
 */
export const i18nMiddlewareMatcher = [
  // Match all pathnames except static files and api routes
  "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
];

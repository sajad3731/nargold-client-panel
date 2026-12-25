import { NextResponse, type NextRequest } from "next/server";

import { defaultCookieOptions, defaultLocale, locales } from "@nargold/i18n/config";

/**
 * Panel locale handling — single language for now.
 *
 * We keep the `app/[lang]` folder for future multi-language support, but the
 * locale is NOT exposed in the URL. Every request is rewritten in place to the
 * default locale (`fa`), so the visible URL stays clean (`/dashboard`, not
 * `/fa/dashboard`) and no Accept-Language / cookie detection can force `/en`.
 *
 * Any stale locale-prefixed URL (`/fa/...`, `/en/...`) is redirected to its
 * clean form so old links and `/${lang}/...` pushes normalise to one URL shape.
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;

  // Skip API, Next internals and any static file request (has an extension:
  // images, fonts, JS/CSS bundles, manifest, ...). These must NOT be rewritten.
  if (pathname.startsWith("/api") || pathname.startsWith("/_next") || pathname.includes(".")) {
    return NextResponse.next();
  }

  const segments = pathname.split("/");
  const first = segments[1];

  // Strip a visible locale prefix → redirect to the clean URL.
  if (locales.includes(first as (typeof locales)[number])) {
    const stripped = `/${segments.slice(2).join("/")}`;
    const url = new URL(stripped === "/" ? "/" : stripped, request.url);
    url.search = search;
    return NextResponse.redirect(url);
  }

  // Rewrite in place to the default locale so `[lang]` resolves to `fa`.
  const url = new URL(`/${defaultLocale}${pathname === "/" ? "" : pathname}`, request.url);
  url.search = search;

  const response = NextResponse.rewrite(url);
  response.cookies.set({
    name: defaultCookieOptions.name,
    value: defaultLocale,
    maxAge: defaultCookieOptions.maxAge,
    path: defaultCookieOptions.path,
    sameSite: defaultCookieOptions.sameSite,
    secure: defaultCookieOptions.secure,
  });
  return response;
}

export const config = {
  matcher: [
    // Match all pathnames except static files and api routes
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|\\.well-known).*)",
  ],
};

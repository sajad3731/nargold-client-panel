import { NextResponse, type NextRequest } from "next/server";

import { defaultCookieOptions } from "@nargold/i18n/config";
import { createI18nMiddleware } from "@nargold/i18n/middleware";

const i18nMiddleware = createI18nMiddleware({ localePrefix: "as-needed" });

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Next re-invokes this proxy for the internal rewrite to `/fa/...` and
  // forwards the locale cookie as a `set-cookie` request header. Redirecting
  // that follow-up back to the unprefixed path loops. Browsers never send
  // `set-cookie` on a request, so a real visit to `/fa/...` still redirects.
  const forwardedSetCookie = request.headers.get("set-cookie") ?? "";
  if (forwardedSetCookie.includes(`${defaultCookieOptions.name}=`)) {
    return NextResponse.next();
  }

  // English is not published. `/en` and `/en/...` permanently redirect to the
  // unprefixed (fa) path. Query strings are preserved by cloning `nextUrl`.
  if (/^\/en(?=\/|$)/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
    return NextResponse.redirect(url, 308);
  }

  // Match /[lang]/markets/[code] or /markets/[code] (no lang prefix)
  const marketsMatch = pathname.match(/^((?:\/[a-z]{2})?\/markets\/)([^/]+)(\/.*)?$/);

  if (marketsMatch) {
    const [, prefix, code, suffix = ""] = marketsMatch;
    if (code !== code.toLowerCase()) {
      const url = request.nextUrl.clone();
      url.pathname = `${prefix}${code.toLowerCase()}${suffix}`;
      return NextResponse.redirect(url, 308);
    }

  }

  return i18nMiddleware(request) ?? NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};

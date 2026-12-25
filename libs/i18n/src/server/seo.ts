import { defaultLocale, locales } from "../config";
import type { Locale } from "../types";

export interface AlternateLink {
  hrefLang: string;
  href: string;
}

/**
 * Public URL for a locale: default locale is unprefixed (`/about`),
 * other locales keep the prefix (`/en/about`).
 */
function localeHref(baseUrl: string, locale: Locale, cleanPath: string): string {
  const origin = baseUrl.replace(/\/+$/, "");
  if (locale === defaultLocale) {
    return cleanPath ? `${origin}${cleanPath}` : origin;
  }
  return `${origin}/${locale}${cleanPath}`;
}

/**
 * Create alternate links for SEO (hreflang tags)
 *
 * @param baseUrl - Base URL of the site (e.g., "https://example.com")
 * @param pathname - Current pathname without locale prefix (e.g., "/about")
 *
 * @example
 * ```ts
 * const alternates = createAlternateLinks("https://example.com", "/about");
 * // Returns:
 * // [
 * //   { hrefLang: "en", href: "https://example.com/en/about" },
 * //   { hrefLang: "fa", href: "https://example.com/about" },
 * //   { hrefLang: "x-default", href: "https://example.com/about" }
 * // ]
 * ```
 */
export function createAlternateLinks(baseUrl: string, pathname: string = ""): AlternateLink[] {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const cleanPath = normalizedPath === "/" ? "" : normalizedPath;

  const alternates: AlternateLink[] = locales.map((locale) => ({
    hrefLang: locale,
    href: localeHref(baseUrl, locale, cleanPath),
  }));

  alternates.push({
    hrefLang: "x-default",
    href: localeHref(baseUrl, defaultLocale, cleanPath),
  });

  return alternates;
}

export interface MetadataAlternates {
  canonical: string;
  languages: Record<string, string>;
}

/**
 * Get metadata alternates for Next.js Metadata API
 *
 * @example
 * ```ts
 * // app/[lang]/page.tsx
 * export async function generateMetadata({ params }): Promise<Metadata> {
 *   const alternates = getMetadataAlternates(
 *     "https://example.com",
 *     "/about",
 *     params.lang
 *   );
 *
 *   return {
 *     alternates,
 *   };
 * }
 * ```
 */
export function getMetadataAlternates(
  baseUrl: string,
  pathname: string = "",
  currentLocale: Locale = defaultLocale,
): MetadataAlternates {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const cleanPath = normalizedPath === "/" ? "" : normalizedPath;

  const languages: Record<string, string> = {};

  for (const locale of locales) {
    languages[locale] = localeHref(baseUrl, locale, cleanPath);
  }

  languages["x-default"] = localeHref(baseUrl, defaultLocale, cleanPath);

  return {
    canonical: localeHref(baseUrl, currentLocale, cleanPath),
    languages,
  };
}

/**
 * Generate sitemap entries for all locales
 *
 * @example
 * ```ts
 * // app/sitemap.ts
 * import { generateSitemapEntries } from "@nargold/i18n/server";
 *
 * export default function sitemap() {
 *   const pages = ["/", "/about", "/contact"];
 *   return generateSitemapEntries("https://example.com", pages);
 * }
 * ```
 */
export function generateSitemapEntries(
  baseUrl: string,
  paths: string[],
): { url: string; lastModified: Date; alternates: { languages: Record<string, string> } }[] {
  return paths.flatMap((path) => {
    const cleanPath = path === "/" ? "" : path;

    return locales.map((locale) => {
      const languages: Record<string, string> = {};
      for (const l of locales) {
        languages[l] = localeHref(baseUrl, l, cleanPath);
      }

      return {
        url: localeHref(baseUrl, locale, cleanPath),
        lastModified: new Date(),
        alternates: { languages },
      };
    });
  });
}

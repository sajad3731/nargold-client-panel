import type { Direction, I18nConfig, LanguageConfig, Locale } from "./types";

/**
 * All supported locales
 */
export const locales = ["en", "fa"] as const;

/**
 * Default locale when no preference is detected
 */
export const defaultLocale: Locale = "fa";

/**
 * Detailed configuration for each supported language
 */
export const languages: Record<Locale, LanguageConfig> = {
  en: {
    code: "en",
    name: "English",
    nativeName: "English",
    direction: "ltr",
    fontFamily: "var(--font-inter)",
    dateLocale: "en-US",
  },
  fa: {
    code: "fa",
    name: "Persian",
    nativeName: "فارسی",
    direction: "rtl",
    fontFamily: "var(--font-vazir)",
    dateLocale: "fa-IR",
  },
};

/**
 * Get direction for a given locale
 */
export function getDirection(locale: Locale): Direction {
  return languages[locale]?.direction ?? "ltr";
}

/**
 * Get font family for a given locale
 */
export function getFontFamily(locale: Locale): string {
  return languages[locale]?.fontFamily ?? "var(--font-inter)";
}

/**
 * Check if a locale is RTL
 */
export function isRTL(locale: Locale): boolean {
  return getDirection(locale) === "rtl";
}

/**
 * Check if a given string is a valid locale
 */
export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

/**
 * Default cookie options for language persistence
 */
export const defaultCookieOptions = {
  name: "NEXT_LOCALE",
  maxAge: 60 * 60 * 24 * 365, // 1 year
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

/**
 * Complete i18n configuration
 */
export const i18nConfig: I18nConfig = {
  defaultLocale,
  locales,
  localePrefix: "as-needed",
  cookieOptions: defaultCookieOptions,
};

/**
 * Available namespaces for translations
 */
export const namespaces = ["common", "panel", "landing"] as const;

/**
 * Default namespaces to load for each app
 */
export const appNamespaces = {
  panel: ["common", "panel"],
  landing: ["common", "landing"],
} as const;

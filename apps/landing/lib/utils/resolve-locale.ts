import { defaultLocale, isValidLocale, type Locale } from "@nargold/i18n";

/**
 * Next.js 16 typed routes expose dynamic `[lang]` as `string`.
 * Narrow to our Locale union after awaiting params.
 */
export function resolveLocale(lang: string): Locale {
  return isValidLocale(lang) ? lang : defaultLocale;
}

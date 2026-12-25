/**
 * All supported locales
 */
export const locales = ["en", "fa"];
/**
 * Default locale when no preference is detected
 */
export const defaultLocale = "fa";
/**
 * Detailed configuration for each supported language
 */
export const languages = {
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
export function getDirection(locale) {
    return languages[locale]?.direction ?? "ltr";
}
/**
 * Get font family for a given locale
 */
export function getFontFamily(locale) {
    return languages[locale]?.fontFamily ?? "var(--font-inter)";
}
/**
 * Check if a locale is RTL
 */
export function isRTL(locale) {
    return getDirection(locale) === "rtl";
}
/**
 * Check if a given string is a valid locale
 */
export function isValidLocale(locale) {
    return locales.includes(locale);
}
/**
 * Default cookie options for language persistence
 */
export const defaultCookieOptions = {
    name: "NEXT_LOCALE",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
};
/**
 * Complete i18n configuration
 */
export const i18nConfig = {
    defaultLocale,
    locales,
    localePrefix: "as-needed",
    cookieOptions: defaultCookieOptions,
};
/**
 * Available namespaces for translations
 */
export const namespaces = ["common", "panel", "landing"];
/**
 * Default namespaces to load for each app
 */
export const appNamespaces = {
    panel: ["common", "panel"],
    landing: ["common", "landing"],
};
//# sourceMappingURL=config.js.map
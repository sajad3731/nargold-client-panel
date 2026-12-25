import type { I18nConfig, LanguageConfig, Locale, Direction } from "./types";
/**
 * All supported locales
 */
export declare const locales: readonly ["en", "fa"];
/**
 * Default locale when no preference is detected
 */
export declare const defaultLocale: Locale;
/**
 * Detailed configuration for each supported language
 */
export declare const languages: Record<Locale, LanguageConfig>;
/**
 * Get direction for a given locale
 */
export declare function getDirection(locale: Locale): Direction;
/**
 * Get font family for a given locale
 */
export declare function getFontFamily(locale: Locale): string;
/**
 * Check if a locale is RTL
 */
export declare function isRTL(locale: Locale): boolean;
/**
 * Check if a given string is a valid locale
 */
export declare function isValidLocale(locale: string): locale is Locale;
/**
 * Default cookie options for language persistence
 */
export declare const defaultCookieOptions: {
    name: string;
    maxAge: number;
    path: string;
    sameSite: "lax";
    secure: boolean;
};
/**
 * Complete i18n configuration
 */
export declare const i18nConfig: I18nConfig;
/**
 * Available namespaces for translations
 */
export declare const namespaces: readonly ["common", "panel", "landing"];
/**
 * Default namespaces to load for each app
 */
export declare const appNamespaces: {
    readonly panel: readonly ["common", "panel"];
    readonly landing: readonly ["common", "landing"];
};
//# sourceMappingURL=config.d.ts.map
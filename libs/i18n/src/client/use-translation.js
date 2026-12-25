"use client";
import { useLanguage } from "./use-language";
/**
 * useTranslation - Simplified hook for translations only
 *
 * Use this when you only need the translation function without
 * language switching capabilities.
 *
 * @example
 * ```tsx
 * function Greeting() {
 *   const { t } = useTranslation();
 *   return <h1>{t("welcome")}</h1>;
 * }
 * ```
 */
export function useTranslation() {
    const { t, locale, direction } = useLanguage();
    return { t, locale, direction };
}
//# sourceMappingURL=use-translation.js.map
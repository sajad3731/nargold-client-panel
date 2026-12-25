import { type LanguageContextValue } from "./language-context";
/**
 * useLanguage - Universal hook for language management
 *
 * Returns:
 * - locale: Current language code (e.g., "en", "fa")
 * - direction: Text direction ("ltr" or "rtl")
 * - fontFamily: CSS font family variable for current locale
 * - changeLanguage: Function to switch language
 * - t: Translation function
 * - isClient: Whether running on client (useful for hydration)
 *
 * @example
 * ```tsx
 * function LanguageSwitcher() {
 *   const { locale, direction, changeLanguage, t } = useLanguage();
 *
 *   return (
 *     <div dir={direction}>
 *       <p>{t("welcome")}</p>
 *       <select
 *         value={locale}
 *         onChange={(e) => changeLanguage(e.target.value as Locale)}
 *       >
 *         <option value="en">English</option>
 *         <option value="fa">فارسی</option>
 *       </select>
 *     </div>
 *   );
 * }
 * ```
 */
export declare function useLanguage(): LanguageContextValue;
//# sourceMappingURL=use-language.d.ts.map
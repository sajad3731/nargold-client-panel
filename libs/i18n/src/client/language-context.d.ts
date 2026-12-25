import type { Locale, Direction, Dictionary, TranslateFunction } from "../types";
export interface LanguageContextValue {
    /** Current active locale */
    locale: Locale;
    /** Text direction (ltr/rtl) */
    direction: Direction;
    /** CSS font family variable for current locale */
    fontFamily: string;
    /** Change the active language */
    changeLanguage: (locale: Locale) => void;
    /** Translation function */
    t: TranslateFunction;
    /** Raw dictionary object */
    dictionary: Dictionary;
    /** Whether running on client */
    isClient: boolean;
}
/**
 * Simple translation function that handles nested keys and interpolation
 */
export declare function createTranslateFunction(dictionary: Dictionary): TranslateFunction;
export declare const LanguageContext: import("react").Context<LanguageContextValue>;
//# sourceMappingURL=language-context.d.ts.map
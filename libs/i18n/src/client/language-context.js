"use client";
import { createContext } from "react";
import { defaultLocale, getDirection, getFontFamily } from "../config";
/**
 * Simple translation function that handles nested keys and interpolation
 */
export function createTranslateFunction(dictionary) {
    return (key, params) => {
        // Handle nested keys like "nav.home"
        const keys = key.split(".");
        let value = dictionary;
        for (const k of keys) {
            if (value && typeof value === "object" && k in value) {
                value = value[k];
            }
            else {
                // Key not found, return the key itself
                return key;
            }
        }
        if (typeof value !== "string") {
            return key;
        }
        // Handle interpolation: "Hello, {{name}}" -> "Hello, John"
        if (params) {
            return value.replace(/\{\{(\w+)\}\}/g, (_, paramKey) => {
                return params[paramKey]?.toString() ?? `{{${paramKey}}}`;
            });
        }
        return value;
    };
}
const defaultDictionary = {};
export const LanguageContext = createContext({
    locale: defaultLocale,
    direction: getDirection(defaultLocale),
    fontFamily: getFontFamily(defaultLocale),
    changeLanguage: () => { },
    t: (key) => key,
    dictionary: defaultDictionary,
    isClient: false,
});
//# sourceMappingURL=language-context.js.map
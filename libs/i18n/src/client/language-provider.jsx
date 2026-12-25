"use client";
import React, { useState, useCallback, useEffect, useMemo, } from "react";
import { defaultLocale, getDirection, getFontFamily, isValidLocale, defaultCookieOptions, } from "../config";
import { LanguageContext, createTranslateFunction } from "./language-context";
/**
 * LanguageProvider - Provides i18n context to the application
 *
 * For Next.js apps: Use with routingMode="url" and pass initialLocale from params
 * For React SPAs: Use with routingMode="storage" for localStorage persistence
 *
 * @example Next.js App Router
 * ```tsx
 * // app/[lang]/layout.tsx
 * import { LanguageProvider } from "@nargold/i18n";
 * import { getDictionary } from "@nargold/i18n/server";
 *
 * export default async function Layout({ children, params }) {
 *   const dict = await getDictionary(params.lang, ["common"]);
 *   return (
 *     <LanguageProvider
 *       initialLocale={params.lang}
 *       initialDictionary={dict}
 *       routingMode="url"
 *     >
 *       {children}
 *     </LanguageProvider>
 *   );
 * }
 * ```
 *
 * @example React SPA (Vite)
 * ```tsx
 * // main.tsx
 * import { LanguageProvider } from "@nargold/i18n";
 *
 * ReactDOM.createRoot(root).render(
 *   <LanguageProvider routingMode="storage">
 *     <App />
 *   </LanguageProvider>
 * );
 * ```
 */
export function LanguageProvider({ children, initialLocale, initialDictionary = {}, routingMode = "storage", onLanguageChange, }) {
    const [locale, setLocale] = useState(() => {
        // For URL mode, always use initialLocale
        if (routingMode === "url" && initialLocale) {
            return initialLocale;
        }
        // For storage mode, try to get from storage
        if (typeof window !== "undefined") {
            // Try localStorage first
            const stored = localStorage.getItem("nargold-locale");
            if (stored && isValidLocale(stored)) {
                return stored;
            }
            // Try cookie
            const cookie = document.cookie
                .split("; ")
                .find((row) => row.startsWith(`${defaultCookieOptions.name}=`));
            if (cookie) {
                const value = cookie.split("=")[1];
                if (value && isValidLocale(value)) {
                    return value;
                }
            }
        }
        return initialLocale ?? defaultLocale;
    });
    const [dictionary, setDictionary] = useState(initialDictionary);
    const [isClient, setIsClient] = useState(false);
    // Mark as client after hydration
    useEffect(() => {
        setIsClient(true);
    }, []);
    // Update dictionary when initialDictionary changes (for server components)
    useEffect(() => {
        if (Object.keys(initialDictionary).length > 0) {
            setDictionary(initialDictionary);
        }
    }, [initialDictionary]);
    // Sync locale with initialLocale for URL mode
    useEffect(() => {
        if (routingMode === "url" && initialLocale && initialLocale !== locale) {
            setLocale(initialLocale);
        }
    }, [initialLocale, routingMode, locale]);
    // Apply direction and font to document
    useEffect(() => {
        if (typeof document !== "undefined") {
            const html = document.documentElement;
            const direction = getDirection(locale);
            const fontFamily = getFontFamily(locale);
            html.setAttribute("lang", locale);
            html.setAttribute("dir", direction);
            html.style.setProperty("--font-family", fontFamily);
            // Add locale-specific class for CSS targeting
            html.classList.remove("locale-en", "locale-fa");
            html.classList.add(`locale-${locale}`);
        }
    }, [locale]);
    const changeLanguage = useCallback(async (newLocale) => {
        if (!isValidLocale(newLocale) || newLocale === locale) {
            return;
        }
        // Persist to storage
        if (typeof window !== "undefined") {
            localStorage.setItem("nargold-locale", newLocale);
            // Set cookie for server-side detection
            document.cookie = `${defaultCookieOptions.name}=${newLocale}; max-age=${defaultCookieOptions.maxAge}; path=${defaultCookieOptions.path}; samesite=${defaultCookieOptions.sameSite}`;
        }
        // For URL mode, delegate to parent (Next.js router)
        if (routingMode === "url" && onLanguageChange) {
            onLanguageChange(newLocale);
            return;
        }
        // For storage mode, update state and load dictionary
        setLocale(newLocale);
        // Load dictionary dynamically for SPAs
        if (routingMode === "storage") {
            try {
                // Try to load from a dynamic import (apps need to configure this)
                const loadDictionary = window.__loadDictionary;
                if (loadDictionary) {
                    const dict = await loadDictionary(newLocale);
                    setDictionary(dict);
                }
            }
            catch (error) {
                console.warn(`Failed to load dictionary for locale ${newLocale}:`, error);
            }
        }
    }, [locale, routingMode, onLanguageChange]);
    const t = useMemo(() => createTranslateFunction(dictionary), [dictionary]);
    const contextValue = useMemo(() => ({
        locale,
        direction: getDirection(locale),
        fontFamily: getFontFamily(locale),
        changeLanguage,
        t,
        dictionary,
        isClient,
    }), [locale, changeLanguage, t, dictionary, isClient]);
    return (<LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>);
}
//# sourceMappingURL=language-provider.jsx.map
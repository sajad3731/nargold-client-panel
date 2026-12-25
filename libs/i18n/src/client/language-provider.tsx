"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  defaultCookieOptions,
  defaultLocale,
  getDirection,
  getFontFamily,
  isValidLocale,
} from "../config";
import type { Dictionary, Locale } from "../types";
import { createTranslateFunction, LanguageContext } from "./language-context";

const subscribeToNothing = () => () => {};

export interface LanguageProviderProps {
  children: ReactNode;
  /** Initial locale (from server or URL) */
  initialLocale?: Locale;
  /** Initial dictionary (from server) */
  initialDictionary?: Dictionary;
  /** Whether to use URL-based routing (Next.js) or localStorage (React SPA) */
  routingMode?: "url" | "storage";
  /** Custom language change handler (for Next.js navigation) */
  onLanguageChange?: (locale: Locale) => void;
}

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
export function LanguageProvider({
  children,
  initialLocale,
  initialDictionary = {},
  routingMode = "storage",
  onLanguageChange,
}: LanguageProviderProps) {
  const [locale, setLocale] = useState<Locale>(() => {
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

  const [dictionary, setDictionary] = useState<Dictionary>(initialDictionary);
  // False on the server and while hydrating, true afterwards
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  // Update dictionary when initialDictionary changes (for server components)
  useEffect(() => {
    if (Object.keys(initialDictionary).length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- adopt the server-provided dictionary when it changes
      setDictionary(initialDictionary);
    }
  }, [initialDictionary]);

  // Sync locale with initialLocale for URL mode
  useEffect(() => {
    if (routingMode === "url" && initialLocale && initialLocale !== locale) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- URL mode: the locale always follows the server-provided one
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

  const changeLanguage = useCallback(
    async (newLocale: Locale) => {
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
          const loadDictionary = (
            window as unknown as { __loadDictionary?: (locale: Locale) => Promise<Dictionary> }
          ).__loadDictionary;
          if (loadDictionary) {
            const dict = await loadDictionary(newLocale);
            setDictionary(dict);
          }
        } catch (error) {
          console.warn(`Failed to load dictionary for locale ${newLocale}:`, error);
        }
      }
    },
    [locale, routingMode, onLanguageChange],
  );

  const t = useMemo(() => createTranslateFunction(dictionary), [dictionary]);

  const contextValue = useMemo(
    () => ({
      locale,
      direction: getDirection(locale),
      fontFamily: getFontFamily(locale),
      changeLanguage,
      t,
      dictionary,
      isClient,
    }),
    [locale, changeLanguage, t, dictionary, isClient],
  );

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
}

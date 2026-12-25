import React, { type ReactNode } from "react";
import type { Locale, Dictionary } from "../types";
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
export declare function LanguageProvider({ children, initialLocale, initialDictionary, routingMode, onLanguageChange, }: LanguageProviderProps): React.JSX.Element;
//# sourceMappingURL=language-provider.d.ts.map
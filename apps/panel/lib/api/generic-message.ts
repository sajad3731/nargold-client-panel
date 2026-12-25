/**
 * Generic API-error fallback message, read straight from the `common` i18n
 * namespace (the single source of truth). Used when the error envelope carries
 * no `message_fa`/`message_en` (network failure, bare framework error, unknown
 * display type). Per-error copy still comes from the envelope, not from here.
 *
 * Imported as JSON so the global QueryClient toaster — which lives above the
 * `LanguageProvider` and cannot call `useTranslation()` — shares the exact same
 * string as the in-provider form hook.
 */
import type { Locale } from "@nargold/i18n";
import enCommon from "@nargold/i18n/locales/en/common.json";
import faCommon from "@nargold/i18n/locales/fa/common.json";

export function getGenericApiErrorMessage(locale: Locale): string {
  return locale === "fa" ? faCommon.apiError.generic : enCommon.apiError.generic;
}

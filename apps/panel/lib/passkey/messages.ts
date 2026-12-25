/**
 * Panel is fa-only today (no LanguageProvider). Passkey strings live in
 * `libs/i18n/locales/{fa,en}/panel.json` under `security.passkey`, read the same
 * way as `offline-banner.tsx`. Shared by the security menu, the passkeys page and
 * the sign-in button, so it sits next to the module rather than in one route.
 * Swap to a translation hook when the provider lands.
 */
import faPanel from "@nargold/i18n/locales/fa/panel.json";

export type PasskeyMessages = (typeof faPanel)["security"]["passkey"];

export const passkeyMessages: PasskeyMessages = faPanel.security.passkey;

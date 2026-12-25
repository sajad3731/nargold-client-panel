/**
 * Panel is fa-only today (no LanguageProvider). Biometric strings live in
 * `libs/i18n/locales/{fa,en}/panel.json` under `security.biometric`, read the
 * same way as `offline-banner.tsx`. Swap to a translation hook when the
 * provider lands.
 */
import faPanel from "@nargold/i18n/locales/fa/panel.json";

export type BiometricMessages = (typeof faPanel)["security"]["biometric"];

export const biometricMessages: BiometricMessages = faPanel.security.biometric;

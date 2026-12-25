/**
 * Feature-toggle keys, mirroring the backend feature registry.
 *
 * Keys are hierarchical via underscore segments (SUPPORT is the parent of
 * SUPPORT_CALL / SUPPORT_CHAT / SUPPORT_EMAIL). Parent aggregation is computed
 * by the backend — never re-derive a parent's state from its children on the
 * client; always read each key's state directly from the API response.
 */
export const FEATURE_KEYS = [
  "DEPOSIT",
  "DEPOSIT_FIAT",
  "DEPOSIT_FIAT_CARD",
  "DEPOSIT_FIAT_ACCOUNT",
  "WITHDRAWAL",
  "WITHDRAWAL_FIAT",
  "TRADE",
  "VERIFICATION",
  "VERIFICATION_ONE",
  "PROFILE",
  "PROFILE_EMAIL",
  "PROFILE_REFERRAL",
  "PROFILE_NOTIFICATION",
  "PROFILE_BANK",
  "PROFILE_BANK_IBAN",
  "PROFILE_BANK_CARD",
  "PROFILE_GIFT",
  "PROFILE_PASSKEY",
  "SUPPORT",
  "SUPPORT_CALL",
  "SUPPORT_CHAT",
  "SUPPORT_EMAIL",
  "WALLET",
  "WALLET_PNL",
  "CURRENCY_PRICE",
  "REDEEM",
  "REFERRAL",
  "DEPOSIT_FIAT_LARGE_AMOUNTS",
] as const;

export type FeatureKey = (typeof FEATURE_KEYS)[number];

/** Runtime guard for dict keys coming off the wire. */
export function isFeatureKey(v: string): v is FeatureKey {
  return (FEATURE_KEYS as readonly string[]).includes(v);
}

/**
 * Route prefix each routed feature serves, for documentation/tests — not used
 * for runtime matching. Verified against the folders under
 * `apps/panel/app/[lang]/`. Keys that gate widgets or modals rather than
 * routes (CURRENCY_PRICE, WALLET_PNL, PROFILE_EMAIL, SUPPORT and its
 * children) have no entry.
 */
export const FEATURE_ROUTES: Partial<Record<FeatureKey, string>> = {
  DEPOSIT: "/deposit",
  DEPOSIT_FIAT: "/deposit/fiat",
  DEPOSIT_FIAT_CARD: "/deposit/fiat/card-to-card",
  DEPOSIT_FIAT_ACCOUNT: "/deposit/fiat/account-to-account",
  WITHDRAWAL: "/withdraw",
  WITHDRAWAL_FIAT: "/withdraw/fiat",
  TRADE: "/trade",
  VERIFICATION: "/verification",
  VERIFICATION_ONE: "/verification/level1",
  PROFILE: "/profile",
  PROFILE_REFERRAL: "/profile/referrals",
  PROFILE_NOTIFICATION: "/profile/notifications",
  // PROFILE_BANK gates the bank-accounts page; the IBAN/CARD children gate the
  // add-account method choice (no standalone routes).
  PROFILE_BANK: "/profile/banks",
  PROFILE_GIFT: "/profile/gift",
  PROFILE_PASSKEY: "/profile/security/passkeys",
  WALLET: "/wallet",
  REDEEM: "/redeem-assets",
  REFERRAL: "/referral",
  DEPOSIT_FIAT_LARGE_AMOUNTS: "/deposit/fiat/large-amounts",
};

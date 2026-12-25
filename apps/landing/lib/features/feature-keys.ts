/**
 * Public feature-toggle keys, mirroring the backend feature registry
 * (`GET /api/v1/features`). Kept free of server-only imports so client
 * components can reference them.
 */
export const PUBLIC_FEATURE_KEYS = {
  LANDING_REFERRAL: "LANDING_REFERRAL",
} as const;

export type PublicFeatureKey = (typeof PUBLIC_FEATURE_KEYS)[keyof typeof PUBLIC_FEATURE_KEYS];

/** Per-key visibility resolved on the server; `true` unless the API says HIDDEN. */
export type PublicFeatures = Record<PublicFeatureKey, boolean>;

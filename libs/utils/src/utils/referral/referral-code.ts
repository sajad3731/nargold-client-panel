/**
 * Referral-code plumbing shared by the landing site (which captures the code
 * from an invite link) and the panel (which prefills it on sign-up and builds
 * the invite links in the first place).
 */

/**
 * Cookie that carries a captured referral code from the landing site to the
 * panel sign-up. Scoped to the shared parent domain when
 * `NEXT_PUBLIC_COOKIE_DOMAIN` is configured (see `writeCookie`).
 */
export const REFERRAL_COOKIE = "nargold_ref";

/**
 * Query params an invite link may carry the code in. `ref` is canonical (what
 * `buildInviteLink` emits); `referral` is kept so older links keep working.
 */
export const REFERRAL_PARAMS = ["ref", "referral"] as const;

export type ReferralParam = (typeof REFERRAL_PARAMS)[number];

/** Max length matches what the backend accepts for a referral code. */
const VALID_CODE = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Trims `raw` and returns it when it looks like a referral code, else `null`.
 * Only shape is checked here; whether the code exists is the backend's call.
 */
export function normalizeReferralCode(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  return trimmed !== undefined && VALID_CODE.test(trimmed) ? trimmed : null;
}

/** First valid code among {@link REFERRAL_PARAMS}, in that order. */
export function readReferralFromSearch(params: URLSearchParams): string | null {
  for (const key of REFERRAL_PARAMS) {
    const code = normalizeReferralCode(params.get(key));
    if (code !== null) return code;
  }
  return null;
}

/**
 * Invite link that lands on the landing site's home page with `?ref=CODE`.
 * The landing site captures the code and forwards it to the panel sign-up.
 */
export function buildInviteLink(landingUrl: string, code: string): string {
  const base = landingUrl.replace(/\/+$/, "");
  return `${base}/?ref=${encodeURIComponent(code)}`;
}

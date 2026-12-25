import { clearCookie, isSecureContext, writeCookie } from "@nargold/utils";

import type { TokenPair } from "./mobile-bridge";

/**
 * Presence marker mirrored next to the stored tokens: `nargold_session=1`
 * while a session exists, gone on logout / expiry. It carries no data — the
 * tokens themselves stay in localStorage (or native storage) — so the landing
 * site can only tell a signed-in visitor from a signed-out one and swap its
 * sign-in / sign-up buttons for a link into the panel.
 */
export const SESSION_MARKER_COOKIE = "nargold_session";

/**
 * When `NEXT_PUBLIC_COOKIE_DOMAIN` is set (e.g. `example.com`) the marker is
 * scoped to the shared parent domain instead of the panel host, so sibling
 * hosts such as the landing site can read it.
 *
 * Unset (local dev on localhost) keeps a host-only cookie; cookies are already
 * shared across ports on the same host. CI passes an empty build-arg when the
 * variable is not configured, which must behave like unset.
 */
const rawCookieDomain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN;
const COOKIE_DOMAIN =
  rawCookieDomain === undefined || rawCookieDomain === "" ? undefined : rawCookieDomain;

/** Fallback lifetime when the token pair carries no `expiresAt`. */
const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Mirror the session's existence into the marker cookie. Pass `null` to clear
 * it. Safe to call on the server (no-op) and idempotent.
 */
export function syncSessionMarker(tokens: TokenPair | null): void {
  if (tokens === null) {
    clearCookie(SESSION_MARKER_COOKIE, { domain: COOKIE_DOMAIN });
    return;
  }

  const maxAgeSeconds =
    tokens.expiresAt != null && tokens.expiresAt !== 0
      ? Math.max(0, Math.floor((tokens.expiresAt - Date.now()) / 1000))
      : DEFAULT_MAX_AGE_SECONDS;

  writeCookie(SESSION_MARKER_COOKIE, "1", {
    domain: COOKIE_DOMAIN,
    maxAgeSeconds,
    secure: isSecureContext(),
  });
}

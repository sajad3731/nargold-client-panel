import { buildInviteLink } from "@nargold/utils";

/**
 * Invite links are built here, client-side, so they always point at the landing
 * site (`${NEXT_PUBLIC_LANDING_URL}/?ref=CODE`), which captures the code and
 * forwards it to the panel sign-up. The API's `invite_link` is only used as a
 * fallback when the landing URL is not configured.
 */
const LANDING_URL = process.env.NEXT_PUBLIC_LANDING_URL ?? "";

export function buildReferralInviteLink(code?: string | null, fallback?: string | null): string {
  if (LANDING_URL !== "" && code !== undefined && code !== null && code !== "") {
    return buildInviteLink(LANDING_URL, code);
  }
  return fallback ?? "";
}

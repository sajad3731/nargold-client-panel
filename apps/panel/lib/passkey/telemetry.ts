"use client";

/**
 * Passkey breadcrumbs and error reporting.
 *
 * Nargold has no product-analytics client, so events are Sentry breadcrumbs:
 * they ride along with the next captured error and cost nothing while Sentry
 * is off (`NEXT_PUBLIC_ENABLE_SENTRY`). Never pass a credential payload here:
 * events carry the failure code, `rp.id` and the page hostname only.
 */
import * as Sentry from "@sentry/nextjs";

import { SENTRY_ENABLED } from "../../sentry.enabled";

export type PasskeyEvent =
  | "passkey_enroll_started"
  | "passkey_enroll_succeeded"
  | "passkey_enroll_failed"
  | "passkey_replace_started"
  | "passkey_replace_succeeded"
  | "passkey_login_started"
  | "passkey_login_succeeded"
  | "passkey_login_failed"
  | "passkey_login_blocked_no_hint"
  | "passkey_nudge_shown"
  | "passkey_nudge_accepted"
  | "passkey_nudge_dismissed";

export function trackPasskey(event: PasskeyEvent, code?: string): void {
  if (!SENTRY_ENABLED) return;
  try {
    Sentry.addBreadcrumb({
      category: "passkey",
      message: event,
      level: "info",
      data: code === undefined ? undefined : { code },
    });
  } catch {
    // Telemetry must never break a sign-in.
  }
}

/**
 * RP ID ≠ page domain is a deployment bug (wrong backend config for this
 * environment, or the panel served from a second hostname), not a user error.
 */
export function reportPasskeySecurityError(err: unknown, rpId: string | undefined): void {
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `[passkey] RP ID "${rpId ?? "unset"}" does not match this page (${location.hostname}). The backend must send an RP ID equal to, or a parent of, the panel hostname.`,
      err,
    );
  }
  if (!SENTRY_ENABLED) return;
  Sentry.captureException(err, {
    tags: {
      feature: "passkey",
      passkey_rp_id: rpId ?? "unset",
      passkey_hostname: typeof location !== "undefined" ? location.hostname : "unknown",
    },
  });
}

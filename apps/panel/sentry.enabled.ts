/**
 * Sentry / Bugsink master switch.
 *
 * Off by default — including production images. Set `NEXT_PUBLIC_ENABLE_SENTRY=1`
 * at build time to send events to Bugsink (or `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`).
 * Anything other than `"1"` skips `Sentry.init`, so no events leave the process.
 */
export const SENTRY_ENABLED = process.env.NEXT_PUBLIC_ENABLE_SENTRY === "1";

export const fallbackBugsinkDsn = "";

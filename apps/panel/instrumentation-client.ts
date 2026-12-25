import * as Sentry from "@sentry/nextjs";

import { fallbackBugsinkDsn, SENTRY_ENABLED } from "./sentry.enabled";

const release = process.env.NEXT_PUBLIC_APP_RELEASE;

if (SENTRY_ENABLED) {
  Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || fallbackBugsinkDsn,
    ...(release ? { release } : {}),
    integrations: [],
    tracesSampleRate: 0,
  });
}

export const onRouterTransitionStart = SENTRY_ENABLED
  ? Sentry.captureRouterTransitionStart
  : () => undefined;

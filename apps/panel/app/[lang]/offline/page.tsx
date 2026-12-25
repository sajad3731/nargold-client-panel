import type { Metadata } from "next";

import { OfflineView } from "@/components/errors";

/**
 * The service worker's navigation fallback.
 *
 * Precached at install (see scripts/build-sw.mjs `PRECACHE`) and served
 * whenever a navigation cannot reach the network. That constrains it hard:
 *
 *  - No auth, no data fetching, no dynamic APIs. It must prerender to a static
 *    shell, because when it is actually needed there is no server to ask.
 *  - Its assets must be precached too.
 *
 * Lives under `[lang]` like every other route — `proxy.ts` rewrites `/offline`
 * to `/fa/offline` in place, so the URL the worker precaches stays `/offline`.
 * Reachable directly at /offline as well, which is what makes it testable.
 */
export const metadata: Metadata = {
  title: "اتصال اینترنت برقرار نیست",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return <OfflineView />;
}

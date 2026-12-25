"use client";

import { useSyncExternalStore } from "react";

import { hasCookie } from "@nargold/utils";

/**
 * Presence marker the panel mirrors next to its stored tokens
 * (`apps/panel/lib/auth/session-cookie.ts`), scoped to the shared parent
 * domain in deployed environments. Only its *presence* is read here — it
 * carries no token and nothing is parsed, stored or forwarded.
 */
const SESSION_MARKER_COOKIE = "nargold_session";

function readSignedIn(): boolean {
  return hasCookie(SESSION_MARKER_COOKIE);
}

/**
 * `document.cookie` emits no change event. Re-checking on focus and on
 * visibility change covers the case that matters: the visitor signs in or out
 * on the panel in another tab and comes back here.
 */
function subscribe(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/**
 * The server snapshot is pinned to `false` on purpose. Landing runs with
 * `cacheComponents: true`, so pages ship a prerendered static shell that cannot
 * have seen a cookie; returning anything else here would make the first client
 * render disagree with that shell and trip a hydration mismatch. Signed-in
 * visitors get the signed-out chrome for one frame and the swap lands on mount.
 */
const getServerSnapshot = () => false;

/** True once the panel's session marker cookie is visible on this browser. */
export function useSignedIn(): boolean {
  return useSyncExternalStore(subscribe, readSignedIn, getServerSnapshot);
}

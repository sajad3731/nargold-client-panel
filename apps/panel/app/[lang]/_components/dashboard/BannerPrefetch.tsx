"use client";

/**
 * Warms both halves of the banner's critical path from *outside* the auth gate.
 *
 * The banner image is the dashboard's LCP element, and two serial waits used to
 * sit in front of its request:
 *
 *   1. the `/ui-elements` response, which carries the image URL, and
 *   2. the carousel's own `ssr:false` chunk, which is not even requested until
 *      <AuthGuard> swaps its loading fallback for the page.
 *
 * Mounting this next to the gate rather than inside it starts the query during
 * hydration and pulls the chunk down on idle, so by the time the carousel
 * mounts both are usually ready and the <img> src is set on its first render.
 *
 * Renders nothing. The carousel calls `useUiElementsQuery` with the same
 * params, so it reads the warmed cache entry rather than refetching.
 */
import { useEffect } from "react";

import type { UIComponentType } from "@nargold/data";

import { useUiElementsQuery } from "@/lib/api/ui-elements";
import { useAuthStore } from "@/lib/auth";

export function BannerPrefetch({ uiComponentType }: { uiComponentType: UIComponentType }) {
  // Gated on auth: the endpoint is called with the Bearer token, and firing it
  // before the token exists would 401 and surface an error toast.
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  useUiElementsQuery(uiComponentType, { enabled: isAuthenticated });

  useEffect(() => {
    let cancelled = false;
    const warm = () => {
      if (!cancelled) void import("./Banner");
    };

    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(warm, { timeout: 2000 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback?.(handle);
      };
    }

    const handle = window.setTimeout(warm, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, []);

  return null;
}

"use client";

/**
 * Single mount point for the web PWA surfaces: the offline banner and the
 * (currently disabled) install CTA. There is no "new version" prompt on the web;
 * a new build applies on the next cold start.
 *
 * Mounted inside `Providers` (below `UIKitProvider`, so `sonner` and the drawer
 * primitives are available). Renders nothing of its own beyond its child
 * surfaces.
 *
 * Inert inside the React Native WebView. The native shell owns its own update
 * and install story there.
 */
import React from "react";

import { isMobileApp } from "@/lib/auth/mobile-bridge";
import { useIsClient } from "@/lib/pwa/use-is-client";

import { OfflineBanner } from "./offline-banner";

export function PwaProvider() {
  // Derived during render rather than assigned from an effect: `isMobileApp()`
  // reads a flag the WebView injects before hydration, and `useIsClient` gives
  // a server snapshot of `false` so the markup still matches on first paint.
  const isClient = useIsClient();
  if (!isClient || isMobileApp()) return null;

  return (
    <>
      <OfflineBanner />
      {/*
        Install prompt (the A2HS card + iOS Share sheet) is disabled for now.
        `InstallPrompt` and `useInstallPrompt` are left intact — re-enable by
        restoring the element below.

        Not rendering it also stops `useInstallPrompt` from running, so nothing
        calls `preventDefault()` on `beforeinstallprompt` any more and Chrome's
        own native install affordance behaves normally again.
      */}
    </>
  );
}

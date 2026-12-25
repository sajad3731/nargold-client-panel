"use client";

import { useSyncExternalStore } from "react";

import { shouldShowIosInstallGuide } from "./ios-install-guide";

function subscribe() {
  // Nothing to subscribe to: the answer depends on the device, the display
  // mode and a write-once localStorage flag, none of which change under us
  // while the guide is on screen.
  return () => {};
}

function getServerSnapshot() {
  return false;
}

/**
 * Whether the iOS add-to-home-screen guide should open.
 *
 * `useSyncExternalStore` rather than an effect: the panel lints against
 * `setState` inside effects, and this gives a server snapshot of `false` (so
 * the modal is closed in the prerendered HTML and never flashes for the
 * desktop/Android majority) that flips to the real answer on hydration.
 * Returns a boolean, so React's snapshot identity check is satisfied.
 */
export function useIosInstallGuide(): boolean {
  return useSyncExternalStore(subscribe, shouldShowIosInstallGuide, getServerSnapshot);
}

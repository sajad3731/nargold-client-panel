"use client";

import { useEffect } from "react";

import { useVpnStore } from "./vpn-store";

/** Re-check when the tab comes back into view after this long. */
const STALE_AFTER_MS = 5 * 60_000;

/**
 * Drives the VPN heuristic for the lifetime of the panel shell: checks on
 * mount (when online), again when the browser reports `online`, and when the
 * tab becomes visible after `STALE_AFTER_MS`. The store itself rate-limits.
 */
export function useVpnStatus() {
  const status = useVpnStore((s) => s.status);
  const dismissed = useVpnStore((s) => s.dismissed);
  const closed = useVpnStore((s) => s.closed);
  const dismiss = useVpnStore((s) => s.dismiss);
  const close = useVpnStore((s) => s.close);
  const check = useVpnStore((s) => s.check);

  useEffect(() => {
    if (!useVpnStore.persist.hasHydrated()) {
      void useVpnStore.persist.rehydrate();
    }
  }, []);

  useEffect(() => {
    const run = (options?: { force?: boolean }) => {
      if (!navigator.onLine) return;
      void check(options);
    };
    // A connectivity change can mean a different exit, so it bypasses the
    // 60 s rate limit; the in-flight dedupe still holds.
    const onOnline = () => run({ force: true });
    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const { checkedAt } = useVpnStore.getState();
      if (checkedAt === null || Date.now() - checkedAt > STALE_AFTER_MS) run();
    };

    run();
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [check]);

  return { showAlert: status === "vpn" && !dismissed && !closed, dismiss, close };
}

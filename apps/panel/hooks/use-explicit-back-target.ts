"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useBackStack } from "@/lib/back-stack";

/**
 * Forces browser Back to land on an explicit path via `router.replace`,
 * instead of walking the history stack (important after gateway / payment returns).
 *
 * The sentinel is re-armed on every `popstate` and re-pushed whenever the
 * pathname changes, so Back keeps hitting our handler for the whole flow —
 * not just the first time.
 *
 * Only for a flow in `BACK_SKIPPED_FLOWS`: the sentinels stay in history after the
 * flow exits, and the back stack steps through them so Back can't return here.
 */
export function useExplicitBackTarget(targetHref: string, enabled = true) {
  const router = useRouter();
  const pathname = usePathname();
  const { canGuardBrowserBack } = useBackStack();
  const allowExitRef = useRef(false);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const goToTarget = useCallback(() => {
    allowExitRef.current = true;
    router.replace(targetHref);
  }, [router, targetHref]);

  useEffect(() => {
    // A sentinel pushed mid-traversal would cut off the entries still to step through.
    if (!enabled || !canGuardBrowserBack()) return;

    allowExitRef.current = false;
    window.history.pushState({ __explicitBack: true }, "", window.location.href);

    const onPopState = () => {
      if (allowExitRef.current || !enabledRef.current || !canGuardBrowserBack()) return;
      // Re-arm, then hard-replace so Back never walks history.
      window.history.pushState({ __explicitBack: true }, "", window.location.href);
      goToTarget();
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [enabled, pathname, goToTarget, canGuardBrowserBack]);

  return { goToTarget };
}

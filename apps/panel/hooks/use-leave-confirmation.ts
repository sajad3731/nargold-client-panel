"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useBeforeBack } from "@/lib/back-stack";

interface UseLeaveConfirmationOptions {
  /** Path to navigate to when the user confirms leaving */
  exitHref: string;
  /** When false, history sentinel and popstate handling are inactive */
  enabled?: boolean;
}

interface UseLeaveConfirmationResult {
  isConfirmOpen: boolean;
  /** Open the confirm UI (e.g. in-flow cancel button) */
  requestLeave: () => void;
  /** Confirm exit and `router.replace(exitHref)` */
  confirmLeave: () => void;
  /** Dismiss confirm UI and stay in flow */
  cancelLeave: () => void;
}

/**
 * Intercepts browser Back (and the in-app back button, via a back-stack guard)
 * while a multi-step flow is active.
 * Pushes a history sentinel and re-arms it on every `popstate`, re-pushing it
 * whenever the pathname changes — so Back opens the confirm UI on every step,
 * not just the one the flow was entered on. Confirm navigates via `router.replace`.
 */
export function useLeaveConfirmation({
  exitHref,
  enabled = true,
}: UseLeaveConfirmationOptions): UseLeaveConfirmationResult {
  const router = useRouter();
  const pathname = usePathname();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const allowExitRef = useRef(false);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    allowExitRef.current = false;
    const pushSentinel = () => {
      window.history.pushState({ __leaveConfirmation: true }, "", window.location.href);
    };

    pushSentinel();

    const onPopState = () => {
      if (allowExitRef.current || !enabledRef.current) return;
      pushSentinel();
      setIsConfirmOpen(true);
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [enabled, pathname]);

  // In-app back button: same gate as browser Back.
  useBeforeBack(() => {
    setIsConfirmOpen(true);
    return false;
  }, enabled);

  const requestLeave = useCallback(() => {
    // With the trap idle there is nothing to confirm — leave straight away.
    if (!enabledRef.current) {
      allowExitRef.current = true;
      router.replace(exitHref);
      return;
    }
    setIsConfirmOpen(true);
  }, [exitHref, router]);

  const cancelLeave = useCallback(() => {
    setIsConfirmOpen(false);
  }, []);

  const confirmLeave = useCallback(() => {
    allowExitRef.current = true;
    setIsConfirmOpen(false);
    router.replace(exitHref);
  }, [exitHref, router]);

  return {
    isConfirmOpen,
    requestLeave,
    confirmLeave,
    cancelLeave,
  };
}

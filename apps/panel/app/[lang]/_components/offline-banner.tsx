"use client";

/**
 * Thin persistent bar shown when connectivity drops mid-session.
 *
 * Deliberately not the full-page `OfflineView`: once the app is loaded and the
 * user is looking at their portfolio, replacing the screen wholesale would
 * destroy context they may still want to read. The full page is for a failed
 * navigation; this is for a live session that lost its connection.
 *
 * Fixed at the very top of the viewport, above the header. It publishes its
 * own height as `--offline-banner-height` on `<html>`, which `body` padding
 * and `.app-chrome` (the fixed headers) read so the page shifts down instead
 * of being covered. On iOS it pads the status-bar inset itself, so the
 * measured height includes it and `--header-safe-top` collapses to 0px. When
 * connectivity returns the bar slides up and fades while the variable drops to
 * `0px`, so the header and content animate back in sync with it.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { WifiOff } from "lucide-react";

import faPanel from "@nargold/i18n/locales/fa/panel.json";

import type { ReachabilityStatus } from "@/lib/pwa/reachability";
import { useOnlineStatus } from "@/lib/pwa/use-online-status";

/** Read by `.app-chrome` and `body` padding so the navbar sits under this bar. */
const OFFLINE_BANNER_HEIGHT_VAR = "--offline-banner-height";

/** Matches `duration-300` below, plus slack for a dropped `transitionend`. */
const LEAVE_FALLBACK_MS = 350;

type Phase = "hidden" | "shown" | "leaving";
type OfflineKind = Exclude<ReachabilityStatus, "online">;

export function OfflineBanner() {
  const { status } = useOnlineStatus();
  const bannerRef = useRef<HTMLDivElement>(null);

  // Phase and message are derived from `status` during render (React's
  // "adjust state when a prop changes" pattern) so the bar reacts in the same
  // commit as the status change, with no effect-induced extra frame.
  const [prevStatus, setPrevStatus] = useState(status);
  const [phase, setPhase] = useState<Phase>(status === "online" ? "hidden" : "shown");
  const [kind, setKind] = useState<OfflineKind>(status === "online" ? "offline" : status);

  if (status !== prevStatus) {
    setPrevStatus(status);
    if (status === "online") {
      if (phase === "shown") setPhase("leaving");
    } else {
      setPhase("shown");
      setKind(status);
    }
  }

  // Publish the measured height while shown, `0px` while leaving (so the
  // header and body start sliding up together with the bar), and nothing at
  // all once hidden or unmounted.
  useLayoutEffect(() => {
    const root = document.documentElement;

    if (phase === "hidden") {
      root.style.removeProperty(OFFLINE_BANNER_HEIGHT_VAR);
      return;
    }

    if (phase === "leaving") {
      root.style.setProperty(OFFLINE_BANNER_HEIGHT_VAR, "0px");
      return () => {
        root.style.removeProperty(OFFLINE_BANNER_HEIGHT_VAR);
      };
    }

    const node = bannerRef.current;
    if (!node) return;

    const publish = () => {
      root.style.setProperty(OFFLINE_BANNER_HEIGHT_VAR, `${node.getBoundingClientRect().height}px`);
    };

    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [phase]);

  // Unmount after the exit transition. `transitionend` does the work normally;
  // the timer covers reduced motion (no transition, so no event) and any
  // browser that drops the event while the tab is hidden.
  useEffect(() => {
    if (phase !== "leaving") return;

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => setPhase("hidden"),
      reducedMotion ? 0 : LEAVE_FALLBACK_MS,
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [phase]);

  if (phase === "hidden") return null;

  const message =
    kind === "origin-only" ? faPanel.offline.bannerApiUnreachable : faPanel.offline.bannerOffline;

  const handleTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "opacity") return;
    if (phase === "leaving") setPhase("hidden");
  };

  return (
    <div
      role="status"
      aria-live="polite"
      ref={bannerRef}
      data-state={phase}
      onTransitionEnd={handleTransitionEnd}
      className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center gap-2 bg-destructive px-4 pt-[calc(0.5rem+var(--safe-area-top))] pb-2 text-center text-xs font-medium text-destructive-foreground transition-[opacity,translate] duration-300 ease-out data-[state=leaving]:-translate-y-full data-[state=leaving]:opacity-0 motion-reduce:transition-none"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

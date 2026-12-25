"use client";

/**
 * Branded no-connection view.
 * Layout mirrors `app/[lang]/_components/error-404.tsx`.
 *
 * Two surfaces use it: `app/[lang]/offline/page.tsx` (which the service worker
 * serves when a navigation fails) and any caller that wants a full-page
 * connectivity block. The distinction it draws — no internet vs. our API being
 * unreachable — matters on the networks this panel runs on, where a reachable
 * CDN and an unreachable API is a routine state rather than an edge case.
 */
import React, { useCallback, useState } from "react";
import Image from "next/image";
import { RefreshCw, WifiOff } from "lucide-react";

import faPanel from "@nargold/i18n/locales/fa/panel.json";
import { Button, Spinner } from "@nargold/uikit";

import { useOnlineStatus } from "@/lib/pwa/use-online-status";

interface OfflineViewProps {
  /**
   * Where to go once connectivity is confirmed. Defaults to reloading the
   * current URL, which is right for the SW fallback: the user asked for a real
   * route and got this instead, so retrying means re-requesting what they wanted.
   */
  onRecovered?: () => void;
}

export function OfflineView({ onRecovered }: OfflineViewProps) {
  // Read straight from the fa bundle rather than through `useLanguage()`: this
  // renders as the service worker's offline fallback, where the provider tree
  // above it may never have mounted.
  const dict = faPanel.offline;
  const { status, checking, recheck } = useOnlineStatus();
  const [attempted, setAttempted] = useState(false);

  const handleRetry = useCallback(async () => {
    const next = await recheck();
    setAttempted(true);

    if (next !== "online") return;

    if (onRecovered) {
      onRecovered();
      return;
    }
    window.location.reload();
  }, [recheck, onRecovered]);

  const apiOnlyFailure = status === "origin-only";
  const title = apiOnlyFailure ? dict.apiUnreachableTitle : dict.title;
  const description = apiOnlyFailure ? dict.apiUnreachableDescription : dict.description;

  return (
    <div className="flex min-h-[calc(100dvh-80px)] w-full items-center justify-center">
      <div className="mx-auto flex w-full max-w-[1072px] flex-col-reverse items-center justify-center gap-y-10 p-6 lg:flex-row lg:justify-between lg:px-4">
        <div className="flex flex-col items-center lg:items-start">
          <WifiOff className="h-5 w-5 text-muted-foreground" />
          <h1 className="mt-2 text-3xl font-bold text-foreground">{title}</h1>
          <p className="mt-4 text-center text-sm font-medium text-foreground lg:text-start">
            {description}
          </p>

          <Button
            size="lg"
            className="mt-8 w-full lg:w-auto"
            onClick={() => void handleRetry()}
            disabled={checking}
          >
            {checking ? (
              <>
                <Spinner className="h-4 w-4" />
                {dict.checking}
              </>
            ) : (
              <>
                <RefreshCw className="h-4! w-4!" />
                {dict.retry}
              </>
            )}
          </Button>

          {/*
            Only after a retry that failed. Showing it on first paint would
            state the obvious, and showing it while a probe is running would
            contradict the spinner.
          */}
          {attempted && !checking && status !== "online" ? (
            <p
              className="mt-4 text-center text-sm font-medium text-destructive lg:text-start"
              role="status"
              aria-live="polite"
            >
              {dict.stillOffline}
            </p>
          ) : null}
        </div>

        <Image
          src="/assets/images/errors/error-500.png"
          alt={title}
          width={440}
          height={280}
          className="w-full lg:w-[440px]"
          priority
        />
      </div>
    </div>
  );
}

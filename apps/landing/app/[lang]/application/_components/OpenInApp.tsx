"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Smartphone } from "lucide-react";

import type { Dictionary } from "@nargold/i18n";
import { Button } from "@nargold/uikit";

import { buildAppUrl, sanitizeAppPath } from "@/lib/utils/app-deep-link";

/** How long after the scheme attempt a `hidden` document still counts as "the app opened". */
const APP_OPENED_WINDOW_MS = 2000;

interface OpenInAppProps {
  dictionary: Dictionary;
}

/**
 * Shown on the download page when the URL carries a panel path (`?path=wallet/deposit`).
 * Tries the `nargold://` scheme once through a hidden iframe (silent when the app is not
 * installed) and offers a button for the user-gesture path, which is what iOS needs.
 * The page itself never navigates away, so without the app the user simply stays here.
 */
const OpenInApp = ({ dictionary }: OpenInAppProps) => {
  const searchParams = useSearchParams();
  const path = sanitizeAppPath(searchParams.get("path") ?? searchParams.get("to"));
  const appUrl = path === null ? null : buildAppUrl(path);

  const [appOpened, setAppOpened] = useState(false);
  const attemptedUrl = useRef<string | null>(null);

  useEffect(() => {
    if (appUrl === null || attemptedUrl.current === appUrl) return;
    attemptedUrl.current = appUrl;

    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.tabIndex = -1;
    iframe.style.display = "none";
    iframe.src = appUrl;
    document.body.appendChild(iframe);

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") setAppOpened(true);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const cleanup = () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      iframe.remove();
    };
    const timer = window.setTimeout(cleanup, APP_OPENED_WINDOW_MS);

    return () => {
      window.clearTimeout(timer);
      cleanup();
    };
  }, [appUrl]);

  if (appUrl === null || appOpened) return null;

  const text = dictionary.applicationOpenInApp as Record<string, string> | undefined;

  return (
    <div className="relative z-20 -mb-10 bg-zinc-900 px-7 pt-20 lg:-mb-[120px] lg:px-4 lg:pt-24">
      <div className="mx-auto w-full lg:max-w-[1072px]">
        <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-black/60 p-4 text-white sm:flex-row sm:items-center sm:justify-between lg:p-5">
          <div className="flex items-start gap-3">
            <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-bold">{text?.title}</p>
              <p className="text-xs text-white/70">{text?.hint}</p>
            </div>
          </div>
          <Button asChild variant="brand" className="w-full sm:w-auto">
            <a href={appUrl}>{text?.button}</a>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OpenInApp;

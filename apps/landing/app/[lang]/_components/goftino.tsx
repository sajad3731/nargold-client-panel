"use client";

import { useCallback, useEffect, useState } from "react";
import Script from "next/script";

const GOFTINO_ID = "demo";
const SCRIPT_ID = "goftino-widget";

declare global {
  interface Window {
    Goftino?: {
      open: () => void;
      close: () => void;
      toggle: () => void;
      setWidget: (options: { hasIcon?: boolean }) => void;
    };
    __nargoldGoftinoLoadRequested?: boolean;
  }
}

function getGoftinoSrc(): string {
  const base = `https://www.goftino.com/widget/${GOFTINO_ID}`;
  try {
    const visitor = localStorage.getItem(`goftino_${GOFTINO_ID}`);
    return visitor ? `${base}?o=${visitor}` : base;
  } catch {
    return base;
  }
}

function ensurePointerEventsFix(): void {
  if (document.getElementById("goftino-pointer-events")) return;
  // Radix dialogs/drawers lock <body> with pointer-events: none; the Goftino
  // iframe inherits that and becomes click-through. Force it back on.
  const style = document.createElement("style");
  style.id = "goftino-pointer-events";
  style.textContent = "#goftino_w, #goftino_image_fullscreen { pointer-events: auto !important; }";
  document.head.appendChild(style);
}

function onGoftinoReady(): void {
  window.Goftino?.setWidget({ hasIcon: false });
}

/** Request script mount (idempotent). Used by layout deferral and openGoftino. */
export function requestGoftinoLoad(): void {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return;
  if (typeof window === "undefined") return;
  window.__nargoldGoftinoLoadRequested = true;
  window.dispatchEvent(new Event("nargold-goftino-load"));
}

export const openGoftino = () => {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return;
  requestGoftinoLoad();
  if (window.Goftino) {
    window.Goftino.open();
    return;
  }
  window.addEventListener("goftino_ready", () => window.Goftino?.open(), {
    once: true,
  });
};

/**
 * Loads Goftino only after scroll/pointer interaction, or after a long idle
 * fallback — never during critical hydration. Script uses lazyOnload.
 */
export const Goftino = () => {
  const [shouldLoad, setShouldLoad] = useState(false);

  const enableLoad = useCallback(() => {
    setShouldLoad(true);
  }, []);

  useEffect(() => {
    if (window.__nargoldGoftinoLoadRequested) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of a window flag set by the inline bootstrap script, only available after hydration
      enableLoad();
      return;
    }

    const onInteraction = () => enableLoad();
    const events: Array<keyof WindowEventMap> = ["scroll", "pointerdown", "keydown", "touchstart"];

    for (const event of events) {
      window.addEventListener(event, onInteraction, {
        once: true,
        passive: true,
      });
    }
    window.addEventListener("nargold-goftino-load", onInteraction, {
      once: true,
    });

    // Fallback so support still becomes available on idle pages with no input.
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;
    if (typeof window.requestIdleCallback === "function") {
      idleHandle = window.requestIdleCallback(() => enableLoad(), {
        timeout: 8000,
      });
    } else {
      timeoutHandle = window.setTimeout(enableLoad, 8000);
    }

    return () => {
      for (const event of events) {
        window.removeEventListener(event, onInteraction);
      }
      window.removeEventListener("nargold-goftino-load", onInteraction);
      if (idleHandle !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, [enableLoad]);

  if (!shouldLoad) {
    return null;
  }

  return <GoftinoScript />;
};

function GoftinoScript() {
  useEffect(() => {
    ensurePointerEventsFix();
    window.addEventListener("goftino_ready", onGoftinoReady);
    if (window.Goftino) {
      onGoftinoReady();
    }
    return () => {
      window.removeEventListener("goftino_ready", onGoftinoReady);
    };
  }, []);

  return <Script id={SCRIPT_ID} src={getGoftinoSrc()} strategy="lazyOnload" />;
}

"use client";

import { useEffect } from "react";

import { ThemeProvider, type ThemeProviderProps } from "./theme-provider";
import { Toaster } from "./ui/sonner";

import "@nargold/uikit/styles/globals.css";

export interface UIKitProviderProps {
  children: React.ReactNode;
  themeProps?: Omit<ThemeProviderProps, "children">;
  /**
   * Text direction for RTL/LTR support
   * - "auto": Detect from HTML lang attribute
   * - "rtl": Force right-to-left
   * - "ltr": Force left-to-right
   *
   * When using with @nargold/i18n, pass the direction from the i18n system:
   * ```tsx
   * const direction = getDirection(locale);
   * <UIKitProvider direction={direction}>
   * ```
   */
  direction?: "ltr" | "rtl" | "auto";
  /**
   * Locale code for i18n integration
   * Used for locale-specific styling and Toaster positioning
   */
  locale?: string;
}

function resolveDirection(direction: "ltr" | "rtl" | "auto", locale?: string): "ltr" | "rtl" {
  switch (direction) {
    case "ltr":
    case "rtl":
      return direction;
    case "auto": {
      const lang =
        locale ||
        (typeof document !== "undefined" ? document.documentElement.getAttribute("lang") : null) ||
        (typeof navigator !== "undefined" ? navigator.language : "en") ||
        "en";
      return /^(ar|he|fa|ur|yi|ku|ps|sd|ug|dv)/i.test(lang) ? "rtl" : "ltr";
    }
    default: {
      const _exhaustive: never = direction;
      return _exhaustive;
    }
  }
}

/**
 * UIKitProvider - Initializes all required providers for the UI kit
 *
 * This provider wraps:
 * - ThemeProvider for dark mode support
 * - Toaster (from sonner) for toast notifications
 * - RTL direction support
 *
 * Theme FOUC prevention lives in `<ThemeScript />` in the root layout — do not
 * render a `<script>` here (React 19 will ignore it on the client).
 */
export function UIKitProvider({
  children,
  themeProps,
  direction = "auto",
  locale,
}: UIKitProviderProps) {
  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }

    const html = document.documentElement;
    html.setAttribute("dir", resolveDirection(direction, locale));

    if (locale) {
      html.classList.forEach((cls) => {
        if (cls.startsWith("locale-")) {
          html.classList.remove(cls);
        }
      });
      html.classList.add(`locale-${locale}`);
    }
  }, [direction, locale]);

  const toastPosition = "top-center";
  const toastDir = direction === "auto" ? undefined : direction;

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...themeProps}
    >
      {children}
      <Toaster position={toastPosition} dir={toastDir} />
    </ThemeProvider>
  );
}

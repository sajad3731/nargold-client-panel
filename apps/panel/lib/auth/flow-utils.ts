"use client";

import { digitsOnly } from "@nargold/utils";

const DEFAULT_OTP_EXPIRY_SECONDS = 120;

export function normalizeIranianMobileInput(input: string): string {
  let value = digitsOnly(input);

  if (value.length > 11) {
    value = value.slice(0, 11);
  }

  if (value.length > 0 && !value.startsWith("09")) {
    if (value[0] !== "0") {
      return "";
    }
    if (value.length > 1 && value[1] !== "9") {
      return value.slice(0, 1);
    }
  }

  return value;
}

export function resolveOtpExpiryTimestamp(
  expiresIn: string | number | null | undefined,
  fallbackSeconds = DEFAULT_OTP_EXPIRY_SECONDS,
): number {
  const fallback = Date.now() + fallbackSeconds * 1000;
  if (expiresIn === null || expiresIn === undefined) return fallback;

  const parseNumeric = (value: number): number | null => {
    if (!Number.isFinite(value) || value <= 0) return null;

    // Absolute unix in milliseconds.
    if (value > 1_000_000_000_000) return value;
    // Absolute unix in seconds.
    if (value > 1_000_000_000) return value * 1000;
    // Relative duration in seconds.
    return Date.now() + value * 1000;
  };

  if (typeof expiresIn === "number") {
    return parseNumeric(expiresIn) ?? fallback;
  }

  const trimmed = expiresIn.trim();
  if (!trimmed) return fallback;

  const numericValue = Number(trimmed);
  const fromNumeric = parseNumeric(numericValue);
  if (fromNumeric != null && fromNumeric !== 0) return fromNumeric;

  const parsedDate = Date.parse(trimmed);
  if (Number.isFinite(parsedDate) && parsedDate > 0) {
    return parsedDate;
  }

  return fallback;
}

/** `Number(value)`, or `fallback` when that is 0 or not a number. */
export function numberOr(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return parsed === 0 || Number.isNaN(parsed) ? fallback : parsed;
}

export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

const UTM_KEYS: (keyof UtmParams)[] = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
];

/**
 * Attribution for signups made inside the Nargold app WebView. The app opens
 * the panel without any UTM query, so these fill whatever the URL lacks.
 */
export const APP_WEBVIEW_UTM = {
  utm_source: "nargold-app",
  utm_medium: "webview",
} as const satisfies UtmParams;

/** Extract non-empty UTM params from a query string source (URLSearchParams). */
export function readUtmParams(search: URLSearchParams): UtmParams {
  const utm: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = search.get(key)?.trim();
    if (value !== undefined && value !== "") {
      utm[key] = value;
    }
  }
  return utm;
}

/**
 * UTM fields for the register request: query values always win; inside the app
 * WebView, `APP_WEBVIEW_UTM` fills the keys the query didn't set. Empty values
 * are omitted.
 */
export function buildRegisterUtm(queryUtm: UtmParams | undefined, isNativeApp: boolean): UtmParams {
  const utm: UtmParams = isNativeApp ? { ...APP_WEBVIEW_UTM } : {};
  for (const key of UTM_KEYS) {
    const value = queryUtm?.[key]?.trim();
    if (value !== undefined && value !== "") {
      utm[key] = value;
    }
  }
  return utm;
}

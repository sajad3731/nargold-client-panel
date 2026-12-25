import { CurrencyType } from "@nargold/data";

/**
 * Dev/prod sparkline route currently validates path.currency_type against a
 * crypto allowlist and returns 422 for metal codes (GOLD18, SILVER999, …).
 * Skip those requests so hydration is not blocked by doomed refetches.
 */
const SPARKLINE_UNSUPPORTED_CURRENCIES = new Set<string>([
  CurrencyType.GOLD18,
  CurrencyType.GOLD24,
  CurrencyType.SILVER999,
  CurrencyType.SILVER925,
  CurrencyType.IRR,
]);

export function isSparklineCurrencySupported(currency?: string | null): boolean {
  if (!currency) return false;
  return !SPARKLINE_UNSUPPORTED_CURRENCIES.has(currency);
}

/** HOURLY for the 1-day tab; DAILY for multi-day ranges (OpenAPI contract). */
export function getSparklineQueryParams(days: number): {
  days: number;
  interval: "HOURLY" | "DAILY";
} {
  if (days <= 1) {
    return { days: 1, interval: "HOURLY" };
  }
  return { days, interval: "DAILY" };
}

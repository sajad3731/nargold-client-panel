import { digitsOnly } from "../convert";

/**
 * Normalizes an Iranian IBAN (شبا) for display: converts localized digits and
 * guarantees the `IR` prefix, which the API omits on some payloads.
 *
 * @param sheba - The sheba value, with or without the `IR` prefix
 * @param fallback - Returned when there is no value (default: `'—'`)
 * @returns The sheba prefixed with `IR`, or `fallback`
 * @example
 * formatSheba('123456789012345678901234') // Returns "IR123456789012345678901234"
 * formatSheba('IR1234') // Returns "IR1234"
 * formatSheba(null) // Returns "—"
 */
export const formatSheba = (sheba: string | null | undefined, fallback = "—"): string => {
  if (!sheba) return fallback;
  const raw = String(sheba).trim();
  const digits = digitsOnly(raw.replace(/^IR/i, ""));
  if (!digits) return fallback;
  return `IR${digits}`;
};

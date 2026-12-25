import { convertPersianNumberToEnglishNumber } from "@nargold/utils";

export function normalizeAmountInput(raw: string, maxDecimals: number): string {
  const normalized = convertPersianNumberToEnglishNumber(raw)
    .replace(/[٫]/g, ".")
    .replace(/,/g, "")
    .replace(/[^\d.]/g, "");
  if (!normalized) return "";

  const hasTrailingDot = normalized.endsWith(".");
  const [intRaw = "", ...fractionParts] = normalized.split(".");
  const intPart = intRaw.replace(/^0+(?=\d)/, "");

  if (fractionParts.length === 0) {
    return hasTrailingDot && maxDecimals > 0 ? `${intPart || "0"}.` : intPart;
  }
  if (maxDecimals <= 0) {
    return intPart;
  }

  const fraction = fractionParts.join("").slice(0, maxDecimals);
  if (!fraction) {
    return hasTrailingDot ? `${intPart || "0"}.` : intPart;
  }

  return `${intPart || "0"}.${fraction}`;
}

import { convertPersianNumberToEnglishNumber, persianNumbers } from "../convert/number";
import { toDecimal } from "./decimal";
import type { Irt, MoneyInput, Rial } from "./types";

export interface FormatMoneyOptions {
  locale?: "fa-IR" | "en-US";
  maximumFractionDigits?: number;
  minimumFractionDigits?: number;
  showSign?: boolean;
  fallback?: string;
}

const DEFAULT_FALLBACK = "۰";

function formatDecimal(value: MoneyInput | null | undefined, opts: FormatMoneyOptions): string {
  if (value == null || value === "") return opts.fallback ?? DEFAULT_FALLBACK;
  const d = toDecimal(value);
  if (!d.isFinite()) return opts.fallback ?? DEFAULT_FALLBACK;

  const locale = opts.locale ?? "fa-IR";
  const minFrac = opts.minimumFractionDigits ?? 0;
  const maxFrac = opts.maximumFractionDigits ?? 0;
  const useGrouping = true;

  const asNumber = Number(d.toFixed(maxFrac));
  let formatted: string;
  if (Number.isFinite(asNumber) && d.abs().lt("1e15")) {
    formatted = new Intl.NumberFormat(locale, {
      maximumFractionDigits: maxFrac,
      minimumFractionDigits: minFrac,
      useGrouping,
    }).format(asNumber);
  } else {
    // Fall back to manual grouping when the value exceeds JS number precision.
    formatted = groupAndLocalize(d.toFixed(maxFrac), locale);
  }

  if (opts.showSign && d.gt(0)) {
    return `+${formatted}`;
  }
  return formatted;
}

function groupAndLocalize(numericString: string, locale: "fa-IR" | "en-US"): string {
  const isNeg = numericString.startsWith("-");
  const unsigned = isNeg ? numericString.slice(1) : numericString;
  const [intPart, fracPart] = unsigned.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  let out = fracPart ? `${grouped}.${fracPart}` : grouped;
  if (locale === "fa-IR") {
    out = out
      .split("")
      .map((c) => {
        if (c >= "0" && c <= "9") return persianNumbers[Number(c)];
        if (c === ",") return "٬";
        if (c === ".") return "٫";
        return c;
      })
      .join("");
  }
  return (isNeg ? "-" : "") + out;
}

export function formatIrt(
  value: Irt | MoneyInput | null | undefined,
  opts: FormatMoneyOptions = {},
): string {
  return formatDecimal(value, opts);
}

/**
 * Compact toman for KYC marketing copy. Call only after `isUnlimitedLimit`
 * is false — never format a negative cap as money.
 */
export function formatCompactToman(toman: Irt | MoneyInput | null | undefined): string {
  const amount = toDecimal(toman);
  if (amount.gte(1_000_000_000)) {
    return `${formatIrt(amount.div(1_000_000_000).toFixed())} میلیارد تومان`;
  }
  if (amount.gte(1_000_000)) {
    return `${formatIrt(amount.div(1_000_000).toFixed())} میلیون تومان`;
  }
  return `${formatIrt(toman)} تومان`;
}

export function formatRial(
  value: Rial | MoneyInput | null | undefined,
  opts: FormatMoneyOptions = {},
): string {
  return formatDecimal(value, opts);
}

export function parseIrt(input: string | null | undefined): Irt {
  if (input == null) return "0" as Irt;
  const englishDigits = convertPersianNumberToEnglishNumber(String(input));
  const cleaned = englishDigits.replace(/[\s,٬]/g, "").replace(/٫/g, ".");
  if (cleaned === "" || cleaned === "-" || cleaned === "+") return "0" as Irt;
  const d = toDecimal(cleaned);
  if (!d.isFinite()) return "0" as Irt;
  return d.toFixed() as Irt;
}

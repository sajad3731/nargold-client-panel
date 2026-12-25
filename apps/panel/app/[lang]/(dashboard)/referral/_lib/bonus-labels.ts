import { CurrencyType, type CurrencyMeta } from "@nargold/data";

import { currencyLabel } from "../../trade/_components/trade-math";

/**
 * Bonuses are paid in whatever `bonus_currency_type` says — Toman for IRR,
 * otherwise a quantity of the asset — so the unit label cannot be hardcoded.
 */
export function bonusUnitLabel(currencyType?: CurrencyType | null): string {
  if (!currencyType) return "تومان";
  if (currencyType === CurrencyType.IRR) return "تومان";
  return "گرم";
}

const UNIT_LABELS_FA: Record<string, string> = {
  GRAM: "گرم",
  MESGHAL: "مثقال",
  OUNCE: "انس",
};

/**
 * Unit label straight off the currency meta: Toman for the Rial-backed wallet
 * (remapped IRR → TMN upstream), the metal unit for weighted assets, and the
 * asset's own name for anything counted in pieces (coins).
 */
export function currencyUnitLabel(meta: CurrencyMeta): string {
  if (meta.code === "TMN" || meta.code === "IRR") return "تومان";
  const unit = meta.unit ? UNIT_LABELS_FA[meta.unit] : undefined;
  return unit ?? meta.persian_name;
}

/** "کارمزد خرید طلا" — the traded asset the bonus was earned on. */
export function bonusDescription(tradeCurrencyType?: CurrencyType | null): string {
  if (!tradeCurrencyType) return "-";
  return `کارمزد خرید ${currencyLabel(tradeCurrencyType, "طلا")}`;
}

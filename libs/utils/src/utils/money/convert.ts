import { isUnlimitedLimit } from "./arithmetic";
import { toDecimal, toExactString } from "./decimal";
import type { Irt, MoneyInput, Rial } from "./types";

const RIAL_PER_TMN = 10;
const UNLIMITED_IRT = "-1" as Irt;

export function rialToIrt(value: Rial | MoneyInput | null | undefined): Irt {
  const d = toDecimal(value).div(RIAL_PER_TMN);
  return d.toFixed(0) as Irt;
}

/**
 * IRR → IRT for KYC *maximum* fields. A negative IRR sentinel stays a
 * negative IRT (`-1`) so `rialToIrt`'s integer rounding cannot collapse a
 * small negative cap to `0`.
 */
export function rialCapToIrt(value: Rial | MoneyInput | null | undefined): Irt {
  if (isUnlimitedLimit(value)) return UNLIMITED_IRT;
  return rialToIrt(value);
}

/**
 * Like {@link rialToIrt}, but truncates any fractional Toman — TMN is
 * displayed as a whole-number currency (`0.9 → 0`, `9999.999 → 9999`).
 * Use for fields that the UI must render as an integer Toman amount.
 */
export function rialToIrtFloor(value: Rial | MoneyInput | null | undefined): Irt {
  const d = toDecimal(value).div(RIAL_PER_TMN).trunc();
  return toExactString(d) as Irt;
}

export function irtToRial(value: Irt | MoneyInput | null | undefined): Rial {
  const d = toDecimal(value).mul(RIAL_PER_TMN);
  return toExactString(d) as Rial;
}

export function toIrt(value: MoneyInput | null | undefined): Irt {
  return toExactString(toDecimal(value)) as Irt;
}

export function toRial(value: MoneyInput | null | undefined): Rial {
  return toExactString(toDecimal(value)) as Rial;
}

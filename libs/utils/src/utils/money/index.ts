export type { Rial, Irt, MoneyInput } from "./types";

export { rialToIrt, rialToIrtFloor, rialCapToIrt, irtToRial, toIrt, toRial } from "./convert";

export {
  addIrt,
  subIrt,
  mulIrt,
  divIrt,
  compareIrt,
  isZeroIrt,
  isNegativeIrt,
  isUnlimitedLimit,
  remainingDailyLimit,
  isDailyCapExhausted,
  isAmountOverDailyRemaining,
  absIrt,
  negIrt,
  maxIrt,
  minIrt,
  percentOfIrt,
  ratioToPercent,
} from "./arithmetic";

export {
  formatIrt,
  formatRial,
  formatCompactToman,
  parseIrt,
  type FormatMoneyOptions,
} from "./format";

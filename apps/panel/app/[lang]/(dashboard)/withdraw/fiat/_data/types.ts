import type { BankAccountItemOutputDTOV1 } from "@nargold/data";
import { maxIrt, minIrt, mulIrt, ratioToPercent, type Irt } from "@nargold/utils";

export type WithdrawStep = "form" | "success";

export interface SubmittedWithdrawal {
  withdrawUuid: string;
  amountToman: Irt;
  serviceFee: Irt;
  finalAmountToman: Irt;
  destinationBankAccountUuid: string;
  destinationSheba: string;
  destinationBankType: string;
  createdAt: string;
  withdrawStatusType: string;
}

export interface WithdrawDraft {
  destinationAccount: BankAccountItemOutputDTOV1 | null;
  amountToman: Irt | null;
}

export const EMPTY_DRAFT: WithdrawDraft = {
  destinationAccount: null,
  amountToman: null,
};

export interface WithdrawFeeConfig {
  /** Fee ratio in [0, 1] (e.g. 0.02 = 2%), straight from the server config. */
  percent: string;
  /** Lower clamp for the fee, in Toman. */
  minToman: Irt;
  /** Upper clamp for the fee, in Toman. */
  maxToman: Irt;
}

/**
 * Service fee = amount × percent, clamped to [minToman, maxToman].
 * Fractional Toman are dropped (floor) before clamping. With no active config
 * (maxToman = 0) the fee is 0.
 */
export function calcServiceFee(
  amountToman: Irt | string | number,
  feeConfig: WithdrawFeeConfig,
): Irt {
  const raw = mulIrt(amountToman, feeConfig.percent).split(".")[0] as Irt;
  return minIrt(maxIrt(raw, feeConfig.minToman), feeConfig.maxToman);
}

export { ratioToPercent };

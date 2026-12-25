import { irtToRial, type Irt } from "@nargold/utils";

import type { CreateManualDepositRestInputDTOV1 } from "../generated/model/createManualDepositRestInputDTOV1";

export type CreateManualDepositInputIrt = Omit<CreateManualDepositRestInputDTOV1, "amount"> & {
  amount: Irt | string | number;
};

export function serializeCreateManualDepositBody(
  body: CreateManualDepositInputIrt,
): CreateManualDepositRestInputDTOV1 {
  return {
    ...body,
    amount: irtToRial(body.amount),
  };
}

import { irtToRial, type Irt } from "@nargold/utils";

import type { RequestInstantWithdrawRestInputDTOV1 } from "../generated/model/requestInstantWithdrawRestInputDTOV1";

export type RequestInstantWithdrawInputIrt = Omit<
  RequestInstantWithdrawRestInputDTOV1,
  "amount"
> & {
  amount: Irt | string | number;
};

export function serializeRequestInstantWithdrawBody(
  body: RequestInstantWithdrawInputIrt,
): RequestInstantWithdrawRestInputDTOV1 {
  return {
    ...body,
    amount: irtToRial(body.amount),
  };
}

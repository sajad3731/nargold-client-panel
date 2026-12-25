import { useMutation, type UseMutationOptions } from "@tanstack/react-query";

import {
  serializeCreateManualDepositBody,
  type CreateManualDepositInputIrt,
} from "../fiat/serialize-create-deposit";
import {
  serializeRequestInstantWithdrawBody,
  type RequestInstantWithdrawInputIrt,
} from "../fiat/serialize-request-withdraw";
import {
  apiRouterTypeFIATCreateManualDeposit,
  apiRouterTypeFIATRequestInstantWithdraw,
  otcCreateLimitOrder,
  otcPreviewLimitOrder,
  type ApiRouterTypeFIATCreateManualDepositMutationError,
  type apiRouterTypeFIATCreateManualDepositResponseSuccess,
  type ApiRouterTypeFIATRequestInstantWithdrawMutationError,
  type apiRouterTypeFIATRequestInstantWithdrawResponseSuccess,
  type OtcCreateLimitOrderMutationError,
  type otcCreateLimitOrderResponseSuccess,
  type OtcPreviewLimitOrderMutationError,
  type otcPreviewLimitOrderResponseSuccess,
} from "../generated/api";
import { normalizeTradePreview, type TradePreviewNormalized } from "../otc/normalize-preview";
import { normalizeOTCTrade, type OTCTradeNormalized } from "../otc/normalize-trade";
import {
  serializeCreateLimitOrderBody,
  type CreateLimitOrderInputIrt,
} from "../otc/serialize-limit-order";

interface ManualDepositVariables {
  userUuid: string;
  data: CreateManualDepositInputIrt;
}

interface RequestInstantWithdrawVariables {
  userUuid: string;
  data: RequestInstantWithdrawInputIrt;
}

export function useApiRouterTypeFIATCreateManualDepositSerialized<TContext = unknown>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      apiRouterTypeFIATCreateManualDepositResponseSuccess,
      ApiRouterTypeFIATCreateManualDepositMutationError,
      ManualDepositVariables,
      TContext
    >,
    "mutationFn"
  >;
}) {
  return useMutation<
    apiRouterTypeFIATCreateManualDepositResponseSuccess,
    ApiRouterTypeFIATCreateManualDepositMutationError,
    ManualDepositVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: ({ userUuid, data }) =>
      apiRouterTypeFIATCreateManualDeposit(userUuid, serializeCreateManualDepositBody(data)),
  });
}

export function useApiRouterTypeFIATRequestInstantWithdrawSerialized<TContext = unknown>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      apiRouterTypeFIATRequestInstantWithdrawResponseSuccess,
      ApiRouterTypeFIATRequestInstantWithdrawMutationError,
      RequestInstantWithdrawVariables,
      TContext
    >,
    "mutationFn"
  >;
}) {
  return useMutation<
    apiRouterTypeFIATRequestInstantWithdrawResponseSuccess,
    ApiRouterTypeFIATRequestInstantWithdrawMutationError,
    RequestInstantWithdrawVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: ({ userUuid, data }) =>
      apiRouterTypeFIATRequestInstantWithdraw(userUuid, serializeRequestInstantWithdrawBody(data)),
  });
}

interface LimitOrderVariables {
  userUuid: string;
  data: CreateLimitOrderInputIrt;
}

export type OtcPreviewLimitOrderResponseNormalized = Omit<
  otcPreviewLimitOrderResponseSuccess,
  "data"
> & { data: TradePreviewNormalized };

export type OtcCreateLimitOrderResponseNormalized = Omit<
  otcCreateLimitOrderResponseSuccess,
  "data"
> & { data: OTCTradeNormalized };

/** Limit-order proforma: Toman in (price, quote amount), normalized proforma out. */
export function useOtcPreviewLimitOrderSerialized<TContext = unknown>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      OtcPreviewLimitOrderResponseNormalized,
      OtcPreviewLimitOrderMutationError,
      LimitOrderVariables,
      TContext
    >,
    "mutationFn"
  >;
}) {
  return useMutation<
    OtcPreviewLimitOrderResponseNormalized,
    OtcPreviewLimitOrderMutationError,
    LimitOrderVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: async ({ userUuid, data }) => {
      const response = await otcPreviewLimitOrder(userUuid, serializeCreateLimitOrderBody(data));
      return { ...response, data: normalizeTradePreview(response.data) };
    },
  });
}

/** Places a limit order: Toman in, the normalized OPEN order out. */
export function useOtcCreateLimitOrderSerialized<TContext = unknown>(options?: {
  mutation?: Omit<
    UseMutationOptions<
      OtcCreateLimitOrderResponseNormalized,
      OtcCreateLimitOrderMutationError,
      LimitOrderVariables,
      TContext
    >,
    "mutationFn"
  >;
}) {
  return useMutation<
    OtcCreateLimitOrderResponseNormalized,
    OtcCreateLimitOrderMutationError,
    LimitOrderVariables,
    TContext
  >({
    ...options?.mutation,
    mutationFn: async ({ userUuid, data }) => {
      const response = await otcCreateLimitOrder(userUuid, serializeCreateLimitOrderBody(data));
      return { ...response, data: normalizeOTCTrade(response.data) };
    },
  });
}

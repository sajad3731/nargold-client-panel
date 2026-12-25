import {
  OTCTradeStatusType,
  TradeSideType,
  type OTCLimitOrderCancelReasonType,
  type OTCTradeNormalized,
} from "@nargold/data";
import { decimalize } from "@nargold/utils";

export interface OrderStatusView {
  label: string;
  className: string;
}

/** Status of a limit order as the order history shows it. */
export function limitOrderStatus(order: OTCTradeNormalized): OrderStatusView {
  const isBuy = order.side === TradeSideType.BUY;
  switch (order.status_type) {
    case OTCTradeStatusType.OPEN:
      return { label: "در انتظار", className: "text-amber-500" };
    case OTCTradeStatusType.COMPLETED:
      return { label: isBuy ? "خریداری شده" : "فروخته شده", className: "text-success" };
    case OTCTradeStatusType.CANCELED:
      return { label: "لغو شده", className: "text-destructive" };
    case OTCTradeStatusType.EXPIRED:
      return { label: "منقضی شده", className: "text-muted-foreground" };
    case OTCTradeStatusType.FAILED:
    case OTCTradeStatusType.INCOMPLETE:
      return { label: "ناموفق", className: "text-destructive" };
    case OTCTradeStatusType.INITIAL:
    case OTCTradeStatusType.PENDING:
    case OTCTradeStatusType.SENT:
    case OTCTradeStatusType.AWAITING_FULFILLMENT:
      return { label: "در حال اجرا", className: "text-muted-foreground" };
  }
}

const CANCEL_REASON_LABEL: Record<OTCLimitOrderCancelReasonType, string> = {
  USER: "لغو توسط شما",
  ADMIN: "لغو توسط پشتیبانی",
  MARKET_INACTIVE: "غیرفعال شدن بازار",
  LIMIT_ORDER_DISABLED: "غیرفعال شدن معامله با قیمت مشخص",
  USER_INACTIVE: "غیرفعال شدن حساب کاربری",
};

/** "علت لغو" of a canceled limit order; null when it is not canceled or the API gives no reason. */
export function limitOrderCancelReason(order: OTCTradeNormalized): string | null {
  if (order.status_type !== OTCTradeStatusType.CANCELED) return null;
  const reason = order.cancel_reason_type;
  return reason == null ? null : (CANCEL_REASON_LABEL[reason] ?? null);
}

/** Figures of one limit order, side-resolved (see `normalizeOTCTrade`). */
export function limitOrderFigures(order: OTCTradeNormalized) {
  const isBuy = order.side === TradeSideType.BUY;
  const filled = order.status_type === OTCTradeStatusType.COMPLETED;
  // BUY: Toman in, grams out. SELL: grams in, Toman out. The actual output
  // exists only once the order has filled; until then the expected one stands.
  const output = filled
    ? (order.output_amount ?? order.expected_output_amount)
    : order.expected_output_amount;
  const grams = isBuy ? output : order.input_amount;
  const total = isBuy ? order.input_amount : output;
  const fee = isBuy
    ? decimalize(order.fee_amount).add(order.insurance_fee_amount).toFixed(0)
    : order.fee_amount;
  return {
    isBuy,
    grams: decimalize(grams).toFixed(),
    total,
    fee,
    limitPrice: order.limit_price ?? order.applied_price,
    orderValue: order.total_value,
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days left until an open order expires (0 once it is due). */
export function daysUntil(iso: string | null | undefined, now = Date.now()): number | null {
  if (iso == null) return null;
  const left = new Date(iso).getTime() - now;
  if (Number.isNaN(left)) return null;
  return Math.max(0, Math.ceil(left / DAY_MS));
}

import { OTCTradeStatusType } from "@nargold/data";

import { formatJalaliHistoryDateTime } from "@/lib/datetime/jalali";

export interface StatusBadge {
  label: string;
  className: string;
}

/** Jalali date-time for history rows, e.g. "۱۴۰۴/۱۱/۲۱ | ۲:۴۹". */
export function formatHistoryDate(value?: string | null): string {
  return formatJalaliHistoryDateTime(value);
}

const FIAT_FAILED = ["FAILED", "REVERSED", "ADMIN_REJECTED"];

const FAILED_BADGE: StatusBadge = {
  label: "رد شده",
  className: "text-destructive",
};
const SUCCESS_BADGE: StatusBadge = { label: "موفق", className: "text-success" };
const PENDING_BADGE: StatusBadge = {
  label: "در حال بررسی...",
  className: "text-muted-foreground",
};

/**
 * Deposit buckets. A deposit is money arriving, so an admin approval is the
 * end of the line and counts as success.
 */
export function fiatDepositStatusBadge(status: string): StatusBadge {
  if (status === "SUCCESSFUL" || status === "ADMIN_APPROVED") return SUCCESS_BADGE;
  if (FIAT_FAILED.includes(status)) return FAILED_BADGE;
  return PENDING_BADGE;
}

/**
 * Withdraw buckets. Deliberately not shared with deposits: for a withdrawal
 * `ADMIN_APPROVED` and `SENT` mean the transfer has been handed to the bank but
 * the money has NOT landed yet, so reporting them as "موفق" tells the user the
 * withdrawal completed when it has not.
 */
export function fiatWithdrawStatusBadge(status: string): StatusBadge {
  if (status === "SUCCESSFUL") return SUCCESS_BADGE;
  if (FIAT_FAILED.includes(status)) return FAILED_BADGE;
  if (status === "SENT" || status === "ADMIN_APPROVED")
    return { label: "در صف بانکی", className: "text-muted-foreground" };
  if (status === "INITIATED") return { label: "ثبت شده", className: "text-muted-foreground" };
  return PENDING_BADGE;
}

export function tradeStatusBadge(status: OTCTradeStatusType): StatusBadge {
  if (status === OTCTradeStatusType.COMPLETED) return { label: "موفق", className: "text-success" };
  if (status === OTCTradeStatusType.FAILED || status === OTCTradeStatusType.EXPIRED)
    return { label: "ناموفق", className: "text-destructive" };
  // Limit orders: resting until the market reaches their price, or withdrawn.
  if (status === OTCTradeStatusType.OPEN)
    return { label: "در انتظار", className: "text-amber-500" };
  if (status === OTCTradeStatusType.CANCELED)
    return { label: "لغو شده", className: "text-destructive" };
  return { label: "درحال انجام", className: "text-muted-foreground" };
}

export function depositTypeLabel(type: string): string {
  switch (type) {
    case "ACCOUNT_TO_ACCOUNT":
      return "حساب به حساب";
    case "CARD_TO_CARD":
      return "کارت به کارت";
    case "MANUAL":
      return "دستی";
    default:
      return type;
  }
}

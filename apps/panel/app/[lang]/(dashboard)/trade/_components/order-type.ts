import { CurrencyType } from "@nargold/data";

/**
 * The /trade route serves both order types; `?type=limit` picks the limit form
 * and anything else (or nothing) is the market form.
 */
export type TradeOrderType = "market" | "limit";

export const TRADE_ORDER_TYPE_PARAM = "type";

export function parseTradeOrderType(value: string | null | undefined): TradeOrderType {
  return value === "limit" ? "limit" : "market";
}

export function buildTradeHref({
  mode,
  metalType,
  type,
}: {
  mode?: string | null;
  metalType?: string | null;
  type?: TradeOrderType;
}): string {
  const params = new URLSearchParams();
  params.set("mode", mode ?? "buy");
  params.set("metal_type", metalType ?? "GOLD18");
  if (type === "limit") params.set(TRADE_ORDER_TYPE_PARAM, type);
  return `/trade?${params.toString()}`;
}

/**
 * Metals the limit form trades, matching the rest of the panel (dashboard
 * cards, price chart, live price bar): GOLD18 for gold, SILVER999 for silver.
 */
export const LIMIT_TRADE_METALS: readonly CurrencyType[] = [
  CurrencyType.GOLD18,
  CurrencyType.SILVER999,
];

export function isLimitTradeMetal(code: string): boolean {
  return (LIMIT_TRADE_METALS as readonly string[]).includes(code);
}

/**
 * `metal_type` of a limit-form URL resolved to a limit metal: any silver
 * (e.g. a SILVER925 link) is the primary silver SILVER999; anything else that
 * is not a limit metal, or nothing, is GOLD18.
 */
export function resolveLimitMetal(value: string | null | undefined): CurrencyType {
  if (value != null && isLimitTradeMetal(value)) return value as CurrencyType;
  if (value?.startsWith("SILVER") === true) return CurrencyType.SILVER999;
  return CurrencyType.GOLD18;
}

/** Whether a metal code is gold (asset imagery differs per metal). */
export function isGoldMetal(code: string): boolean {
  return code.startsWith("GOLD");
}

/**
 * Switches the /trade form in place (market, side, order type) by rewriting
 * the query string with the native History API.
 *
 * Not `router.push` / `router.replace`: those run a server navigation for a
 * search-param-only change, which re-renders the page segment and remounts the
 * whole trade island — the form flickers, its queries restart, and a picker
 * that is still closing reopens on the new instance. Next syncs native history
 * writes into `useSearchParams`, so the form re-renders in place instead and
 * its own reset effects (keyed on mode / metal) blank it.
 *
 * `null` state on purpose: a state carrying Next's internal flag makes its
 * `replaceState` patch treat the call as its own and skip the router update,
 * leaving `useSearchParams` stale.
 *
 * Replace, not push: a side or metal switch is a setting of the form, not a
 * page the back button should step through.
 */
export function replaceTradeHref(href: string): void {
  if (typeof window === "undefined") return;
  if (href === `${window.location.pathname}${window.location.search}`) return;
  window.history.replaceState(null, "", href);
}

/** Order-history route of the limit form. */
export const LIMIT_ORDERS_HREF = "/trade/orders";

/**
 * Builders for links that leave the landing site for the panel app, so the
 * panel's URL shape (and the signin redirect convention) lives in one place.
 */

const PANEL = process.env.NEXT_PUBLIC_PANEL_URL ?? "";

/** Panel-relative trade path. */
const TRADE_PATH = "/trade";

/** Absolute panel URL for an arbitrary panel path. */
export function panelUrl(path = "/"): string {
  return `${PANEL}${path}`;
}

interface TradeCtaOptions {
  /**
   * Only knowable in a client component (see `useSignedIn`). Server-rendered
   * CTAs leave it unset and always route through signin — that URL is correct
   * either way, because the panel forwards an already-signed-in visitor
   * straight to `?redirect=`. Passing it just skips the extra hop.
   */
  signedIn?: boolean;
}

/** Target for a "trade" CTA. */
export function panelTradeCta({ signedIn = false }: TradeCtaOptions = {}): string {
  // TRADE_PATH is a plain constant path, so it needs no encoding; keeping it
  // raw also keeps the signed-out href identical to what it was before.
  return signedIn ? panelUrl(TRADE_PATH) : panelUrl(`/signin?redirect=${TRADE_PATH}`);
}

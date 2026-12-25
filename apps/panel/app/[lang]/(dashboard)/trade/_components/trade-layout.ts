/**
 * Shared frame of the market and limit trade forms. Both order types render
 * through these, so switching between them keeps the width, padding and
 * vertical rhythm unchanged.
 */

/** Desktop page column under the live price bar: order-type tabs and content. */
export const TRADE_FRAME_CLASS = "mx-auto w-full max-w-[1072px] lg:px-4 lg:pt-6";

/** Gap between the order-type tabs and the form card on desktop. */
export const TRADE_CONTENT_OFFSET_CLASS = "lg:mt-6";

/** The form card itself (fills the viewport on mobile). */
export const TRADE_CARD_CLASS =
  "relative mx-auto h-[calc(100dvh-188px)] w-full max-w-[500px] rounded-3xl bg-background p-4 lg:h-fit lg:p-6";

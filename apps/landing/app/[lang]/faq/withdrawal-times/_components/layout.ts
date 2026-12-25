/**
 * Shared spacing for this page so every section lines up on the same grid
 * (8px rhythm): one gutter, one container width, one vertical rhythm.
 */
export const SECTION_X = "px-4 md:px-8";
export const SECTION_Y = "py-12 md:py-16 lg:py-20";
export const CONTAINER = "mx-auto w-full max-w-[1072px]";
/** Gap between a section header and the content under it. */
export const HEADER_GAP = "mt-8 md:mt-10 lg:mt-12";
export const SECTION_TITLE = "text-xl font-bold text-foreground md:text-2xl lg:text-3xl";
export const CARD = "rounded-xl border-muted bg-primary-foreground p-5 shadow-none md:p-6";
/** Entrance: short fade-up, skipped entirely for reduced-motion users. Stagger with `[animation-delay:…]`. */
export const ENTER =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500 motion-safe:ease-out motion-safe:fill-mode-both";
/** Hover affordance for static info cards: border tint only, so nothing shifts. */
export const CARD_HOVER = "group transition-colors duration-200 hover:border-brand/40";

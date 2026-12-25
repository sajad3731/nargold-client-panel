import * as React from "react";

const subscribe = () => () => {};

/**
 * `false` on the server and while hydrating, `true` afterwards. Use it to gate
 * browser-only output without a hydration mismatch.
 */
export function useIsClient(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * `AbortSignal` that aborts after `ms`.
 *
 * `AbortSignal.timeout` is unsupported on older WebKit, which is exactly the
 * browser most likely to be running this as an installed PWA on iOS, so fall
 * back to a manual controller there. Returns `undefined` where even
 * `AbortController` is missing — `fetch` then just runs without a timeout.
 */
export function timeoutSignal(ms: number): AbortSignal | undefined {
  if (typeof AbortSignal !== "undefined" && "timeout" in AbortSignal) {
    return AbortSignal.timeout(ms);
  }
  if (typeof AbortController === "undefined") return undefined;
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms);
  return controller.signal;
}

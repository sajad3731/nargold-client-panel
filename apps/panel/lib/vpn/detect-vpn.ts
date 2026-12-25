/**
 * VPN detection — a client-side HEURISTIC, not a verdict.
 *
 * The backend has no VPN endpoint, so the panel asks Cloudflare's trace
 * endpoint (`/cdn-cgi/trace`, served with `access-control-allow-origin: *`)
 * which country the request appears to come from and treats
 * "exit country ≠ IR" as "probably on a VPN". That is the whole signal: no
 * WebRTC leaks, no third-party geo APIs (most are blocked from Iran), no
 * timezone guessing.
 *
 * It errs on the side of silence. Any failure — timeout, network error,
 * non-OK response, missing `loc` — resolves to `false`, so a broken probe can
 * never produce a banner. False negatives are accepted; false positives are
 * not. Nothing in the app may be gated on this result; it only feeds a
 * dismissible warning.
 *
 * Swap the body of `detectVpn` for a backend call if one ever exists. The
 * store and hook do not care where the boolean comes from.
 */
import { timeoutSignal } from "@/lib/pwa/timeout-signal";

const TRACE_URL = "https://www.cloudflare.com/cdn-cgi/trace";
const TRACE_TIMEOUT_MS = 3000;
const HOME_COUNTRY = "IR";

/** Parse Cloudflare's `key=value` line format into a map. */
function parseTrace(body: string): Map<string, string> {
  const entries = new Map<string, string>();
  for (const line of body.split("\n")) {
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    entries.set(line.slice(0, eq).trim(), line.slice(eq + 1).trim());
  }
  return entries;
}

/** `true` only when the probe answered and its exit country is not Iran. */
export async function detectVpn(): Promise<boolean> {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return false;
  if (typeof fetch === "undefined") return false;
  try {
    const response = await fetch(TRACE_URL, {
      cache: "no-store",
      signal: timeoutSignal(TRACE_TIMEOUT_MS),
    });
    if (!response.ok) return false;
    const loc = parseTrace(await response.text()).get("loc");
    return loc !== undefined && loc !== "" && loc !== HOME_COUNTRY;
  } catch {
    return false;
  }
}

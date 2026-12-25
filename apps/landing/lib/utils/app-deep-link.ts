/**
 * Deep-link helpers for the native Nargold app.
 *
 * The native shell registers the custom scheme `nargold://` and accepts a PATH ONLY:
 * `nargold://<path>?<query>` opens the panel at that path. The same rules live in the
 * native resolver (separate repo) and are duplicated here on purpose: the web side must
 * never hand the app anything the app itself would reject.
 */

export const APP_SCHEME = "nargold";

/** `https:`, `javascript:`, `nargold:` … anywhere at the start of the path. */
const EMBEDDED_SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

/** Backslashes, whitespace and control characters never belong in a panel path. */
const FORBIDDEN_CHARS_RE = /[\\\s\p{Cc}]/u;

const isUnsafe = (value: string): boolean =>
  value.length === 0 ||
  value.startsWith("/") ||
  EMBEDDED_SCHEME_RE.test(value) ||
  FORBIDDEN_CHARS_RE.test(value);

/**
 * Normalises a user-supplied panel path (from `?path=` / `?to=`) into something safe to
 * put after `nargold://`, or returns `null` when it must be ignored.
 *
 * Accepts `wallet/deposit`, `/wallet/deposit`, `trade?symbol=GOLD`.
 * Rejects empty values, protocol-relative (`//host`), embedded schemes (`https://…`),
 * backslashes / whitespace / control characters, and any `..` segment (also after
 * percent-decoding; a malformed escape sequence is rejected as well).
 */
export function sanitizeAppPath(raw: string | null): string | null {
  if (raw === null) return null;
  if (raw.startsWith("//")) return null;

  const path = raw.replace(/^\/+/, "");
  if (isUnsafe(path)) return null;

  const queryIndex = path.indexOf("?");
  const pathname = queryIndex === -1 ? path : path.slice(0, queryIndex);

  let decodedPathname: string;
  try {
    decodedPathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (isUnsafe(decodedPathname)) return null;
  if (decodedPathname.split("/").some((segment) => segment === "..")) return null;

  return path;
}

/** `wallet/deposit` → `nargold://wallet/deposit`. Pass only a `sanitizeAppPath` result. */
export function buildAppUrl(path: string): string {
  return `${APP_SCHEME}://${path}`;
}

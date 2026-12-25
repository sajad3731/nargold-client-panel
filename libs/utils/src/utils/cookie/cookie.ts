/**
 * Minimal `document.cookie` helpers.
 *
 * Everything goes through a {@link CookieJar} so the logic can run (and be
 * tested) without a DOM. The default jar is the real `document.cookie` and is
 * a no-op / empty on the server.
 */

export interface CookieJar {
  /** The raw `document.cookie` string (`a=1; b=2`). */
  read(): string;
  /** Assigns one `Set-Cookie`-style string to `document.cookie`. */
  write(value: string): void;
}

const documentJar: CookieJar = {
  read: () => (typeof document === "undefined" ? "" : document.cookie),
  write: (value) => {
    if (typeof document === "undefined") return;
    document.cookie = value;
  },
};

export type CookieSameSite = "Lax" | "Strict" | "None";

export interface WriteCookieOptions {
  /**
   * `Domain` attribute, e.g. `example.com`, so the cookie is visible on every
   * sibling subdomain. Leave unset for a host-only cookie (local dev: cookies
   * are already shared across ports on one host).
   */
  domain?: string;
  /** Lifetime in seconds. `0` expires the cookie immediately. */
  maxAgeSeconds: number;
  /** Adds `Secure`. Must be `false` on plain http or the browser drops the write. */
  secure: boolean;
  /** Defaults to `Lax`. */
  sameSite?: CookieSameSite;
  /** Defaults to `/`. */
  path?: string;
}

export interface ClearCookieOptions {
  /** Must match the `domain` the cookie was written with, if any. */
  domain?: string;
  /** Defaults to `/`. */
  path?: string;
}

/** `true` when the page is served over https (so `Secure` cookies are writable). */
export function isSecureContext(): boolean {
  return typeof location !== "undefined" && location.protocol === "https:";
}

function cookiePairs(jar: CookieJar): string[] {
  const raw = jar.read();
  return raw === "" ? [] : raw.split(";").map((part) => part.trim());
}

/** Decoded value of the first cookie named `name`, or `null` when absent. */
export function readCookie(name: string, jar: CookieJar = documentJar): string | null {
  const prefix = `${name}=`;
  const match = cookiePairs(jar).find((pair) => pair.startsWith(prefix));
  if (match === undefined) return null;
  const value = match.slice(prefix.length);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** `true` when a cookie named `name` is present (even with an empty value). */
export function hasCookie(name: string, jar: CookieJar = documentJar): boolean {
  return readCookie(name, jar) !== null;
}

function expiredCookie(name: string, path: string, domain?: string): string {
  const domainAttr = domain === undefined || domain === "" ? "" : `; Domain=${domain}`;
  return `${name}=; Path=${path}; Max-Age=0; SameSite=Lax${domainAttr}`;
}

/**
 * Writes `name=value` with the given attributes.
 *
 * When `domain` is set, any host-only cookie of the same name is expired
 * first, so a browser that already holds one does not end up serving two
 * cookies of the same name with different scopes.
 */
export function writeCookie(
  name: string,
  value: string,
  { domain, maxAgeSeconds, secure, sameSite = "Lax", path = "/" }: WriteCookieOptions,
  jar: CookieJar = documentJar,
): void {
  const hasDomain = domain !== undefined && domain !== "";
  if (hasDomain) {
    jar.write(expiredCookie(name, path));
  }

  const domainAttr = hasDomain ? `; Domain=${domain}` : "";
  const secureAttr = secure ? "; Secure" : "";
  jar.write(
    `${name}=${encodeURIComponent(value)}` +
      `; Path=${path}; Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}` +
      `; SameSite=${sameSite}${domainAttr}${secureAttr}`,
  );
}

/**
 * Expires `name`.
 *
 * A cookie written with a `Domain` attribute cannot be deleted by a write
 * without one, and vice versa. Clearing both variants covers a cookie written
 * after the domain was configured *and* a host-only one left behind by a
 * session that started before it — otherwise a stale marker would stay
 * readable on sibling hosts and keep claiming the visitor is signed in.
 */
export function clearCookie(
  name: string,
  { domain, path = "/" }: ClearCookieOptions = {},
  jar: CookieJar = documentJar,
): void {
  jar.write(expiredCookie(name, path));
  if (domain !== undefined && domain !== "") {
    jar.write(expiredCookie(name, path, domain));
  }
}

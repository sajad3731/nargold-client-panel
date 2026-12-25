import { afterEach, describe, expect, it, vi } from "vitest";

import {
  clearCookie,
  hasCookie,
  isSecureContext,
  readCookie,
  writeCookie,
  type CookieJar,
} from "../../utils/cookie";

/**
 * Tiny model of a browser cookie store: one slot per (name, domain), honours
 * `Max-Age=0` as deletion, exposes `name=value` pairs on read. Keeps every raw
 * write so attribute strings can be asserted too.
 */
function createFakeJar(): CookieJar & { writes: string[]; store: Map<string, string> } {
  const store = new Map<string, string>();
  const writes: string[] = [];
  return {
    store,
    writes,
    read: () =>
      Array.from(store.entries())
        .map(([key, value]) => `${key.split("@")[0]}=${value}`)
        .join("; "),
    write: (raw) => {
      writes.push(raw);
      const [pair = "", ...attrs] = raw.split(";").map((part) => part.trim());
      const eq = pair.indexOf("=");
      const name = pair.slice(0, eq);
      const value = pair.slice(eq + 1);
      const domain = attrs.find((a) => a.startsWith("Domain="))?.slice("Domain=".length) ?? "";
      const maxAge = attrs.find((a) => a.startsWith("Max-Age="))?.slice("Max-Age=".length);
      const key = `${name}@${domain}`;
      if (maxAge === "0") store.delete(key);
      else store.set(key, value);
    },
  };
}

describe("writeCookie / readCookie / hasCookie", () => {
  it("round-trips a value and reports presence", () => {
    const jar = createFakeJar();
    expect(hasCookie("nargold_session", jar)).toBe(false);
    expect(readCookie("nargold_session", jar)).toBeNull();

    writeCookie("nargold_session", "1", { maxAgeSeconds: 60, secure: false }, jar);

    expect(hasCookie("nargold_session", jar)).toBe(true);
    expect(readCookie("nargold_session", jar)).toBe("1");
  });

  it("encodes and decodes the value", () => {
    const jar = createFakeJar();
    writeCookie("k", "a b;c", { maxAgeSeconds: 10, secure: false }, jar);
    expect(jar.writes[0]).toContain("k=a%20b%3Bc");
    expect(readCookie("k", jar)).toBe("a b;c");
  });

  it("does not match a cookie whose name merely starts with the queried one", () => {
    const jar = createFakeJar();
    writeCookie("nargold_session_other", "x", { maxAgeSeconds: 10, secure: false }, jar);
    expect(hasCookie("nargold_session", jar)).toBe(false);
  });

  it("serialises Path, Max-Age and SameSite=Lax by default, with no Domain", () => {
    const jar = createFakeJar();
    writeCookie("k", "v", { maxAgeSeconds: 120, secure: false }, jar);
    expect(jar.writes).toEqual(["k=v; Path=/; Max-Age=120; SameSite=Lax"]);
  });

  it("floors and clamps Max-Age", () => {
    const jar = createFakeJar();
    writeCookie("k", "v", { maxAgeSeconds: 12.9, secure: false }, jar);
    writeCookie("k", "v", { maxAgeSeconds: -5, secure: false }, jar);
    expect(jar.writes[0]).toContain("Max-Age=12");
    expect(jar.writes[1]).toContain("Max-Age=0");
  });

  it("adds Secure only when asked", () => {
    const jar = createFakeJar();
    writeCookie("k", "v", { maxAgeSeconds: 10, secure: false }, jar);
    writeCookie("k", "v", { maxAgeSeconds: 10, secure: true }, jar);
    expect(jar.writes[0]).not.toContain("Secure");
    expect(jar.writes[1]).toMatch(/; Secure$/);
  });

  it("with a domain, expires the host-only copy before writing the Domain= cookie", () => {
    const jar = createFakeJar();
    writeCookie("k", "old", { maxAgeSeconds: 10, secure: false }, jar);
    writeCookie("k", "new", { domain: "example.com", maxAgeSeconds: 10, secure: true }, jar);

    expect(jar.writes.slice(1)).toEqual([
      "k=; Path=/; Max-Age=0; SameSite=Lax",
      "k=new; Path=/; Max-Age=10; SameSite=Lax; Domain=example.com; Secure",
    ]);
    expect(jar.store.has("k@")).toBe(false);
    expect(jar.store.get("k@example.com")).toBe("new");
  });

  it("treats an empty domain like no domain", () => {
    const jar = createFakeJar();
    writeCookie("k", "v", { domain: "", maxAgeSeconds: 10, secure: false }, jar);
    expect(jar.writes).toEqual(["k=v; Path=/; Max-Age=10; SameSite=Lax"]);
  });
});

describe("clearCookie", () => {
  it("clears a host-only cookie", () => {
    const jar = createFakeJar();
    writeCookie("k", "v", { maxAgeSeconds: 10, secure: false }, jar);
    clearCookie("k", {}, jar);
    expect(hasCookie("k", jar)).toBe(false);
    expect(jar.writes.at(-1)).toBe("k=; Path=/; Max-Age=0; SameSite=Lax");
  });

  it("clears both the host-only and the Domain= variant when a domain is given", () => {
    const jar = createFakeJar();
    // A host-only cookie left behind from before the domain was configured…
    writeCookie("k", "legacy", { maxAgeSeconds: 10, secure: false }, jar);
    // …plus the current domain-scoped one (written without going through the
    // host-only cleanup, as a sibling host would have).
    jar.store.set("k@example.com", "1");

    clearCookie("k", { domain: "example.com" }, jar);

    expect(jar.store.size).toBe(0);
    expect(hasCookie("k", jar)).toBe(false);
    expect(jar.writes.slice(-2)).toEqual([
      "k=; Path=/; Max-Age=0; SameSite=Lax",
      "k=; Path=/; Max-Age=0; SameSite=Lax; Domain=example.com",
    ]);
  });

  it("writes only the host-only expiry when no domain is given", () => {
    const jar = createFakeJar();
    clearCookie("k", undefined, jar);
    expect(jar.writes).toEqual(["k=; Path=/; Max-Age=0; SameSite=Lax"]);
  });
});

describe("default jar without a DOM", () => {
  it("reads as empty and ignores writes", () => {
    expect(hasCookie("anything")).toBe(false);
    expect(readCookie("anything")).toBeNull();
    expect(() => writeCookie("k", "v", { maxAgeSeconds: 1, secure: false })).not.toThrow();
    expect(() => clearCookie("k")).not.toThrow();
  });
});

describe("isSecureContext", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is false when there is no location", () => {
    expect(isSecureContext()).toBe(false);
  });

  it("is true only on https", () => {
    vi.stubGlobal("location", { protocol: "https:" });
    expect(isSecureContext()).toBe(true);
    vi.stubGlobal("location", { protocol: "http:" });
    expect(isSecureContext()).toBe(false);
  });
});

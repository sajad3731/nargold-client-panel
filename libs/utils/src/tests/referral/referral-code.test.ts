import { describe, expect, it } from "vitest";

import {
  buildInviteLink,
  normalizeReferralCode,
  readReferralFromSearch,
  REFERRAL_COOKIE,
  REFERRAL_PARAMS,
} from "../../utils/referral";

describe("referral constants", () => {
  it("names the cookie and the accepted params", () => {
    expect(REFERRAL_COOKIE).toBe("nargold_ref");
    expect(REFERRAL_PARAMS).toEqual(["ref", "referral"]);
  });
});

describe("normalizeReferralCode", () => {
  it("accepts alphanumerics, dash and underscore", () => {
    expect(normalizeReferralCode("ABC123")).toBe("ABC123");
    expect(normalizeReferralCode("a-b_C9")).toBe("a-b_C9");
  });

  it("trims surrounding whitespace", () => {
    expect(normalizeReferralCode("  ABC123\n")).toBe("ABC123");
  });

  it("rejects empty, missing and oversized values", () => {
    expect(normalizeReferralCode("")).toBeNull();
    expect(normalizeReferralCode("   ")).toBeNull();
    expect(normalizeReferralCode(null)).toBeNull();
    expect(normalizeReferralCode(undefined)).toBeNull();
    expect(normalizeReferralCode("a".repeat(64))).toBe("a".repeat(64));
    expect(normalizeReferralCode("a".repeat(65))).toBeNull();
  });

  it("rejects characters outside the allowed set", () => {
    expect(normalizeReferralCode("abc def")).toBeNull();
    expect(normalizeReferralCode("abc/def")).toBeNull();
    expect(normalizeReferralCode("<script>")).toBeNull();
    expect(normalizeReferralCode("کد")).toBeNull();
  });
});

describe("readReferralFromSearch", () => {
  it("reads the canonical `ref` param", () => {
    expect(readReferralFromSearch(new URLSearchParams("?ref=ABC123"))).toBe("ABC123");
  });

  it("falls back to the legacy `referral` param", () => {
    expect(readReferralFromSearch(new URLSearchParams("?referral=OLD1"))).toBe("OLD1");
  });

  it("prefers `ref` over `referral` when both are valid", () => {
    expect(readReferralFromSearch(new URLSearchParams("?referral=OLD1&ref=NEW1"))).toBe("NEW1");
  });

  it("skips an invalid `ref` and uses a valid `referral`", () => {
    expect(readReferralFromSearch(new URLSearchParams("?ref=bad%20code&referral=OK1"))).toBe("OK1");
  });

  it("returns null when nothing usable is present", () => {
    expect(readReferralFromSearch(new URLSearchParams(""))).toBeNull();
    expect(readReferralFromSearch(new URLSearchParams("?utm_source=x"))).toBeNull();
    expect(readReferralFromSearch(new URLSearchParams("?ref="))).toBeNull();
    expect(readReferralFromSearch(new URLSearchParams("?ref=a%20b"))).toBeNull();
  });
});

describe("buildInviteLink", () => {
  it("points at the landing home with ?ref=", () => {
    expect(buildInviteLink("https://nargold-landing-demo.sajad-mahdian.workers.dev", "ABC123")).toBe("https://nargold-landing-demo.sajad-mahdian.workers.dev/?ref=ABC123");
  });

  it("tolerates a trailing slash on the landing URL", () => {
    expect(buildInviteLink("https://nargold-landing-demo.sajad-mahdian.workers.dev/", "ABC123")).toBe("https://nargold-landing-demo.sajad-mahdian.workers.dev/?ref=ABC123");
    expect(buildInviteLink("https://nargold-landing-demo.sajad-mahdian.workers.dev///", "ABC123")).toBe(
      "https://nargold-landing-demo.sajad-mahdian.workers.dev/?ref=ABC123",
    );
  });

  it("URL-encodes the code", () => {
    expect(buildInviteLink("http://localhost:3000", "a b")).toBe(
      "http://localhost:3000/?ref=a%20b",
    );
  });

  it("round-trips through readReferralFromSearch", () => {
    const url = new URL(buildInviteLink("https://nargold-landing-demo.sajad-mahdian.workers.dev", "Code_9-x"));
    expect(readReferralFromSearch(url.searchParams)).toBe("Code_9-x");
  });
});

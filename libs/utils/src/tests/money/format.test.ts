import { describe, expect, it } from "vitest";

import { formatCompactToman, formatIrt, formatRial, parseIrt } from "../../utils/money";

describe("formatIrt", () => {
  it("formats integers with Persian digits by default", () => {
    expect(formatIrt("1000")).toBe("۱٬۰۰۰");
    expect(formatIrt("1234567")).toBe("۱٬۲۳۴٬۵۶۷");
  });

  it("returns fallback for null/undefined/empty", () => {
    expect(formatIrt(null)).toBe("۰");
    expect(formatIrt(undefined)).toBe("۰");
    expect(formatIrt("")).toBe("۰");
  });

  it("honors a custom fallback", () => {
    expect(formatIrt(null, { fallback: "-" })).toBe("-");
  });

  it("supports en-US locale", () => {
    expect(formatIrt("1234567", { locale: "en-US" })).toBe("1,234,567");
  });

  it("shows sign when requested", () => {
    expect(formatIrt("1000", { locale: "en-US", showSign: true })).toBe("+1,000");
    expect(formatIrt("-1000", { locale: "en-US", showSign: true })).toBe("-1,000");
    expect(formatIrt("0", { locale: "en-US", showSign: true })).toBe("0");
  });

  it("honors maximumFractionDigits", () => {
    expect(formatIrt("1234.567", { locale: "en-US", maximumFractionDigits: 2 })).toBe("1,234.57");
  });
});

describe("formatCompactToman", () => {
  it("uses میلیارد / میلیون / تومان buckets", () => {
    expect(formatCompactToman("1000000000")).toBe("۱ میلیارد تومان");
    expect(formatCompactToman("2000000")).toBe("۲ میلیون تومان");
    expect(formatCompactToman("5000")).toBe("۵٬۰۰۰ تومان");
  });
});

describe("formatRial", () => {
  it("formats raw rial values with locale separators", () => {
    expect(formatRial("12500", { locale: "en-US" })).toBe("12,500");
  });
});

describe("parseIrt", () => {
  it("strips separators and returns decimal string", () => {
    expect(parseIrt("1,234,567")).toBe("1234567");
    expect(parseIrt("1٬234٬567")).toBe("1234567");
  });

  it("converts Persian digits to English", () => {
    expect(parseIrt("۱۲۳۴۵")).toBe("12345");
  });

  it("returns 0 for empty/invalid input", () => {
    expect(parseIrt("")).toBe("0");
    expect(parseIrt(null)).toBe("0");
    expect(parseIrt("abc")).toBe("0");
  });

  it("handles decimal Persian separator", () => {
    expect(parseIrt("۱۲۳٫۴۵")).toBe("123.45");
  });
});

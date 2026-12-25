import { describe, expect, it } from "vitest";

import {
  irtToRial,
  isUnlimitedLimit,
  rialCapToIrt,
  rialToIrt,
  rialToIrtFloor,
} from "../../utils/money";

describe("rialToIrt", () => {
  it("divides whole numbers by 10", () => {
    expect(rialToIrt(100)).toBe("10");
    expect(rialToIrt("12500")).toBe("1250");
  });

  it("handles fractional rial without precision loss", () => {
    expect(rialToIrt("1")).toBe("0.1");
    expect(rialToIrt("25")).toBe("2.5");
  });

  it("handles very large values without precision drift", () => {
    // 9007199254740992 is just past Number.MAX_SAFE_INTEGER
    expect(rialToIrt("90071992547409930")).toBe("9007199254740993");
  });

  it("treats null, undefined and empty string as zero", () => {
    expect(rialToIrt(null)).toBe("0");
    expect(rialToIrt(undefined)).toBe("0");
    expect(rialToIrt("")).toBe("0");
  });

  it("preserves sign for negative values", () => {
    expect(rialToIrt("-1000")).toBe("-100");
    expect(rialToIrt(-25)).toBe("-2.5");
  });

  it("returns zero for non-numeric strings", () => {
    expect(rialToIrt("abc")).toBe("0");
  });
});

describe("irtToRial", () => {
  it("multiplies whole numbers by 10", () => {
    expect(irtToRial(10)).toBe("100");
    expect(irtToRial("1250")).toBe("12500");
  });

  it("handles fractional toman correctly", () => {
    expect(irtToRial("0.1")).toBe("1");
    expect(irtToRial("2.5")).toBe("25");
    expect(irtToRial("0.3")).toBe("3");
  });

  it("is decimal-safe for 0.1 + 0.2 style inputs", () => {
    // 0.1 + 0.2 = 0.3 — multiplied by 10 must be exactly 3
    expect(irtToRial("0.30000000000000004")).toBe("3.0000000000000004");
  });

  it("handles very large values", () => {
    expect(irtToRial("9007199254740993")).toBe("90071992547409930");
  });

  it("preserves sign for negative values", () => {
    expect(irtToRial("-25")).toBe("-250");
  });

  it("treats null, undefined as zero", () => {
    expect(irtToRial(null)).toBe("0");
    expect(irtToRial(undefined)).toBe("0");
  });
});

describe("rialCapToIrt", () => {
  it("maps a negative IRR cap to a canonical negative IRT", () => {
    expect(rialCapToIrt("-10")).toBe("-1");
    expect(rialCapToIrt("-10.000000000000000000")).toBe("-1");
    expect(rialCapToIrt("-1")).toBe("-1");
    expect(isUnlimitedLimit(rialCapToIrt("-10"))).toBe(true);
  });

  it("converts finite IRR caps like rialToIrt", () => {
    expect(rialCapToIrt("20000000")).toBe(rialToIrt("20000000"));
    expect(rialCapToIrt("0")).toBe("0");
    expect(rialCapToIrt(null)).toBe("0");
  });
});

describe("rialToIrtFloor", () => {
  it("truncates fractional Toman after dividing by 10", () => {
    expect(rialToIrtFloor("1")).toBe("0");
    expect(rialToIrtFloor("9")).toBe("0");
    expect(rialToIrtFloor("10")).toBe("1");
    expect(rialToIrtFloor("99999")).toBe("9999");
    expect(rialToIrtFloor("1789010.55")).toBe("178901");
  });

  it("truncates toward zero for negatives", () => {
    expect(rialToIrtFloor("-15")).toBe("-1");
    expect(rialToIrtFloor("-99")).toBe("-9");
  });

  it("treats null/undefined/empty as zero", () => {
    expect(rialToIrtFloor(null)).toBe("0");
    expect(rialToIrtFloor(undefined)).toBe("0");
    expect(rialToIrtFloor("")).toBe("0");
  });
});

describe("rialToIrt ↔ irtToRial roundtrip", () => {
  it("roundtrips integer rial values exactly", () => {
    const values = ["0", "1", "10", "12345", "99999999999999"];
    for (const v of values) {
      expect(irtToRial(rialToIrt(v))).toBe(v);
    }
  });
});

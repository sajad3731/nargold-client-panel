import {
  arabicIndicNumbers,
  convertPersianNumberToEnglishNumber,
  digitsOnly,
  persianNumbers,
  REGEXP_LOCALIZED_DIGITS,
} from "../../utils";

describe("convertPersianNumberToEnglishNumber", () => {
  test("converts Persian numerals to English numerals correctly", () => {
    const persianNumber = "۱۲۳۴۵۶۷۸۹۰";
    const expectedResult = "1234567890";
    const result = convertPersianNumberToEnglishNumber(persianNumber);
    expect(result).toBe(expectedResult);
  });

  test("converts Arabic-Indic numerals to English numerals correctly", () => {
    const arabicNumber = "١٢٣٤٥٦٧٨٩٠";
    expect(convertPersianNumberToEnglishNumber(arabicNumber)).toBe("1234567890");
  });

  test("converts mixed Persian and Arabic-Indic numerals", () => {
    expect(convertPersianNumberToEnglishNumber("۱2٣٤5")).toBe("12345");
  });

  test("returns the same string if no Persian numerals are present", () => {
    const mixedNumber = "123abc";
    const expectedResult = "123abc";
    const result = convertPersianNumberToEnglishNumber(mixedNumber);
    expect(result).toBe(expectedResult);
  });

  test("handles empty strings correctly", () => {
    const emptyString = "";
    const expectedResult = "";
    const result = convertPersianNumberToEnglishNumber(emptyString);
    expect(result).toBe(expectedResult);
  });

  test("guards non-string input", () => {
    expect(convertPersianNumberToEnglishNumber(null)).toBe("");
    expect(convertPersianNumberToEnglishNumber(undefined)).toBe("");
    expect(convertPersianNumberToEnglishNumber(123)).toBe("");
  });

  test("handles Persian numerals mixed with English text correctly", () => {
    const mixedString = "The price is ۵۰ dollars";
    const expectedResult = "The price is 50 dollars";
    const result = convertPersianNumberToEnglishNumber(mixedString);
    expect(result).toBe(expectedResult);
  });

  test("handles Persian numerals with leading and trailing spaces", () => {
    const spacedString = "  ۷۸۹  ";
    const expectedResult = "  789  ";
    const result = convertPersianNumberToEnglishNumber(spacedString);
    expect(result).toBe(expectedResult);
  });

  test("returns the same string for numbers without Persian numerals", () => {
    const numberOnly = "456789";
    const expectedResult = "456789";
    const result = convertPersianNumberToEnglishNumber(numberOnly);
    expect(result).toBe(expectedResult);
  });

  test("converts a single Persian numeral to English numeral", () => {
    persianNumbers.forEach((persianNumber, index) => {
      const persianSingle = persianNumber;
      const expectedResult = index.toString();
      const result = convertPersianNumberToEnglishNumber(persianSingle);
      expect(result).toBe(expectedResult);
    });
  });

  test("converts a single Arabic-Indic numeral to English numeral", () => {
    arabicIndicNumbers.forEach((digit, index) => {
      expect(convertPersianNumberToEnglishNumber(digit)).toBe(String(index));
    });
  });
});

describe("digitsOnly", () => {
  test("converts localized digits and strips non-digits", () => {
    expect(digitsOnly("۰۹۱۲-۳۴۵ ۶۷۸۹")).toBe("09123456789");
    expect(digitsOnly("٠١٢abc٣٤")).toBe("01234");
  });

  test("does not drop Persian digits the way raw \\D would", () => {
    expect("۱۲۳".replace(/\D/g, "")).toBe("");
    expect(digitsOnly("۱۲۳")).toBe("123");
  });

  test("handles nullish and numeric input", () => {
    expect(digitsOnly(null)).toBe("");
    expect(digitsOnly(undefined)).toBe("");
    expect(digitsOnly(12345)).toBe("12345");
  });
});

describe("REGEXP_LOCALIZED_DIGITS", () => {
  test("matches English, Persian, and Arabic-Indic digit strings", () => {
    const re = new RegExp(REGEXP_LOCALIZED_DIGITS);
    expect(re.test("123456")).toBe(true);
    expect(re.test("۱۲۳۴۵۶")).toBe(true);
    expect(re.test("١٢٣٤٥٦")).toBe(true);
    expect(re.test("12۳٤")).toBe(true);
    expect(re.test("12a")).toBe(false);
    expect(re.test("")).toBe(false);
  });
});

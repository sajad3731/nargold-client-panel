import Decimal from "decimal.js";

/**
 * A pre-configured Decimal instance with custom settings:
 * - Rounding mode: ROUND_DOWN (always rounds down)
 * - Minimum exponent: -18
 *
 * @type {Decimal}
 */
export const CustomDecimal = Decimal.clone({
  rounding: Decimal.ROUND_DOWN,
  toExpNeg: -18,
});

/**
 * Converts a value to a Decimal instance with optional decimal places.
 * Uses CustomDecimal configuration (rounds down, min exponent -18).
 * Treats null/undefined as 0.
 *
 * @param {string | number | null | undefined} value - The value to convert to Decimal
 * @param {number} [dp] - Optional number of decimal places to round to
 * @returns {Decimal} A Decimal instance representing the value
 * @example
 * decimalize(123.456) // Returns Decimal(123.456)
 * decimalize('123.456', 2) // Returns Decimal(123.45) - rounded down
 * decimalize(null) // Returns Decimal(0)
 */
export const decimalize = (value: string | number | null | undefined, dp?: number): Decimal => {
  // null, undefined, "" and NaN all count as 0
  const input =
    value == null || value === "" || (typeof value === "number" && Number.isNaN(value)) ? 0 : value;
  if (dp != null && dp !== 0) {
    return new CustomDecimal(input).toDP(dp);
  }

  return new CustomDecimal(input);
};

/**
 * Array of Persian (Farsi) digits from 0 to 9.
 *
 * @type {string[]}
 */
export const persianNumbers = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/**
 * Array of Arabic-Indic digits from 0 to 9.
 *
 * @type {string[]}
 */
export const arabicIndicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/**
 * Maps Persian and Arabic-Indic digit characters to English digit characters.
 */
export const DIGIT_MAP: Record<string, string> = {
  ...Object.fromEntries(persianNumbers.map((digit, index) => [digit, String(index)])),
  ...Object.fromEntries(arabicIndicNumbers.map((digit, index) => [digit, String(index)])),
};

/**
 * Regex source for `input-otp` `pattern`: one or more English, Persian, or
 * Arabic-Indic digits.
 */
export const REGEXP_LOCALIZED_DIGITS = "^[0-9۰-۹٠-٩]+$";

/**
 * Converts Persian (Farsi) and Arabic-Indic digits to English digits in a string.
 * Non-digit characters are left unchanged. Non-string input returns `''`.
 *
 * @param {unknown} number - The string containing localized digits
 * @returns {string} The string with localized digits converted to English digits
 * @example
 * convertPersianNumberToEnglishNumber('۱۲۳۴۵') // Returns "12345"
 * convertPersianNumberToEnglishNumber('١٢٣') // Returns "123"
 * convertPersianNumberToEnglishNumber('تعداد: ۱۲۳') // Returns "تعداد: 123"
 */
export const convertPersianNumberToEnglishNumber = (number: unknown): string => {
  if (typeof number !== "string") return "";

  return number.replace(/[۰-۹٠-٩]/g, (char) => DIGIT_MAP[char] ?? char);
};

/**
 * Converts localized (Persian / Arabic-Indic) digits to English, then strips
 * every non-digit character.
 *
 * Callers must **not** use raw `.replace(/\D/g, '')` on user input — `\D` treats
 * Persian and Arabic-Indic digits as non-digits and deletes them.
 *
 * @param {unknown} input - Raw user input (or any value coerced via conversion)
 * @returns {string} English digits only
 * @example
 * digitsOnly('۰۹۱۲-۳۴۵') // Returns "0912345"
 * digitsOnly('٠١٢') // Returns "012"
 */
export const digitsOnly = (input: string | number | null | undefined): string => {
  if (input == null) return "";
  const str = typeof input === "string" ? input : String(input);
  return convertPersianNumberToEnglishNumber(str).replace(/\D/g, "");
};

export type DecimalFunction = typeof decimalize;

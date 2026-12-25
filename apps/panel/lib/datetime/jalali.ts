/**
 * Jalali formatting helpers backed by date-fns-jalali (tree-shakeable).
 * Parse Gregorian ISO / Date inputs with date-fns, then format in Jalali.
 */

import { format as formatGregorian, isValid, parseISO } from "date-fns";
import { format as formatJalali } from "date-fns-jalali";

function toValidDate(value: string | Date): Date | null {
  const date = typeof value === "string" ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

/** `jYYYY/jMM/jDD | HH:mm` — history rows. */
export function formatJalaliHistoryDateTime(value?: string | null): string {
  if (!value) return "-";
  const date = toValidDate(value);
  if (!date) return "-";
  return formatJalali(date, "yyyy/MM/dd | HH:mm");
}

/** `jYYYY/jMM/jDD` — birthdays / profile. */
export function formatJalaliDate(value?: string | Date | null): string {
  if (value == null || value === "") return "—";
  const date = toValidDate(value);
  if (!date) return "—";
  return formatJalali(date, "yyyy/MM/dd");
}

/** `jYYYY-jMM-jDD` — API payload for KYC date_of_birth. */
export function formatJalaliDateDashed(value: string | Date): string {
  const date = toValidDate(value);
  if (!date) {
    throw new Error("Invalid date for Jalali dashed format");
  }
  return formatJalali(date, "yyyy-MM-dd");
}

/** `jYYYY/jMM/jDD - HH:mm` — deposit/withdraw receipts. */
export function formatJalaliDateTimeDash(value: string): string {
  const date = toValidDate(value);
  if (!date) return value;
  return formatJalali(date, "yyyy/MM/dd - HH:mm");
}

/** `jMM/jDD` — chart axis labels. */
export function formatJalaliMonthDay(value: string | Date): string {
  const date = toValidDate(value);
  if (!date) return "";
  return formatJalali(date, "MM/dd");
}

const PERSIAN_WEEKDAY = new Intl.DateTimeFormat("fa-IR", { weekday: "long" });

/** Persian weekday name (`شنبه`, `یکشنبه`, …) — chart axis labels. */
export function formatPersianWeekday(value: string | Date): string {
  const date = toValidDate(value);
  if (!date) return "";
  return PERSIAN_WEEKDAY.format(date);
}

/** Gregorian clock `HH:mm`. */
export function formatClockTime(value: string | Date): string {
  const date = toValidDate(value);
  if (!date) return "";
  return formatGregorian(date, "HH:mm");
}

/**
 * Formats a date string using Persian (fa-IR) locale with customizable options.
 * Replaces Persian commas with " | " separator.
 *
 * @param {string} date - The date string to format (ISO 8601 or YYYY-MM-DD format)
 * @param {Intl.DateTimeFormatOptions} [formatOptions] - Options for date/time formatting
 * @param {'toLocaleDateString' | 'toLocaleTimeString'} [formatFunction='toLocaleDateString'] - Which formatting function to use
 * @returns {string} Formatted date string in Persian locale with " | " as separator
 * @throws {Error} If the date input is invalid
 * @example
 * formatDate('2024-01-15T10:30:00Z')
 * // Returns "۱۴۰۲/۱۰/۲۵ | ۱۰:۳۰"
 * formatDate('2024-01-15', { year: 'numeric', month: 'long' }, 'toLocaleDateString')
 * // Returns formatted Persian date
 */
export const formatDate = (
  date: string,
  formatOptions: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "numeric",
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  },
  formatFunction: "toLocaleDateString" | "toLocaleTimeString" = "toLocaleDateString",
): string => {
  const looseDateRegex = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;
  const match = date.match(looseDateRegex);
  if (match) {
    const normalizedDate = new Date(date).toISOString();
    const utcDate = new Date(normalizedDate);

    return utcDate[formatFunction]("fa-IR", formatOptions).replace(/،|,/g, " | ");
  }

  const isUTC = date.endsWith("Z");
  const utcDate = new Date(isUTC ? date : date.concat("Z"));

  // Check if the Date object is invalid
  if (Number.isNaN(utcDate.getTime())) {
    throw new Error("Invalid date input");
  }

  const formattedDate = utcDate[formatFunction]("fa-IR", formatOptions);
  return formattedDate.replace(/،|,/g, " | ");
};

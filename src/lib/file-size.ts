import { cachedNumberFormat } from "./intl-formatters";

const UNITS = ["B", "KB", "MB", "GB"];

/**
 * A size limit the way its author wrote it: 5,000,000 and 5 × 1024 × 1024 are both "5 MB". For the size of a file use
 * `formatFileSize`, which always counts in 1024s.
 */
export function formatSizeLimit(bytes: number, locale?: string): string {
  const base = bytes % 1000 === 0 ? 1000 : 1024;
  let value = bytes, unit = 0;
  while (value >= base && unit < UNITS.length - 1) { value /= base; unit++; }
  // Rounded down: a limit never promises more than it allows.
  return `${cachedNumberFormat(locale, { maximumFractionDigits: 1, roundingMode: "floor" } as Intl.NumberFormatOptions).format(value)} ${UNITS[unit]}`;
}

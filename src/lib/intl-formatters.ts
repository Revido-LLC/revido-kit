import { createBoundedCache } from "./bounded-cache";

/**
 * Most formatters a cache keeps. A page normally needs a handful (one locale, a few option sets);
 * the cap only bites when keys vary freely, for example a time zone per row.
 */
export const INTL_FORMATTER_CACHE_SIZE = 64;

const dateTimeFormats = createBoundedCache<Intl.DateTimeFormat>(INTL_FORMATTER_CACHE_SIZE);
const relativeTimeFormats = createBoundedCache<Intl.RelativeTimeFormat>(INTL_FORMATTER_CACHE_SIZE);
const numberFormats = createBoundedCache<Intl.NumberFormat>(INTL_FORMATTER_CACHE_SIZE);
const listFormats = createBoundedCache<Intl.ListFormat>(INTL_FORMATTER_CACHE_SIZE);
const collators = createBoundedCache<Intl.Collator>(INTL_FORMATTER_CACHE_SIZE);

/**
 * Cached `Intl.DateTimeFormat`: building one per row is slow on long histories.
 * @throws RangeError for an invalid time zone or option (nothing is cached).
 */
export function cachedDateTimeFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return dateTimeFormats.get(`${locale}|${JSON.stringify(options)}`, () => new Intl.DateTimeFormat(locale, options));
}

/** Cached `Intl.RelativeTimeFormat` with `numeric: "auto"` ("yesterday", not "1 day ago"). */
export function cachedRelativeTimeFormat(locale: string): Intl.RelativeTimeFormat {
  return relativeTimeFormats.get(locale, () => new Intl.RelativeTimeFormat(locale, { numeric: "auto" }));
}

/**
 * Cached `Intl.NumberFormat`. An undefined locale is the runtime default.
 * @throws RangeError for an invalid option, such as an unknown currency (nothing is cached).
 */
export function cachedNumberFormat(locale: string | undefined, options: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  return numberFormats.get(`${locale ?? ""}|${JSON.stringify(options)}`, () => new Intl.NumberFormat(locale, options));
}

/** Cached `Intl.ListFormat`, for names or figures in one line. */
export function cachedListFormat(locale: string, options: Intl.ListFormatOptions): Intl.ListFormat {
  return listFormats.get(`${locale}|${JSON.stringify(options)}`, () => new Intl.ListFormat(locale, options));
}

/** Cached `Intl.Collator` that reads like a person: capitals and accents do not count, and numbers in a text sort by their value. */
export function cachedCollator(locale: string): Intl.Collator {
  return collators.get(locale, () => new Intl.Collator(locale, { numeric: true, sensitivity: "base" }));
}

/** Current entry counts, for tests. */
export function intlFormatterCacheSizes(): { dateTime: number; relativeTime: number; number: number } {
  return { dateTime: dateTimeFormats.size, relativeTime: relativeTimeFormats.size, number: numberFormats.size };
}

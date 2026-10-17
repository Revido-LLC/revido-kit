import { createBoundedCache } from "./bounded-cache";

/**
 * Most formatters a cache keeps. A page normally needs a handful (one locale, a few option sets);
 * the cap only bites when keys vary freely, for example a time zone per row.
 */
export const INTL_FORMATTER_CACHE_SIZE = 64;

const dateTimeFormats = createBoundedCache<Intl.DateTimeFormat>(INTL_FORMATTER_CACHE_SIZE);
const relativeTimeFormats = createBoundedCache<Intl.RelativeTimeFormat>(INTL_FORMATTER_CACHE_SIZE);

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

/** Current entry counts, for tests. */
export function intlFormatterCacheSizes(): { dateTime: number; relativeTime: number } {
  return { dateTime: dateTimeFormats.size, relativeTime: relativeTimeFormats.size };
}

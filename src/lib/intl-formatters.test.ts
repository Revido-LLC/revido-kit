import { describe, expect, it } from "vitest";
import { cachedDateTimeFormat, cachedListFormat, cachedRelativeTimeFormat, INTL_FORMATTER_CACHE_SIZE, intlFormatterCacheSizes } from "./intl-formatters";

describe("cached Intl formatters", () => {
  it("reuses one formatter per locale and options", () => {
    expect(cachedDateTimeFormat("en-US", { dateStyle: "medium" })).toBe(cachedDateTimeFormat("en-US", { dateStyle: "medium" }));
    expect(cachedRelativeTimeFormat("nl-NL")).toBe(cachedRelativeTimeFormat("nl-NL"));
    expect(cachedListFormat("nl-NL", { type: "unit" })).toBe(cachedListFormat("nl-NL", { type: "unit" }));
    expect(cachedListFormat("nl-NL", { type: "unit" })).not.toBe(cachedListFormat("nl-NL", { type: "conjunction" }));
    expect(cachedDateTimeFormat("en-US", { dateStyle: "medium" })).not.toBe(cachedDateTimeFormat("nl-NL", { dateStyle: "medium" }));
  });

  // Runs before the cap test fills the cache: at the cap, an uncached failure and a cached one look alike.
  it("caches nothing for an invalid time zone", () => {
    cachedDateTimeFormat("en-US", { timeZone: "UTC", dateStyle: "short" });
    const before = intlFormatterCacheSizes().dateTime;
    expect(before).toBeGreaterThan(0);
    expect(before).toBeLessThan(INTL_FORMATTER_CACHE_SIZE);
    const options = { timeZone: "Mars/Base" };
    expect(() => cachedDateTimeFormat("en-US", options)).toThrow(RangeError);
    expect(intlFormatterCacheSizes().dateTime).toBe(before);
    // The same key fails again instead of returning a cached formatter.
    expect(() => cachedDateTimeFormat("en-US", options)).toThrow(RangeError);
    expect(intlFormatterCacheSizes().dateTime).toBe(before);
  });

  it("never holds more formatters than the cap, however many keys a page uses", () => {
    const zones = Intl.supportedValuesOf("timeZone").slice(0, INTL_FORMATTER_CACHE_SIZE + 40);
    expect(zones.length).toBeGreaterThan(INTL_FORMATTER_CACHE_SIZE);
    for (const timeZone of zones) cachedDateTimeFormat("en-US", { timeZone, dateStyle: "medium" });
    for (const locale of ["en-US", "nl-NL", "de-DE", "fr-FR"]) cachedRelativeTimeFormat(locale);
    const sizes = intlFormatterCacheSizes();
    expect(sizes.dateTime).toBe(INTL_FORMATTER_CACHE_SIZE);
    expect(sizes.relativeTime).toBeLessThanOrEqual(INTL_FORMATTER_CACHE_SIZE);
  });
});

import { describe, expect, it } from "vitest";
import { cachedDateTimeFormat, cachedRelativeTimeFormat, INTL_FORMATTER_CACHE_SIZE, intlFormatterCacheSizes } from "./intl-formatters";

describe("cached Intl formatters", () => {
  it("reuses one formatter per locale and options", () => {
    expect(cachedDateTimeFormat("en-US", { dateStyle: "medium" })).toBe(cachedDateTimeFormat("en-US", { dateStyle: "medium" }));
    expect(cachedRelativeTimeFormat("nl-NL")).toBe(cachedRelativeTimeFormat("nl-NL"));
    expect(cachedDateTimeFormat("en-US", { dateStyle: "medium" })).not.toBe(cachedDateTimeFormat("nl-NL", { dateStyle: "medium" }));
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

  it("caches nothing for an invalid time zone", () => {
    const before = intlFormatterCacheSizes().dateTime;
    expect(() => cachedDateTimeFormat("en-US", { timeZone: "Mars/Base" })).toThrow(RangeError);
    expect(intlFormatterCacheSizes().dateTime).toBe(before);
  });
});

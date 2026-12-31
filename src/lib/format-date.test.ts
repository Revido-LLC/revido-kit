import { describe, expect, it } from "vitest";
import { formatDate, sentTime, shortDate, type FormatDateOptions } from "./format-date";

const now = new Date("2026-12-30T14:05:00Z");
const write = (value: Date | string | number, options: FormatDateOptions = {}) => formatDate(value, { now, timeZone: "UTC", ...options });

describe("formatDate", () => {
  it("counts within the last week and writes the date before and after it", () => {
    expect(write("2026-12-30T14:04:50Z")).toBe("10 seconds ago");
    // A clock that runs a little behind.
    expect(write("2026-12-30T14:05:20Z")).toBe("now");
    expect(write("2026-12-30T11:05:00Z")).toBe("3 hours ago");
    expect(write("2026-12-29T11:05:00Z")).toBe("yesterday");
    expect(write("2026-12-24T11:05:00Z")).toBe("6 days ago");
    expect(write("2026-12-23T14:05:00Z")).toBe("23 Dec 2026");
    expect(write("2026-12-30T16:05:00Z")).toBe("30 Dec 2026");
  });

  it("starts the next unit where the last one ends, and counts days as people do", () => {
    const at = (time: string, value: string) => write(value, { now: new Date(time), format: "relative" });
    expect(at("2026-12-30T14:00:00Z", "2026-12-30T13:00:20Z")).toBe("1 hour ago");
    expect(at("2026-12-30T14:00:00Z", "2026-12-29T14:10:00Z")).toBe("23 hours ago");
    // Monday evening, seen on Wednesday night.
    expect(at("2026-12-30T01:00:00Z", "2026-12-28T23:00:00Z")).toBe("2 days ago");
    expect(at("2026-12-30T14:00:00Z", "2026-12-23T18:00:00Z")).toBe("last week");
    expect(write("2026-12-23T18:00:00Z")).toBe("23 Dec 2026");
    expect(at("2026-12-30T14:00:00Z", "2026-11-30T14:00:00Z")).toBe("last month");
    expect(at("2026-12-30T14:00:00Z", "2025-12-30T14:00:00Z")).toBe("last year");
    expect(at("2026-12-30T14:00:00Z", "2027-01-04T14:00:00Z")).toBe("in 5 days");
    // The clocks go back that night, so the day has 25 hours.
    expect(write("2026-10-24T22:10:00Z", { now: new Date("2026-10-25T22:50:00Z"), timeZone: "Europe/Amsterdam" })).toBe("23 hours ago");
  });

  it("keeps a day without a time on that day in every time zone", () => {
    for (const timeZone of ["Pacific/Auckland", "UTC", "America/Los_Angeles"]) {
      expect(write("2026-12-05", { format: "date", timeZone })).toBe("5 Dec 2026");
      expect(write("2026-12-05", { format: "dateTime", timeZone })).toBe("5 Dec 2026");
    }
    // 14:05 UTC is already 31 December in Auckland.
    expect(write("2026-12-31", { timeZone: "Pacific/Auckland" })).toBe("today");
    expect(write("2026-12-31")).toBe("tomorrow");
    expect(write("2026-12-31", { now: new Date("2026-12-30T23:59:30Z") })).toBe("tomorrow");
    expect(write("2026-12-29")).toBe("yesterday");
    expect(write("2026-12-24")).toBe("6 days ago");
    expect(write("2026-12-23")).toBe("23 Dec 2026");
    expect(write("2027-01-02")).toBe("2 Jan 2027");
    expect(write("2027-01-02", { format: "relative" })).toBe("in 3 days");
    expect(write("2026-12-09", { format: "relative" })).toBe("3 weeks ago");
  });

  it("writes English the same everywhere, and other languages in their own order", () => {
    const at = "2026-09-05T14:05:00Z";
    expect(["en", "en-US", "en-GB", "en-AU"].map((locale) => write(at, { locale, format: "date" }))).toEqual(Array(4).fill("5 Sep 2026"));
    expect(write(at, { locale: "en-GB", format: "dateTime" })).toBe("5 Sep 2026, 14:05");
    expect(write(at, { locale: "en-US", format: "dateTime" })).toMatch(/^5 Sep 2026, 2:05\sPM$/);
    expect(write(at, { locale: "nl-NL", format: "date" })).toBe("5 sep 2026");
    expect(write(at, { locale: "ja-JP", format: "date" })).toBe("2026年9月5日");
    expect(write(at, { locale: "ja-JP", format: "dateTime" })).toBe("2026年9月5日 14:05");
    expect(write(at, { locale: "nl-NL", format: "dateTime" })).toBe("5 sep 2026, 14:05");
    expect(write(at, { locale: "en-GB", format: "time", timeZone: "Europe/Amsterdam" })).toBe("16:05");
  });

  it("writes nothing for something that is no date", () => {
    expect([write("soon"), write("2026-02-31"), write(Number.NaN), write(new Date("x")), write(null as never)]).toEqual(["", "", "", "", ""]);
  });

  it("takes an empty time zone as none, and refuses one that does not exist", () => {
    expect(formatDate(now, { format: "date", timeZone: "" })).toBe(formatDate(now, { format: "date" }));
    expect(() => write(now, { timeZone: "Mars/Phobos" })).toThrow(RangeError);
  });

  it("uses the month names of the app", () => {
    const names = { customMonth: (month: number) => (month === 12 ? "dhj" : undefined) };
    expect(shortDate(now, { locale: "sq", timeZone: "UTC", names })).toBe("30 dhj 2026");
    expect(shortDate(now, { locale: "en", timeZone: "UTC", withYear: false })).toBe("30 Dec");
  });

  it("says when a message was sent with no more than needed", () => {
    const words = { locale: "en-GB", timeZone: "UTC" };
    expect(sentTime(new Date("2026-12-30T09:00:00Z"), now, words)).toBe("09:00");
    expect(sentTime(new Date("2026-10-02T09:00:00Z"), now, words)).toBe("2 Oct, 09:00");
    expect(sentTime(new Date("2025-10-02T09:00:00Z"), now, words)).toBe("2 Oct 2025, 09:00");
  });
});

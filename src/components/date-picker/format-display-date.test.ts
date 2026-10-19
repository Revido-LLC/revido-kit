import { describe, expect, it } from "vitest";
import { formatDisplayDate } from "./format-display-date";

describe("formatDisplayDate", () => {
  it("formats an English month-first date with an ordinal", () => {
    expect(formatDisplayDate({ year: 2026, month: 9, day: 26 }, "month-day", "en-US")).toBe("Sep 26th, 2026");
  });

  it.each([
    [1, "st"],
    [2, "nd"],
    [3, "rd"],
    [4, "th"],
    [11, "th"],
    [12, "th"],
    [13, "th"],
    [21, "st"],
    [22, "nd"],
    [23, "rd"],
    [31, "st"],
  ])("uses the English ordinal for day %i", (day, suffix) => {
    const month = day === 31 ? 1 : 9;
    const monthName = day === 31 ? "Jan" : "Sep";
    expect(formatDisplayDate({ year: 2026, month, day }, "month-day", "en-US")).toBe(
      `${monthName} ${day}${suffix}, 2026`,
    );
  });

  it("formats a day-first date without an ordinal", () => {
    expect(formatDisplayDate({ year: 2026, month: 9, day: 26 }, "day-month", "en-US")).toBe("26 Sep, 2026");
  });

  it("keeps the English ordinal in en-GB", () => {
    expect(formatDisplayDate({ year: 2026, month: 9, day: 26 }, "month-day", "en-GB")).toBe("Sep 26th, 2026");
  });

  it("omits the ordinal in nl-NL", () => {
    const month = new Intl.DateTimeFormat("nl-NL", { month: "short", timeZone: "UTC" })
      .format(new Date(Date.UTC(2026, 8, 26)))
      .replace(/\.$/, "");
    expect(formatDisplayDate({ year: 2026, month: 9, day: 26 }, "month-day", "nl-NL")).toBe(
      `${month} 26, 2026`,
    );
  });
});

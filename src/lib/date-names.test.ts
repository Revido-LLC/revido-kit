import { CalendarDate, PersianCalendar, toCalendar } from "@internationalized/date";
import { describe, expect, it } from "vitest";
import { createDateText } from "./date-names";
import { createKitMessageFormatter, type KitMessages } from "./messages";

const text = (messages: KitMessages, locale = "en-US") => {
  const format = createKitMessageFormatter(messages);
  return createDateText((key, values) => messages[key] === undefined ? undefined : format(key, values), locale);
};
const date = new CalendarDate(2026, 12, 23);
const MONTHS = "janar, shkurt, mars, prill, maj, qershor, korrik, gusht, shtator, tetor, nëntor, dhjetor";
const DAYS = "e hënë, e martë, e mërkurë, e enjte, e premte, e shtunë, e diel";

describe("createDateText", () => {
  it("uses the browser's words until the app has its own", () => {
    const words = text({});
    expect(words.isTranslated).toBe(false);
    expect([words.monthYear(date), words.day(date), words.summary(date)]).toEqual(["December 2026", "Wednesday, December 23, 2026", "Wed, Dec 23"]);
    expect(text({}, "nl-NL").day(date)).toBe("woensdag 23 december 2026");
  });

  it("builds every text from the app's lists and patterns", () => {
    const words = text({
      "January, February, March, April, May, June, July, August, September, October, November, December": MONTHS,
      "Mon, Tue, Wed, Thu, Fri, Sat, Sun": "Hën, Mar, Mër, Enj, Pre, Sht, Die",
      "Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday": DAYS,
      "{weekday}, {month} {day}, {year}": "{weekday}, {day} {month} {year}",
      "{weekday}, {month} {day}": "{weekday}, {day} {month}",
      "{month}/{day}/{year}": "{day}.{month}.{year}",
    });
    expect([words.monthYear(date), words.day(date), words.summary(date)]).toEqual(["dhjetor 2026", "e mërkurë, 23 dhjetor 2026", "Mër, 23 dhjetor"]);
    expect(words.customWeekday("Wed")).toBe("Mër");
    expect(words.numericPattern?.map((part) => part.type === "literal" ? part.value : part.type)).toEqual(["day", ".", "month", ".", "year"]);
  });

  it("ignores a list or a pattern that is not complete", () => {
    const words = text({ "Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec": "jan, shk", "{month}/{day}/{year}": "{day}.{month}" });
    expect(words.month(date, "short")).toBe("Dec");
    expect(words.numericPattern).toBeUndefined();
  });

  it("keeps the browser's month names in other calendars", () => {
    const words = text({ "January, February, March, April, May, June, July, August, September, October, November, December": MONTHS }, "en-US-u-ca-persian");
    expect(words.month(toCalendar(date, new PersianCalendar()), "long")).toBe("Dey");
  });
});

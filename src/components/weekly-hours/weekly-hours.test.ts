import { describe, expect, it } from "vitest";
import { hoursOf, minutesOf, nextRange, timeText, weeklyHoursProblems, withHours, type WeeklyHours } from "./weekly-hours";

const monday = (start: string, end: string): WeeklyHours => ({ weekday: 1, start, end });

describe("weekly hours", () => {
  it("reads the end of the day as 24:00, also when it is written 00:00 or with seconds", () => {
    expect(minutesOf("24:00", true)).toBe(1440);
    expect(minutesOf("00:00", true)).toBe(1440);
    expect(minutesOf("00:00")).toBe(0);
    expect(minutesOf("09:30:00")).toBe(570);
    expect(timeText(1440)).toBe("24:00");
  });

  it("finds an end before its start and hours that overlap, and lets hours touch", () => {
    expect(weeklyHoursProblems([monday("09:00", "12:00"), monday("12:00", "24:00"), { weekday: 2, start: "09:00", end: "10:00" }])).toEqual([]);
    expect(weeklyHoursProblems([monday("09:00", "09:00"), monday("17:00", "09:00")]).map(({ index, problem }) => [index, problem])).toEqual([[0, "order"], [1, "order"]]);
    expect(weeklyHoursProblems([monday("13:00", "17:00"), monday("09:00", "13:30")])).toEqual([{ weekday: 1, index: 1, problem: "overlap" }]);
    // The same hours on another day are fine.
    expect(weeklyHoursProblems([monday("09:00", "17:00"), { weekday: 2, start: "09:00", end: "17:00" }])).toEqual([]);
  });

  it("does not let through what is no time or no weekday", () => {
    for (const [start, end] of [["09:00", "25:00"], ["abc", "def"], ["", ""], ["-1:00", "09:00"], ["24:00", "24:00"], ["9:00", "10:00"], ["09:60", "10:00"]] as const)
      expect(weeklyHoursProblems([monday(start, end)]).map(({ problem }) => problem)).toEqual(["format"]);
    for (const weekday of [0, 8, 1.5]) expect(weeklyHoursProblems([{ ...monday("09:00", "17:00"), weekday: weekday as 1 }])).toHaveLength(1);
    expect(weeklyHoursProblems([monday("09:00:00", "24:00:00")])).toEqual([]);
  });

  it("adds hours after a break, else in the largest free part, and none to a full day", () => {
    expect(nextRange([monday("09:00", "12:00")])).toEqual({ start: "13:00", end: "17:00" });
    expect(nextRange([monday("09:00", "22:00")])).toEqual({ start: "23:00", end: "24:00" });
    expect(nextRange([monday("09:00", "24:00")])).toEqual({ start: "00:00", end: "04:00" });
    expect(nextRange([monday("00:00", "10:00"), monday("12:00", "24:00")])).toEqual({ start: "10:00", end: "12:00" });
    expect(nextRange([monday("00:00", "24:00")])).toBeUndefined();
    for (const taken of [["09:00", "12:00"], ["09:00", "22:00"], ["09:00", "23:30"], ["00:10", "24:00"]] as const) {
      const added = nextRange([monday(taken[0], taken[1])]);
      if (added) expect(weeklyHoursProblems([monday(taken[0], taken[1]), { weekday: 1, ...added }])).toEqual([]);
    }
  });

  it("replaces the hours of some days and keeps the rest, in the order of the week", () => {
    const week = [monday("09:00", "17:00"), { weekday: 3 as const, start: "10:00", end: "11:00" }];
    const next = withHours(week, [5, 2], [{ start: "08:00", end: "12:00" }]);
    expect(next.map(({ weekday }) => weekday)).toEqual([1, 2, 3, 5]);
    expect(next[0]).toBe(week[0]);
    expect(hoursOf(withHours(week, [1], []), 1)).toEqual([]);
  });
});

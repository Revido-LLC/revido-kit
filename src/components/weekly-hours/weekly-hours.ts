/** Monday is 1 and Sunday is 7, as in ISO 8601. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** One stretch of time on one day of the week. A day that is not in the list is closed; one with a break is in it twice. */
export interface WeeklyHours {
  weekday: Weekday;
  /** "09:00", from "00:00" to "23:59". */
  start: string;
  /** "17:00". The end of the day is "24:00"; hours never run into the next day. */
  end: string;
}

export interface WeeklyHoursProblem {
  weekday: Weekday;
  /** Which hours of that day, counted from 0. */
  index: number;
  /**
   * `format`: a time is not written as "09:00", or the weekday is not 1 to 7. `order`: the end is not after the start.
   * `overlap`: they share time with earlier hours in the list.
   */
  problem: "format" | "order" | "overlap";
}

/** @internal */
export const DAY_END = 1440;
export type Range = Pick<WeeklyHours, "start" | "end">;

/** Minutes since midnight, NaN for what is no time. An end of "00:00" is the end of the day. Databases add seconds. @internal */
export function minutesOf(time: string, isEnd = false): number {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/.test(time) && !(isEnd && /^24:00(?::00)?$/.test(time))) return NaN;
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  const minutes = hour * 60 + minute;
  return isEnd && minutes === 0 ? DAY_END : minutes;
}

/** "09:30", and "24:00" for the end of the day. @internal */
export const timeText = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** The hours of one day, in the order of the list. @internal */
export const hoursOf = (hours: readonly WeeklyHours[], weekday: Weekday): WeeklyHours[] => hours.filter((entry) => entry.weekday === weekday);

/** The list with other hours for some days; the rest of it stays as it is, and days are in order. @internal */
export function withHours(hours: readonly WeeklyHours[], weekdays: readonly Weekday[], ranges: readonly Range[]): WeeklyHours[] {
  const others = hours.filter((entry) => !weekdays.includes(entry.weekday));
  const added = weekdays.flatMap((weekday) => ranges.map(({ start, end }) => ({ weekday, start, end })));
  return [...others, ...added].sort((a, b) => a.weekday - b.weekday);
}

/**
 * What cannot be saved: something that is no time, an end that is not after its start, and hours of the same day that
 * overlap. Empty when all is well, also on the server, so `weeklyHoursProblems(hours).length > 0` decides whether to save. The editor shows the same problems.
 */
export function weeklyHoursProblems(hours: readonly WeeklyHours[]): WeeklyHoursProblem[] {
  const seen = new Map<Weekday, { start: number; end: number }[]>();
  return hours.flatMap(({ weekday, start: from, end: to }) => {
    const day = seen.get(weekday) ?? [];
    seen.set(weekday, day);
    const start = minutesOf(from), end = minutesOf(to, true), index = day.length;
    const isWritten = !Number.isNaN(start + end) && Number.isInteger(weekday) && weekday >= 1 && weekday <= 7;
    const problem = !isWritten ? "format" : end <= start ? "order" : day.some((other) => other.end > other.start && start < other.end && end > other.start) ? "overlap" : undefined;
    day.push({ start, end });
    return problem ? [{ weekday, index, problem }] : [];
  });
}

/** An hour's break and then up to four hours, or whatever is left. */
const BREAK = 60, LENGTH = 240, SHORTEST = 15;

/**
 * Hours to add to a day: after the last ones, else in the largest free part of the day. Undefined when the day is full.
 * @internal
 */
export function nextRange(ranges: readonly Range[]): Range | undefined {
  const taken = ranges.map(({ start, end }) => ({ start: minutesOf(start), end: minutesOf(end, true) })).filter(({ start, end }) => end > start).sort((a, b) => a.start - b.start);
  const last = Math.max(0, ...taken.map(({ end }) => end));
  if (DAY_END - last >= BREAK + SHORTEST) return { start: timeText(last + BREAK), end: timeText(Math.min(last + BREAK + LENGTH, DAY_END)) };
  let from = 0;
  let largest = { start: last, end: DAY_END };
  for (const { start, end } of taken) {
    if (start - from > largest.end - largest.start) largest = { start: from, end: start };
    from = Math.max(from, end);
  }
  if (largest.end - largest.start < SHORTEST) return undefined;
  return { start: timeText(largest.start), end: timeText(Math.min(largest.start + LENGTH, largest.end)) };
}

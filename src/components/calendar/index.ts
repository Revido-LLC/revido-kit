export {
  Calendar,
  RangeCalendar,
  defaultRangePresets,
  type CalendarProps,
  type CalendarSize,
  type RangeCalendarProps,
  type RangePreset,
} from "./calendar";
// Date values for Calendar / DatePicker come from @internationalized/date. Re-exported so apps
// use the Kit's copy (one CalendarDate class) instead of installing and version-matching their own.
export {
  endOfMonth,
  getLocalTimeZone,
  isWeekend,
  parseDate,
  startOfMonth,
  startOfWeek,
  today,
  type CalendarDate,
  type DateValue,
} from "@internationalized/date";

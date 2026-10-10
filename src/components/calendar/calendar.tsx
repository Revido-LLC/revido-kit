"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Ref } from "react";
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Heading,
  RangeCalendar as AriaRangeCalendar,
  Text,
  type CalendarCellRenderProps,
  type CalendarProps as AriaCalendarProps,
  type DateValue,
  type RangeCalendarProps as AriaRangeCalendarProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { fieldStyles } from "../field/field";

const navButtonClassName = cn(
  "inline-flex size-control-compact cursor-default items-center justify-center rounded-control text-foreground-secondary outline-none",
  "hover:bg-background-hover hover:text-foreground pressed:bg-background-active",
  "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:opacity-40",
);

function CalendarHeader() {
  return (
    <header className="flex items-center gap-1 pb-2">
      <AriaButton slot="previous" className={navButtonClassName}>
        <ChevronLeft aria-hidden />
      </AriaButton>
      <Heading className="flex-1 text-center text-body font-medium text-foreground" />
      <AriaButton slot="next" className={navButtonClassName}>
        <ChevronRight aria-hidden />
      </AriaButton>
    </header>
  );
}

function cellClassName(state: CalendarCellRenderProps, range: boolean) {
  const {
    isSelected,
    isSelectionStart,
    isSelectionEnd,
    isFocusVisible,
    isDisabled,
    isUnavailable,
    isOutsideMonth,
    isHovered,
    isPressed,
    isToday,
    isInvalid,
  } = state;
  const isEdge = !range || isSelectionStart || isSelectionEnd;
  return cn(
    "relative flex size-8 cursor-default items-center justify-center rounded-control text-body tabular-nums outline-none",
    "transition-[background-color,color] duration-(--duration-fast) ease-standard",
    isOutsideMonth && "hidden",
    !isSelected && isHovered && "bg-background-hover",
    !isSelected && isPressed && "bg-background-active",
    isSelected && isEdge && "bg-primary text-primary-foreground",
    isSelected && !isEdge && "rounded-none bg-primary-subtle text-foreground",
    isSelected && range && isSelectionStart && !isSelectionEnd && "rounded-r-none",
    isSelected && range && isSelectionEnd && !isSelectionStart && "rounded-l-none",
    isInvalid && isSelected && "bg-destructive text-destructive-foreground",
    // Today: cobalt text + a dot under the number (kept when selected).
    isToday && !isSelected && "font-semibold text-primary-text",
    isToday &&
      "after:absolute after:bottom-1 after:size-1 after:rounded-pill after:bg-current after:content-['']",
    (isDisabled || isUnavailable) && "text-foreground-quaternary",
    isUnavailable && "line-through",
    isFocusVisible && "z-10 ring-3 ring-ring/35",
  );
}

function CalendarMonthGrid({ range }: { range: boolean }) {
  return (
    <CalendarGrid className="border-separate border-spacing-y-0.5" weekdayStyle="short">
      <CalendarGridHeader>
        {(day) => (
          <CalendarHeaderCell className="size-8 pb-1 text-2xs font-medium text-foreground-tertiary">
            {day}
          </CalendarHeaderCell>
        )}
      </CalendarGridHeader>
      <CalendarGridBody>
        {(date) => (
          <CalendarCell
            date={date}
            data-slot="calendar-cell"
            className={(state) => cellClassName(state, range)}
          />
        )}
      </CalendarGridBody>
    </CalendarGrid>
  );
}

export interface CalendarProps<T extends DateValue> extends Omit<AriaCalendarProps<T>, "className" | "children" | "style"> {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Shown under the grid while the value is invalid. */
  errorMessage?: string;
}

/**
 * A month grid for picking one date. Week start, weekday names and month
 * names follow the locale (KitProvider `locale`); today is marked in cobalt
 * with a dot; the selection is a cobalt fill. Arrow keys move by day/week,
 * Page Up/Down by month, Home/End to week edges.
 *
 * Use inline when the date is the main input (scheduling). In forms use
 * DatePicker, which opens this in a popover. Values are
 * `@internationalized/date` objects (`parseDate("2026-10-10")`, `today(tz)`).
 */
export function Calendar<T extends DateValue>({ ref, className, errorMessage, ...props }: CalendarProps<T>) {
  return (
    <AriaCalendar<T> {...props} ref={ref} data-slot="calendar" className={cn("w-fit", className)}>
      <CalendarHeader />
      <CalendarMonthGrid range={false} />
      {errorMessage ? (
        <Text slot="errorMessage" className={cn(fieldStyles.error, "pt-2")}>
          {errorMessage}
        </Text>
      ) : null}
    </AriaCalendar>
  );
}

export interface RangeCalendarProps<T extends DateValue>
  extends Omit<AriaRangeCalendarProps<T>, "className" | "children" | "style"> {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Shown under the grid while the value is invalid. */
  errorMessage?: string;
}

/**
 * Calendar for picking a start and end date: the ends are cobalt, the days
 * between a soft cobalt tint. Same keyboard and locale behaviour as Calendar.
 * In forms use DateRangePicker.
 */
export function RangeCalendar<T extends DateValue>({ ref, className, errorMessage, ...props }: RangeCalendarProps<T>) {
  return (
    <AriaRangeCalendar<T> {...props} ref={ref} data-slot="range-calendar" className={cn("w-fit", className)}>
      <CalendarHeader />
      <CalendarMonthGrid range />
      {errorMessage ? (
        <Text slot="errorMessage" className={cn(fieldStyles.error, "pt-2")}>
          {errorMessage}
        </Text>
      ) : null}
    </AriaRangeCalendar>
  );
}

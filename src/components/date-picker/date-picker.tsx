"use client";

import { CalendarDays } from "lucide-react";
import type { Ref } from "react";
import {
  Button as AriaButton,
  DateInput,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DateSegment,
  Dialog,
  Group,
  Popover,
  useLocale,
  type DatePickerProps as AriaDatePickerProps,
  type DateRangePickerProps as AriaDateRangePickerProps,
  type DateValue,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { kitLayerStyle } from "../../lib/overlay";
import { Calendar, RangeCalendar } from "../calendar/calendar";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";
import { formatDisplayDate, type DisplayFormat } from "./format-display-date";

const segmentClassName = cn(
  "rounded-sm px-0.5 tabular-nums text-foreground outline-none caret-transparent",
  "type-literal:px-0 type-literal:text-foreground-tertiary",
  "placeholder-shown:text-foreground-tertiary",
  "focus:bg-primary focus:text-primary-foreground",
  "disabled:text-foreground-quaternary",
);

function Segments({ slot, className }: { slot?: "start" | "end"; className?: string }) {
  return (
    <DateInput slot={slot} className={cn("flex min-w-0 items-center", className)}>
      {(segment) => <DateSegment segment={segment} className={segmentClassName} />}
    </DateInput>
  );
}

function CalendarButton() {
  return (
    <AriaButton
      className={cn(
        "ml-auto inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-foreground-tertiary outline-none",
        "hover:bg-background-hover hover:text-foreground pressed:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35",
        "disabled:cursor-not-allowed",
      )}
    >
      <CalendarDays aria-hidden />
    </AriaButton>
  );
}

const popoverClassName = cn(
  "z-popover rounded-card border border-border-subtle bg-popover p-3 text-popover-foreground shadow-popover outline-none",
  "entering:animate-in entering:fade-in-0 entering:zoom-in-95 exiting:animate-out exiting:fade-out-0 exiting:zoom-out-95 duration-(--duration-base)",
);

export interface DatePickerProps<T extends DateValue>
  extends Omit<AriaDatePickerProps<T>, "className" | "children" | "style">,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + field + help). */
  className?: string;
  /** Classes for the bordered field. */
  controlClassName?: string;
  /** `md` 32px (default) or `compact` 28px. */
  size?: FieldSize;
  /**
   * How the chosen date reads when the field isn't being edited.
   * `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL).
   * `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only).
   * `day-month`: "26 Sep, 2026".
   * Focusing the field always shows the typeable segments, so typing and
   * screen readers work the same in every format.
   */
  displayFormat?: DisplayFormat;
}

/**
 * A date field with typeable, locale-ordered segments (dd-mm-jjjj in nl-NL),
 * optionally shown as "Sep 26th, 2026" or "26 Sep, 2026" when not editing
 * (`displayFormat`), and a calendar popover. 32px, 6px radius. Values are
 * `@internationalized/date` objects; `minValue`, `maxValue` and
 * `isDateUnavailable` constrain both typing and the calendar.
 *
 * Use for single dates in forms and filters (due date, invoice date). For a
 * period use DateRangePicker; for an always-visible month use Calendar.
 */
export function DatePicker<T extends DateValue>({
  ref,
  className,
  controlClassName,
  size = "md",
  displayFormat = "numeric",
  label,
  description,
  errorMessage,
  ...props
}: DatePickerProps<T>) {
  const { locale } = useLocale();
  return (
    <AriaDatePicker<T> {...props} ref={ref} data-slot="date-picker" className={cn(fieldStyles.root, className)}>
      {({ state, isFocusWithin }) => {
        const showDisplay = displayFormat !== "numeric" && !isFocusWithin && state.value != null;
        return (
          <>
            {label ? <FieldLabel>{label}</FieldLabel> : null}
            <Group className={cn(fieldControlVariants({ size }), "w-auto pr-1", controlClassName)}>
              <div className="grid min-w-0">
                <Segments className={cn("[grid-area:1/1]", showDisplay && "opacity-0")} />
                {showDisplay ? (
                  <span aria-hidden data-slot="date-display" className="pointer-events-none self-center truncate text-foreground [grid-area:1/1]">
                    {formatDisplayDate(state.value!, displayFormat, locale)}
                  </span>
                ) : null}
              </div>
              <CalendarButton />
            </Group>
            <FieldHelp description={description} errorMessage={errorMessage} />
            <Popover offset={4} style={kitLayerStyle} placement="bottom start" className={popoverClassName}>
              <Dialog className="outline-none">
                <Calendar />
              </Dialog>
            </Popover>
          </>
        );
      }}
    </AriaDatePicker>
  );
}

export interface DateRangePickerProps<T extends DateValue>
  extends Omit<AriaDateRangePickerProps<T>, "className" | "children" | "style">,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  controlClassName?: string;
  size?: FieldSize;
  /**
   * How the chosen date reads when the field isn't being edited.
   * `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL).
   * `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only).
   * `day-month`: "26 Sep, 2026".
   * Focusing the field always shows the typeable segments, so typing and
   * screen readers work the same in every format.
   */
  displayFormat?: DisplayFormat;
}

/**
 * Start and end date segments in one field with a range-calendar popover.
 * Use for periods (reporting ranges, leave, sprint dates).
 */
export function DateRangePicker<T extends DateValue>({
  ref,
  className,
  controlClassName,
  size = "md",
  displayFormat = "numeric",
  label,
  description,
  errorMessage,
  ...props
}: DateRangePickerProps<T>) {
  const { locale } = useLocale();
  return (
    <AriaDateRangePicker<T>
      {...props}
      ref={ref}
      data-slot="date-range-picker"
      className={cn(fieldStyles.root, className)}
    >
      {({ state, isFocusWithin }) => {
        const showDisplay =
          displayFormat !== "numeric" && !isFocusWithin && state.value?.start != null && state.value?.end != null;
        return (
          <>
            {label ? <FieldLabel>{label}</FieldLabel> : null}
            <Group className={cn(fieldControlVariants({ size }), "w-auto pr-1", controlClassName)}>
              <div className="grid min-w-0">
                <div className={cn("flex min-w-0 items-center [grid-area:1/1]", showDisplay && "opacity-0")}>
                  <Segments slot="start" />
                  <span aria-hidden className="px-1 text-foreground-tertiary">
                    –
                  </span>
                  <Segments slot="end" />
                </div>
                {showDisplay ? (
                  <span aria-hidden data-slot="date-display" className="pointer-events-none self-center truncate text-foreground [grid-area:1/1]">
                    {formatDisplayDate(state.value!.start!, displayFormat, locale)} – {formatDisplayDate(state.value!.end!, displayFormat, locale)}
                  </span>
                ) : null}
              </div>
              <CalendarButton />
            </Group>
            <FieldHelp description={description} errorMessage={errorMessage} />
            <Popover offset={4} style={kitLayerStyle} placement="bottom start" className={popoverClassName}>
              <Dialog className="outline-none">
                <RangeCalendar visibleMonths={2} presets />
              </Dialog>
            </Popover>
          </>
        );
      }}
    </AriaDateRangePicker>
  );
}

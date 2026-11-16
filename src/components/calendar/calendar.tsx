"use client";

import type { KitMessageKey } from "../../lib/messages";
import { useKitMessages } from "../../providers/kit-messages";
import {
  DateFormatter,
  endOfMonth,
  getDayOfWeek,
  isSameMonth,
  isWeekend,
  startOfMonth,
  today,
  type CalendarDate,
} from "@internationalized/date";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { m, useAnimationControls, useReducedMotion } from "motion/react";
import { useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from "react";
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarMonthPicker,
  CalendarStateContext,
  CalendarYearPicker,
  Heading,
  RangeCalendar as AriaRangeCalendar,
  RangeCalendarStateContext,
  Text,
  useLocale,
  type CalendarCellRenderProps,
  type CalendarProps as AriaCalendarProps,
  type DateValue,
  type RangeCalendarProps as AriaRangeCalendarProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { fieldStyles } from "../field/field";

type View = "day" | "month" | "year";
type AnyCalendarState = NonNullable<React.ContextType<typeof CalendarStateContext>>;
type RangeState = NonNullable<React.ContextType<typeof RangeCalendarStateContext>>;

const YEARS_PER_PAGE = 20;

/** The state of whichever calendar (single or range) we are inside. */
function useCalendarState(): { state: AnyCalendarState | RangeState; range: RangeState | null } {
  const single = useContext(CalendarStateContext);
  const range = useContext(RangeCalendarStateContext);
  const state = single ?? range;
  if (!state) throw new Error("Calendar parts must render inside Calendar or RangeCalendar.");
  return { state, range };
}

// ── Header ──────────────────────────────────────────────────────────────────

const iconButtonClassName = cn(
  "inline-flex size-(--size-step-7) cursor-pointer items-center justify-center rounded-pill text-foreground-tertiary outline-none",
  "transition-colors duration-(--duration-fast) ease-standard",
  "hover:bg-background-hover hover:text-foreground pressed:bg-background-active",
  "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:opacity-40",
);

const captionClassName = cn(
  "inline-flex h-control-compact cursor-pointer items-center gap-1.5 rounded-pill px-2 text-body font-semibold text-foreground outline-none",
  "transition-colors duration-(--duration-fast) ease-standard",
  "hover:bg-background-hover pressed:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35",
  "aria-expanded:bg-background-hover",
);

function Caption({
  label,
  children,
  expanded,
  onPress,
}: {
  label: string;
  children: ReactNode;
  expanded: boolean;
  onPress: () => void;
}) {
  return (
    <AriaButton slot={null} aria-label={label} aria-expanded={expanded} onPress={onPress} className={captionClassName}>
      {children}
      <ChevronDown
        aria-hidden
        strokeWidth={1.5}
        className={cn(
          "size-(--size-step-3-5) text-foreground-quaternary transition-transform duration-(--duration-fast) ease-standard",
          expanded && "rotate-180",
        )}
      />
    </AriaButton>
  );
}

function CalendarHeader({ view, setView }: { view: View; setView: (view: View) => void }) {
  const t = useKitMessages();
  const { state } = useCalendarState();
  const { locale } = useLocale();
  const { start, end } = state.visibleRange;
  const monthFormatter = useMemo(
    () => new DateFormatter(locale, { month: "long", timeZone: state.timeZone }),
    [locale, state.timeZone],
  );
  const month = monthFormatter.format(start.toDate(state.timeZone));
  // Built here rather than by React Aria: its Intl *range* format ("October – November 2026")
  // differs between Node and browsers, which breaks hydration. Each end is a plain,
  // locale-ordered month + year.
  const monthYear = new DateFormatter(locale, { month: "long", year: "numeric", timeZone: state.timeZone });
  const title = isSameMonth(start, end)
    ? monthYear.format(start.toDate(state.timeZone))
    : `${monthYear.format(start.toDate(state.timeZone))} – ${monthYear.format(end.toDate(state.timeZone))}`;
  const titleParts = monthYear.formatToParts(start.toDate(state.timeZone));

  // Day view: React Aria's own slots page by the visible duration. Month view
  // pages by a year, year view by a page of years.
  const step = view === "month" ? { years: 1 } : { years: YEARS_PER_PAGE };
  const move = (sign: 1 | -1) =>
    state.setFocusedDate(
      sign === 1 ? state.focusedDate.add(step) : state.focusedDate.subtract(step),
    );

  return (
    <header className="flex items-center gap-1">
      {/* The accessible month/year heading the grid is labelled by. */}
      <Heading className="sr-only">{title}</Heading>
      {view === "month" ? (
        <AriaButton slot={null} aria-label={t("Back to days")} onPress={() => setView("day")} className={iconButtonClassName}>
          <ChevronLeft aria-hidden className="size-(--size-step-4)" strokeWidth={1.5} />
        </AriaButton>
      ) : null}
      {view === "day" ? (
        <Caption label={t("Choose month, {month}", { month })} expanded={false} onPress={() => setView("month")}>
          <span className="whitespace-nowrap capitalize">
            {titleParts.map((part, index) => (
              <span key={index} className={part.type === "year" ? "font-normal tabular-nums text-foreground-tertiary" : undefined}>
                {part.value}
              </span>
            ))}
          </span>
        </Caption>
      ) : (
        <Caption
          label={view === "month" ? t("Choose year, {year}", { year: start.year }) : t("Back to days")}
          expanded={view === "year"}
          onPress={() => setView(view === "month" ? "year" : "day")}
        >
          <span className="tabular-nums">{start.year}</span>
        </Caption>
      )}
      <div className="flex items-center gap-0.5">
        {view === "day" ? (
          <>
            <AriaButton slot="previous" className={iconButtonClassName}>
              <ChevronLeft aria-hidden className="size-(--size-step-4)" strokeWidth={1.5} />
            </AriaButton>
            <AriaButton slot="next" className={iconButtonClassName}>
              <ChevronRight aria-hidden className="size-(--size-step-4)" strokeWidth={1.5} />
            </AriaButton>
          </>
        ) : (
          <>
            <AriaButton
              slot={null}
              aria-label={view === "month" ? t("Previous year") : t("Earlier years")}
              onPress={() => move(-1)}
              className={iconButtonClassName}
            >
              <ChevronLeft aria-hidden className="size-(--size-step-4)" strokeWidth={1.5} />
            </AriaButton>
            <AriaButton
              slot={null}
              aria-label={view === "month" ? t("Next year") : t("Later years")}
              onPress={() => move(1)}
              className={iconButtonClassName}
            >
              <ChevronRight aria-hidden className="size-(--size-step-4)" strokeWidth={1.5} />
            </AriaButton>
          </>
        )}
      </div>
    </header>
  );
}

// ── Month and year pickers ──────────────────────────────────────────────────

// Separate the inner current-date marker from the outer keyboard focus ring.
const currentSelectionClassName =

  // position-exception: date markers and pickers overlay their calendar cells
  "before:absolute before:inset-0.5 before:rounded-pill before:ring-1 before:ring-inset before:ring-primary-foreground/60 before:content-['']";

function pickerItemClassName(isSelected: boolean, isCurrent: boolean) {
  return cn(
    "relative inline-flex h-(--size-step-9) cursor-pointer items-center justify-center rounded-pill text-body outline-none",
    "transition-colors duration-(--duration-fast) ease-standard",
    "focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed disabled:text-foreground-quaternary",
    isSelected
      ? "bg-primary font-medium text-primary-foreground hover:bg-primary-hover"
      : "text-foreground hover:bg-background-hover pressed:bg-background-active",
    isCurrent && !isSelected && "font-semibold text-primary-text",
    isCurrent && isSelected && currentSelectionClassName,
    isCurrent && !isSelected &&

      // position-exception: date markers and pickers overlay their calendar cells
      "after:absolute after:bottom-1 after:size-(--size-step-1) after:rounded-pill after:bg-current after:content-['']",
  );
}

/** Whole month/year lies outside minValue…maxValue. */
function outOfBounds(state: AnyCalendarState | RangeState, first: CalendarDate, last: CalendarDate) {
  return (
    (state.minValue != null && last.compare(state.minValue) < 0) ||
    (state.maxValue != null && first.compare(state.maxValue) > 0)
  );
}

function MonthPicker({ onDone }: { onDone: () => void }) {
  const { state } = useCalendarState();
  const now = today(state.timeZone);
  return (
    <CalendarMonthPicker format="short">
      {({ items, value, onChange, "aria-label": label }) => (
        <div role="group" aria-label={label} data-slot="calendar-months" className="grid size-full max-w-(--size-step-72) grid-cols-3 content-center gap-1">
          {items.map((item) => (
            <AriaButton
              key={item.id}
              slot={null}
              aria-pressed={item.id === value}
              isDisabled={outOfBounds(state, startOfMonth(item.date), endOfMonth(item.date))}
              onPress={() => {
                onChange(item.id);
                onDone();
              }}
              className={pickerItemClassName(item.id === value, isSameMonth(item.date, now))}
            >
              {/* en-GB abbreviates September as "Sept"; keep every month at three letters. */}
              <span className="capitalize">{item.formatted === "Sept" ? "Sep" : item.formatted}</span>
            </AriaButton>
          ))}
        </div>
      )}
    </CalendarMonthPicker>
  );
}

function YearPicker({ onDone }: { onDone: () => void }) {
  const { state } = useCalendarState();
  const now = today(state.timeZone);
  return (
    <CalendarYearPicker visibleYears={YEARS_PER_PAGE}>
      {({ items, value, onChange, "aria-label": label }) => (
        <div role="group" aria-label={label} data-slot="calendar-years" className="grid size-full max-w-(--size-step-72) grid-cols-4 content-center gap-1">
          {items.map((item) => (
            <AriaButton
              key={item.id}
              slot={null}
              aria-pressed={item.id === value}
              isDisabled={outOfBounds(state, item.date.set({ month: 1, day: 1 }), item.date.set({ month: 12, day: 31 }))}
              onPress={() => {
                onChange(item.id);
                onDone();
              }}
              className={cn(pickerItemClassName(item.id === value, item.date.year === now.year), "tabular-nums")}
            >
              {item.formatted}
            </AriaButton>
          ))}
        </div>
      )}
    </CalendarYearPicker>
  );
}

// ── Day grid ────────────────────────────────────────────────────────────────

interface CellContext {
  range: boolean;
  multiMonth: boolean;
  locale: string;
}

/** The square cell: carries the range band so it runs unbroken across a week. */
function cellClassName(state: CalendarCellRenderProps, date: CalendarDate, { range, multiMonth, locale }: CellContext) {
  const { isSelected, isSelectionStart, isSelectionEnd, isOutsideMonth, isDisabled, isUnavailable } = state;
  const inBand = range && isSelected && !isOutsideMonth && !(isSelectionStart && isSelectionEnd);
  const weekday = getDayOfWeek(date, locale);
  const rowStart = weekday === 0 || date.day === 1;
  const rowEnd = weekday === 6 || date.day === date.calendar.getDaysInMonth(date);
  return cn(
    "group/cell relative flex size-(--size-step-9) cursor-pointer items-center justify-center outline-none",
    inBand && !isSelectionStart && !isSelectionEnd && "bg-primary-subtle",
    // Range ends: the band starts/stops at the middle of the cell, behind the cobalt cap.
    inBand && isSelectionStart && "bg-linear-to-r rtl:bg-linear-to-l from-transparent from-50% to-primary-subtle to-50%",
    inBand && isSelectionEnd && "bg-linear-to-l rtl:bg-linear-to-r from-transparent from-50% to-primary-subtle to-50%",
    inBand && rowStart && "rounded-s-pill",
    inBand && rowEnd && "rounded-e-pill",
    isOutsideMonth && (multiMonth ? "invisible" : "pointer-events-none"),
    (isDisabled || isUnavailable) && "cursor-not-allowed",
  );
}

/** The number inside the cell: hover, today and the selected cap. */
function dayClassName(state: CalendarCellRenderProps, date: CalendarDate, { range, locale }: CellContext) {
  const {
    isSelected,
    isSelectionStart,
    isSelectionEnd,
    isOutsideMonth,
    isHovered,
    isPressed,
    isFocusVisible,
    isDisabled,
    isUnavailable,
    isToday,
    isInvalid,
  } = state;
  const isCap = isSelected && !isOutsideMonth && (!range || isSelectionStart || isSelectionEnd);
  const muted = isDisabled || isUnavailable || isOutsideMonth;
  return cn(
    "relative flex size-(--size-step-9) items-center justify-center rounded-pill text-body tabular-nums",
    "transition-[background-color,color,box-shadow] duration-(--duration-fast) ease-standard",
    !isCap && (isWeekend(date, locale) ? "text-foreground-secondary" : "text-foreground"),
    !isCap && !muted && isHovered && (isSelected ? "bg-background-selected" : "bg-background-hover"),
    !isCap && !muted && isPressed && "bg-background-active",
    isCap && "bg-primary font-semibold text-primary-foreground",
    isCap && isHovered && "bg-primary-hover",
    isCap && isInvalid && "bg-destructive text-destructive-foreground",
    // A selected today uses inner contrast instead of placing a dot on the fill.
    isToday && !isCap && !muted && "font-semibold text-primary-text",
    isToday && isSelected && !isOutsideMonth && cn(currentSelectionClassName, !isCap && "before:ring-primary-text/35"),
    isToday && !isSelected && !isOutsideMonth &&

      // position-exception: date markers and pickers overlay their calendar cells
      "after:absolute after:bottom-1 after:size-(--size-step-1) after:rounded-pill after:bg-current after:content-['']",
    muted && "text-foreground-quaternary",
    isUnavailable && "line-through",
    isFocusVisible && "z-raised ring-3 ring-ring/35",
  );
}

function MonthGrid({ offset, ctx, label }: { offset: number; ctx: CellContext; label: boolean }) {
  const { state } = useCalendarState();
  const { locale } = useLocale();
  const monthLabel = new DateFormatter(locale, { month: "long", year: "numeric", timeZone: state.timeZone }).format(
    state.visibleRange.start.add({ months: offset }).toDate(state.timeZone),
  );
  return (
    <div className="flex flex-col gap-1">
      {label ? (
        <div aria-hidden className="text-center text-xs font-medium capitalize text-foreground-secondary">
          {monthLabel}
        </div>
      ) : null}
      <CalendarGrid offset={{ months: offset }} weekdayStyle="short" className="border-collapse [&_td]:p-0 [&_td]:py-0.5">
        <CalendarGridHeader>
          {(day) => (
            <CalendarHeaderCell className="size-(--size-step-9) pb-2 text-2xs font-medium text-foreground-quaternary">
              {day}
            </CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => (
            <CalendarCell date={date} data-slot="calendar-cell" className={(state) => cellClassName(state, date, ctx)}>
              {(state) => <span className={dayClassName(state, date, ctx)}>{state.formattedDate}</span>}
            </CalendarCell>
          )}
        </CalendarGridBody>
      </CalendarGrid>
    </div>
  );
}

// ── Footer and presets ──────────────────────────────────────────────────────

const footerButtonClassName = cn(
  "inline-flex h-control-compact cursor-pointer items-center rounded-pill px-2.5 text-xs font-medium text-foreground-secondary outline-none",
  "transition-colors duration-(--duration-fast) ease-standard",
  "hover:bg-background-hover hover:text-foreground pressed:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35",
  "disabled:cursor-not-allowed disabled:opacity-40",
);

function CalendarFooter({ hidden }: { hidden: boolean }) {
  const t = useKitMessages();
  const { state, range } = useCalendarState();
  const { locale } = useLocale();
  const now = today(state.timeZone);
  const todayUnavailable = state.isCellUnavailable(now) || state.isInvalid(now);

  let summary: ReactNode = null;
  if (range) {
    const value = range.value;
    if (value?.start && value.end) {
      const days = value.end.compare(value.start) + 1;
      summary = days === 1 ? t("{count} day", { count: days }) : t("{count} days", { count: days });
    } else if (range.anchorDate) {
      summary = t("Pick an end date");
    }
  } else {
    const value = (state as AnyCalendarState).value;
    if (value && !Array.isArray(value)) {
      summary = new DateFormatter(locale, { weekday: "short", day: "numeric", month: "short", timeZone: state.timeZone }).format(
        (value as CalendarDate).toDate(state.timeZone),
      );
    }
  }

  return (
    <footer className={cn("flex items-center justify-between gap-2 border-t border-border-subtle pt-2", hidden && "invisible")}>
      <span data-slot="calendar-summary" className="truncate text-xs font-medium tabular-nums text-foreground-secondary">
        {summary}
      </span>
      <AriaButton
        slot={null}
        isDisabled={todayUnavailable || state.isDisabled || state.isReadOnly}
        onPress={() => {
          state.setFocusedDate(now);
          if (!range) (state as AnyCalendarState).selectDate(now);
        }}
        className={footerButtonClassName}
      >
        {t("Today")}
      </AriaButton>
    </footer>
  );
}

export interface RangePreset {
  label: string;
  /** Start and end of the range, given today's date. */
  range: (today: CalendarDate) => { start: CalendarDate; end: CalendarDate };
}

/** Quick ranges for reporting and filters. Pass your own (translated) list to `presets`. */
export const defaultRangePresets: RangePreset[] = [
  { label: "Today", range: (t) => ({ start: t, end: t }) },
  { label: "Last 7 days", range: (t) => ({ start: t.subtract({ days: 6 }), end: t }) },
  { label: "Last 30 days", range: (t) => ({ start: t.subtract({ days: 29 }), end: t }) },
  { label: "This month", range: (t) => ({ start: startOfMonth(t), end: endOfMonth(t) }) },
  {
    label: "Last month",
    range: (t) => {
      const previous = t.subtract({ months: 1 });
      return { start: startOfMonth(previous), end: endOfMonth(previous) };
    },
  },
  {
    label: "This quarter",
    range: (t) => {
      const start = t.set({ month: Math.floor((t.month - 1) / 3) * 3 + 1, day: 1 });
      return { start, end: endOfMonth(start.add({ months: 2 })) };
    },
  },
  { label: "Year to date", range: (t) => ({ start: t.set({ month: 1, day: 1 }), end: t }) },
];

function Presets({ presets }: { presets: RangePreset[] }) {
  const t = useKitMessages();
  const { state, range } = useCalendarState();
  if (!range) return null;
  const now = today(state.timeZone);
  const value = range.value;
  return (
    <div role="group" aria-label={t("Quick ranges")} data-slot="calendar-presets" className="grid w-full shrink-0 grid-cols-2 gap-0.5 border-b border-border-subtle pb-2 sm:flex sm:w-(--size-step-36) sm:flex-col sm:border-e sm:border-b-0 sm:pe-2 sm:pb-0">
      {presets.map((preset) => {
        const { start, end } = preset.range(now);
        const active = !!value?.start && !!value.end && value.start.compare(start) === 0 && value.end.compare(end) === 0;
        return (
          <AriaButton
            key={preset.label}
            slot={null}
            aria-pressed={active}
            isDisabled={state.isDisabled || state.isReadOnly}
            onPress={() => {
              range.setValue({ start, end });
              range.setFocusedDate(start);
            }}
            className={cn(
              "inline-flex h-control-compact w-full cursor-pointer items-center rounded-control px-2 text-start text-body outline-none",
              "transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-3 focus-visible:ring-ring/35",
              "disabled:cursor-not-allowed disabled:opacity-40",
              active
                ? "bg-background-selected font-medium text-foreground"
                : "text-foreground-secondary hover:bg-background-hover hover:text-foreground",
            )}
          >
            {preset.label}
          </AriaButton>
        );
      })}
    </div>
  );
}

// ── Body shared by Calendar and RangeCalendar ───────────────────────────────

function CalendarBody({
  range,
  visibleMonths,
  showFooter,
  presets,
  errorMessage,
}: {
  range: boolean;
  visibleMonths: number;
  showFooter: boolean;
  presets?: RangePreset[];
  errorMessage?: string;
}) {
  const [view, setView] = useState<View>("day");
  const { state } = useCalendarState();
  const { locale, direction } = useLocale();
  const controls = useAnimationControls();
  const reducedMotion = useReducedMotion();
  const visibleStart = state.visibleRange.start;
  const previousStart = useRef(visibleStart);
  const ctx: CellContext = { range, multiMonth: visibleMonths > 1, locale };

  useEffect(() => {
    if (view !== "day") return;
    const travel = visibleStart.compare(previousStart.current);
    previousStart.current = visibleStart;
    if (reducedMotion) {
      controls.set({ x: 0, opacity: 1 });
      return;
    }
    if (travel === 0) return;
    const forward = (travel > 0) !== (direction === "rtl");
    // Animate the live grid in place: remounting it would break roving focus.
    void controls.start(
      { x: [forward ? "4%" : "-4%", 0], opacity: [0, 1] },
      { duration: 0.15, ease: [0.2, 0, 0, 1] },
    );
  }, [visibleStart, view, direction, controls, reducedMotion]);

  // Esc in the month/year picker goes back to the days instead of closing a popover.
  const onKeyDown = (event: KeyboardEvent) => {
    if (view !== "day" && event.key === "Escape") {
      event.stopPropagation();
      setView("day");
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row" onKeyDown={onKeyDown}>
      {presets?.length ? <Presets presets={presets} /> : null}
      <div className="flex min-w-0 flex-col gap-3">
        <CalendarHeader view={view} setView={setView} />
        {/* The pickers overlay the (hidden) day grid, so the calendar keeps its size. */}
        <div className="relative">
          <m.div animate={controls} initial={false} className={cn("flex gap-4", view !== "day" && "invisible")}>
            {Array.from({ length: visibleMonths }, (_, offset) => (
              <MonthGrid key={offset} offset={offset} ctx={ctx} label={visibleMonths > 1} />
            ))}
          </m.div>
          {view === "month" ? (
            <div className={
              // position-exception: date markers and pickers overlay their calendar cells
              "absolute inset-0 flex justify-center"
            }>
              <MonthPicker onDone={() => setView("day")} />
            </div>
          ) : null}
          {view === "year" ? (
            <div className={
              // position-exception: date markers and pickers overlay their calendar cells
              "absolute inset-0 flex justify-center"
            }>
              <YearPicker onDone={() => setView("month")} />
            </div>
          ) : null}
        </div>
        {errorMessage ? (
          <Text slot="errorMessage" className={fieldStyles.error}>
            {errorMessage}
          </Text>
        ) : null}
        {showFooter ? <CalendarFooter hidden={view !== "day"} /> : null}
      </div>
    </div>
  );
}

// ── Public components ───────────────────────────────────────────────────────

interface CalendarExtras {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Shown under the grid while the value is invalid. */
  errorMessage?: string;
  /** Months shown side by side (1–3). Default 1. */
  visibleMonths?: 1 | 2 | 3;
  /** The "Today" button and selection summary under the grid. Default true. */
  showFooter?: boolean;
}

export interface CalendarProps<T extends DateValue>
  extends Omit<AriaCalendarProps<T>, "className" | "children" | "style" | "visibleDuration">,
    CalendarExtras {}

/**
 * A month grid for picking one date. Click the month/year title to choose a
 * month, then its year header to jump years; week start, weekday and month names
 * follow the locale (KitProvider `locale`). Today is cobalt with a dot, the
 * selection a cobalt cap; a footer shows the choice and a Today shortcut.
 * Arrow keys move by day/week, Page Up/Down by month, Esc leaves a picker.
 *
 * Use inline when the date is the main input (scheduling). In forms use
 * DatePicker, which opens this in a popover. Values are
 * `@internationalized/date` objects; the Kit re-exports `parseDate`, `today`,
 * `getLocalTimeZone` and friends (`parseDate("2026-10-10")`, `today(tz)`).
 */
export function Calendar<T extends DateValue>({
  ref,
  className,
  errorMessage,
  visibleMonths = 1,
  showFooter = true,
  ...props
}: CalendarProps<T>) {
  return (
    <AriaCalendar<T>
      {...props}
      ref={ref}
      visibleDuration={{ months: visibleMonths }}
      data-slot="calendar"
      className={cn("inline-block", className)}
    >
      <CalendarBody range={false} visibleMonths={visibleMonths} showFooter={showFooter} errorMessage={errorMessage} />
    </AriaCalendar>
  );
}

export interface RangeCalendarProps<T extends DateValue>
  extends Omit<AriaRangeCalendarProps<T>, "className" | "children" | "style" | "visibleDuration">,
    CalendarExtras {
  /**
   * Quick ranges on the left (two columns above the month on phones). `true` uses `defaultRangePresets`
   * (Today, Last 7/30 days, This/Last month, This quarter, Year to date);
   * built-in labels use the Kit message catalog; custom list labels remain app owned.
   */
  presets?: boolean | RangePreset[];
}

/**
 * Calendar for picking a start and end date: cobalt caps at the ends joined
 * by a soft cobalt band (previewed while you hover after the first click).
 * Optional quick-range presets and several months side by side; the footer
 * shows the length in days. Same keyboard and locale behaviour as Calendar.
 * In forms use DateRangePicker.
 */
export function RangeCalendar<T extends DateValue>({
  ref,
  className,
  errorMessage,
  visibleMonths = 1,
  showFooter = true,
  presets,
  ...props
}: RangeCalendarProps<T>) {
  const t = useKitMessages();
  const presetList = presets === true ? defaultRangePresets.map((preset) => ({ ...preset, label: t(preset.label as KitMessageKey) })) : presets || undefined;
  return (
    <AriaRangeCalendar<T>
      {...props}
      ref={ref}
      visibleDuration={{ months: visibleMonths }}
      data-slot="range-calendar"
      className={cn("w-fit", className)}
    >
      <CalendarBody
        range
        visibleMonths={visibleMonths}
        showFooter={showFooter}
        presets={presetList}
        errorMessage={errorMessage}
      />
    </AriaRangeCalendar>
  );
}

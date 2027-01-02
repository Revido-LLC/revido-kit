"use client";

import type { Complete, NeedsHandler } from "../../lib/complete-props";
import type { KitMessageKey } from "../../lib/messages";
import { useDateText, type DateText } from "../../lib/date-names";
import { useKitMessages, useKitTranslation } from "../../providers/kit-messages";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import {
  endOfMonth,
  getDayOfWeek,
  isSameMonth,
  isWeekend,
  startOfMonth,
  today,
  type CalendarDate,
} from "@internationalized/date";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useAnimationControls, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type Ref, type RefObject, type ReactElement } from "react";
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
import { isKeyboardModality } from "../../lib/interaction-modality";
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

const touchHeight = "pointer-coarse:h-(--size-step-11)";
const touchSquare = "pointer-coarse:size-(--size-step-11)";
/**
 * How large a day is on touch screens. The days of one month take 44px where seven of them fit the screen, and never less
 * than they have with a mouse (`fit`). Several months side by side only take the room with `size="lg"`, where the app
 * counts on it.
 */
const dayTouchSize = ({ isLarge, multiMonth }: Pick<CellContext, "isLarge" | "multiMonth">) => isLarge ? "large" : multiMonth ? "same" : "fit";
const touchDay = {
  large: touchSquare,
  fit: "pointer-coarse:size-[clamp(var(--size-step-9),calc((100vw_-_var(--size-step-16))/7),var(--size-step-11))]",
  same: undefined,
};
/** The cell around the day is as wide as its column, so this is its least width. */
const touchCell = {
  large: "pointer-coarse:h-(--size-step-11) pointer-coarse:min-w-(--size-step-11)",
  fit: "pointer-coarse:h-[clamp(var(--size-step-9),calc((100vw_-_var(--size-step-16))/7),var(--size-step-11))] pointer-coarse:min-w-[clamp(var(--size-step-9),calc((100vw_-_var(--size-step-16))/7),var(--size-step-11))]",
  same: undefined,
};

const iconButtonBase = cn(
  "inline-flex size-(--size-step-7) cursor-pointer items-center justify-center rounded-button text-foreground-tertiary outline-none",
  "transition-colors duration-(--duration-fast) ease-standard",
  "hover:bg-background-hover hover:text-foreground pressed:bg-background-active",
  "focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
);

const captionBase = cn(
  "inline-flex h-control-compact cursor-pointer items-center gap-1.5 rounded-button px-2 text-body font-semibold text-foreground outline-none",
  "transition-colors duration-(--duration-fast) ease-standard",
  "hover:bg-background-hover pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring",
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
    <AriaButton slot={null} aria-label={label} aria-expanded={expanded} onPress={onPress} className={cn(captionBase, touchHeight)}>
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

/**
 * Built here rather than by React Aria: its Intl *range* format ("October – November 2026") differs between Node and
 * browsers, which breaks hydration. Each end is a plain, locale-ordered month + year.
 */
function rangeTitle(dateText: DateText, start: CalendarDate, end: CalendarDate): string {
  return isSameMonth(start, end) ? dateText.monthYear(start) : `${dateText.monthYear(start)} – ${dateText.monthYear(end)}`;
}

function CalendarHeader({ view, setView }: { view: View; setView: (view: View) => void }) {
  const t = useKitMessages();
  const { state } = useCalendarState();
  const translate = useKitTranslation();
  const dateText = useDateText();
  const iconButtonClassName = cn(iconButtonBase, touchSquare);
  const { start, end } = state.visibleRange;
  const title = rangeTitle(dateText, start, end);
  const titleParts = dateText.monthYearParts(start);
  // React Aria names these buttons itself, in its own languages.
  const previousLabel = translate("Previous");
  const nextLabel = translate("Next");

  // Day view: React Aria's own slots page by the visible duration. Month view
  // pages by a year, year view by a page of years.
  const step = view === "month" ? { years: 1 } : { years: YEARS_PER_PAGE };
  const move = (sign: 1 | -1) =>
    state.setFocusedDate(
      sign === 1 ? state.focusedDate.add(step) : state.focusedDate.subtract(step),
    );

  return (
    <header className="flex items-center justify-between gap-1">
      {/* The accessible month/year heading the grid is labelled by. */}
      <Heading className="m-0 sr-only">{title}</Heading>
      <div className="flex min-w-0 items-center gap-1">
        {view === "month" ? (
          <AriaButton slot={null} aria-label={t("Back to days")} onPress={() => setView("day")} className={iconButtonClassName}>
            <ChevronLeft aria-hidden className="size-(--size-step-4) rtl:rotate-180" strokeWidth={1.5} />
          </AriaButton>
        ) : null}
        {view === "day" ? (
          <Caption label={t("Choose month, {month}", { month: dateText.monthYear(start) })} expanded={false} onPress={() => setView("month")}>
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
            label={view === "month" ? t("Choose year, {year}", { year: start.year }) : t("Back to days, {year}", { year: start.year })}
            expanded={view === "year"}
            onPress={() => setView(view === "month" ? "year" : "day")}
          >
            <span className="tabular-nums">{start.year}</span>
          </Caption>
        )}
      </div>
      <div className="flex items-center gap-1">
        {view === "day" ? (
          <>
            <AriaButton slot="previous" {...(previousLabel === undefined ? {} : { "aria-label": previousLabel })} className={iconButtonClassName}>
              <ChevronLeft aria-hidden className="size-(--size-step-4) rtl:rotate-180" strokeWidth={1.5} />
            </AriaButton>
            <AriaButton slot="next" {...(nextLabel === undefined ? {} : { "aria-label": nextLabel })} className={iconButtonClassName}>
              <ChevronRight aria-hidden className="size-(--size-step-4) rtl:rotate-180" strokeWidth={1.5} />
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
              <ChevronLeft aria-hidden className="size-(--size-step-4) rtl:rotate-180" strokeWidth={1.5} />
            </AriaButton>
            <AriaButton
              slot={null}
              aria-label={view === "month" ? t("Next year") : t("Later years")}
              onPress={() => move(1)}
              className={iconButtonClassName}
            >
              <ChevronRight aria-hidden className="size-(--size-step-4) rtl:rotate-180" strokeWidth={1.5} />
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
    "focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
    touchHeight,
    isSelected
      ? "bg-primary font-medium text-primary-foreground hover:bg-primary-hover forced-chosen"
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
  const dateText = useDateText();
  const label = useKitTranslation()("Month");
  const now = today(state.timeZone);
  return (
    <CalendarMonthPicker format="short">
      {({ items, value, onChange, "aria-label": ownLabel }) => (
        <div role="group" aria-label={label ?? ownLabel} data-slot="calendar-months" className="grid w-full max-w-(--size-step-72) grid-cols-3 content-center gap-1">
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
              {/* copy-exception: en-GB abbreviates September as "Sept"; keep every month at three letters. */}
              <span className="capitalize">{dateText.customMonth(item.date.month, "short", item.date.calendar.identifier) ?? (item.formatted === "Sept" ? "Sep" : item.formatted)}</span>
            </AriaButton>
          ))}
        </div>
      )}
    </CalendarMonthPicker>
  );
}

function YearPicker({ onDone }: { onDone: () => void }) {
  const { state } = useCalendarState();
  const label = useKitTranslation()("Year");
  const now = today(state.timeZone);
  return (
    <CalendarYearPicker visibleYears={YEARS_PER_PAGE}>
      {({ items, value, onChange, "aria-label": ownLabel }) => (
        <div role="group" aria-label={label ?? ownLabel} data-slot="calendar-years" className="grid w-full max-w-(--size-step-72) grid-cols-4 content-center gap-1">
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
  isLarge: boolean;
  locale: string;
}

/** The square cell: carries the range band so it runs unbroken across a week. */
function cellClassName(state: CalendarCellRenderProps, date: CalendarDate, { range, multiMonth, isLarge, locale }: CellContext) {
  const { isSelected, isSelectionStart, isSelectionEnd, isOutsideMonth, isDisabled, isUnavailable } = state;
  const inBand = range && isSelected && !isOutsideMonth && !(isSelectionStart && isSelectionEnd);
  const weekday = getDayOfWeek(date, locale);
  const rowStart = weekday === 0 || date.day === 1;
  const rowEnd = weekday === 6 || date.day === date.calendar.getDaysInMonth(date);
  return cn(
    "group/cell relative flex h-(--size-step-9) w-full min-w-(--size-step-9) cursor-pointer items-center justify-center outline-none",
    touchCell[dayTouchSize({ isLarge, multiMonth })],
    inBand && !isSelectionStart && !isSelectionEnd && "bg-primary-subtle",
    // Range ends: the band starts/stops at the middle of the cell, behind the cobalt cap.
    inBand && isSelectionStart && "bg-linear-to-r rtl:bg-linear-to-l from-transparent from-50% to-primary-subtle to-50%",
    inBand && isSelectionEnd && "bg-linear-to-l rtl:bg-linear-to-r from-transparent from-50% to-primary-subtle to-50%",
    inBand && "forced-track",
    inBand && rowStart && "rounded-s-pill",
    inBand && rowEnd && "rounded-e-pill",
    isOutsideMonth && (multiMonth ? "invisible" : "pointer-events-none"),
    (isDisabled || isUnavailable) && "cursor-not-allowed",
  );
}

/** The number inside the cell: hover, today and the selected cap. */
function dayClassName(state: CalendarCellRenderProps, date: CalendarDate, { range, multiMonth, isLarge, locale }: CellContext) {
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
    touchDay[dayTouchSize({ isLarge, multiMonth })],
    "transition-[background-color,color,box-shadow] duration-(--duration-fast) ease-standard",
    !isCap && (isWeekend(date, locale) ? "text-foreground-secondary" : "text-foreground"),
    !isCap && !muted && isHovered && (isSelected ? "bg-background-selected" : "bg-background-hover"),
    !isCap && !muted && isPressed && "bg-background-active",
    isCap && "bg-primary font-semibold text-primary-foreground forced-chosen",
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
    isFocusVisible && "z-raised ring-2 ring-ring",
  );
}

/**
 * The spoken name of a day in the app's own words, or nothing to do while the browser's words are used. React Aria
 * puts its label over any prop, so the caller sets this one on the element.
 */
function useCellLabel(dateText: DateText) {
  const t = useKitMessages();
  const translate = useKitTranslation();
  const { state } = useCalendarState();
  if (!dateText.isTranslated) return null;
  return (date: CalendarDate, { isToday, isSelected }: CalendarCellRenderProps, own = "") => {
    const day = dateText.day(date);
    const label = isToday ? (isSelected ? translate("Today, {date} selected", { date: day }) : translate("Today, {date}", { date: day }))
      : isSelected ? translate("{date} selected", { date: day }) : day;
    // The words around the date are not translated: keep React Aria's.
    if (label === undefined) return own.replace(dateText.nativeDay(date), () => day);
    if (state.minValue && date.compare(state.minValue) === 0) return `${label}, ${t("First available date")}`;
    if (state.maxValue && date.compare(state.maxValue) === 0) return `${label}, ${t("Last available date")}`;
    return label;
  };
}

function MonthGrid({ offset, ctx, label }: { offset: number; ctx: CellContext; label: boolean }) {
  const { state } = useCalendarState();
  const dateText = useDateText();
  const cellLabel = useCellLabel(dateText);
  const month = state.visibleRange.start.add({ months: offset });
  const monthLabel = dateText.monthYear(month);
  return (
    <div className="flex flex-col gap-1 max-sm:flex-1">
      {label ? (
        <div aria-hidden className="text-center text-xs font-medium capitalize text-foreground-secondary">
          {monthLabel}
        </div>
      ) : null}
      <CalendarGrid
        offset={{ months: offset }}
        weekdayStyle="short"
        // On a phone the calendar is as wide as its place, and the days spread over it.
        className="border-collapse max-sm:w-full [&_td]:p-0 [&_td]:py-0.5"
        // React Aria's own label wins over a prop, so its month is replaced on the element.
        {...(dateText.isTranslated ? { render: (props) => <table {...props} aria-label={props["aria-label"]?.replace(dateText.nativeMonthYear(month), () => monthLabel)} /> } : {})}
      >
        <CalendarGridHeader>
          {(day) => (
            <CalendarHeaderCell className="size-(--size-step-9) pb-2 text-2xs font-medium text-foreground-tertiary">
              {dateText.customWeekday(day)}
            </CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => (
            <CalendarCell
              date={date}
              data-slot="calendar-cell"
              className={(state) => cellClassName(state, date, ctx)}
              {...(cellLabel ? { render: (props, cell) => <div {...props} aria-label={cellLabel(date, cell, props["aria-label"])} /> } : {})}
            >
              {(state) => <span className={dayClassName(state, date, ctx)}>{state.formattedDate}</span>}
            </CalendarCell>
          )}
        </CalendarGridBody>
      </CalendarGrid>
    </div>
  );
}

// ── Footer and presets ──────────────────────────────────────────────────────

const footerButtonBase = cn(
  "inline-flex h-control-compact cursor-pointer items-center rounded-button px-2.5 text-xs font-medium text-foreground-secondary outline-none",
  "transition-colors duration-(--duration-fast) ease-standard",
  "hover:bg-background-hover hover:text-foreground pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

function CalendarFooter({ hidden }: { hidden: boolean }) {
  const t = useKitMessages();
  const { state, range } = useCalendarState();
  const dateText = useDateText();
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
      summary = dateText.summary(value as CalendarDate);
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
        className={cn(footerButtonBase, touchHeight)}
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
              "transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-2 focus-visible:ring-ring",
              "disabled:cursor-not-allowed disabled:opacity-50",
              touchHeight,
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

/**
 * React Aria adds a hidden heading and a hidden "Next" button around the calendar for screen readers, and names the
 * calendar itself, without a way to translate them. In a language it does not know, the app's words replace its text.
 */
function useOwnHiddenText(bodyRef: RefObject<HTMLDivElement | null>, name: string | undefined) {
  const translate = useKitTranslation();
  const dateText = useDateText();
  const { state } = useCalendarState();
  const next = translate("Next");
  const { start, end } = state.visibleRange;
  const title = [name, rangeTitle(dateText, start, end)].filter(Boolean).join(", ");
  useIsomorphicLayoutEffect(() => {
    const root = bodyRef.current?.parentElement;
    const button = root?.lastElementChild?.querySelector(":scope > button[tabindex='-1']");
    if (next !== undefined) button?.setAttribute("aria-label", next);
    const heading = root?.firstElementChild?.querySelector(":scope > h2");
    if (!dateText.isTranslated || !root || !heading?.firstChild) return;
    heading.firstChild.nodeValue = title;
    if (root.hasAttribute("aria-label")) root.setAttribute("aria-label", title);
  });
}

function CalendarBody({
  name,
  range,
  timeZone,
  size,
  visibleMonths,
  showFooter,
  presets,
  errorMessage,
}: {
  name: string | undefined;
  range: boolean;
  timeZone: string | undefined;
  size: CalendarSize;
  visibleMonths: number;
  showFooter: boolean;
  presets?: RangePreset[];
  errorMessage?: string;
}) {
  const [view, setView] = useState<View>("day");
  const { state } = useCalendarState();
  // React Aria has no prop for this and finds its own data by this very object, which is new on every render: a copy
  // would not do. Every day, picker and label under here asks it which day is today.
  if (timeZone) (state as { timeZone: string }).timeZone = timeZone;
  const { locale, direction } = useLocale();
  const controls = useAnimationControls();
  const reducedMotion = useReducedMotion();
  const visibleStart = state.visibleRange.start;
  const previousStart = useRef(visibleStart);
  const ctx: CellContext = { range, multiMonth: visibleMonths > 1, isLarge: size === "lg", locale };
  const bodyRef = useRef<HTMLDivElement>(null);
  useOwnHiddenText(bodyRef, name);

  useEffect(() => {
    if (view !== "day") return;
    const travel = visibleStart.compare(previousStart.current);
    previousStart.current = visibleStart;
    // With a key held down, a fade per month would never let the dates come to rest.
    if (reducedMotion || isKeyboardModality()) {
      controls.stop();
      controls.set({ x: 0, opacity: 1 });
      return;
    }
    if (travel === 0) return;
    const forward = (travel > 0) !== (direction === "rtl");
    // Animate the live grid in place: remounting it would break roving focus.
    void controls.start(
      { x: [forward ? "4%" : "-4%", 0], opacity: [0.6, 1] },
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
      <div ref={bodyRef} className="flex flex-col gap-3 sm:flex-row" onKeyDown={onKeyDown}>
        {presets?.length ? <Presets presets={presets} /> : null}
        <div className="flex min-w-0 flex-col gap-3">
          <CalendarHeader view={view} setView={setView} />
          <div className="min-w-(--size-step-64)">
            <m.div animate={controls} initial={false} className={cn("gap-4", view === "day" ? "flex flex-wrap" : "hidden")}>
              {Array.from({ length: visibleMonths }, (_, offset) => (
                <MonthGrid key={offset} offset={offset} ctx={ctx} label={visibleMonths > 1} />
              ))}
            </m.div>
            {view === "month" ? (
              <div className="flex justify-center">
                <MonthPicker onDone={() => setView("day")} />
              </div>
            ) : null}
            {view === "year" ? (
              <div className="flex justify-center">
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

/** Without a value the calendar opens on today, which is another day in another zone. */
const openOn = (timeZone: string | undefined, props: { value?: unknown; defaultValue?: unknown; focusedValue?: unknown; defaultFocusedValue?: unknown }) =>
  timeZone && !props.value && !props.defaultValue && !props.focusedValue && !props.defaultFocusedValue ? { defaultFocusedValue: today(timeZone) } : {};

// ── Public components ───────────────────────────────────────────────────────

export type CalendarSize = "md" | "lg";

interface CalendarExtras {
  /** IANA zone that decides which day is today, for example the one of the shop being booked. @default the zone of the value, else of the browser */
  timeZone?: string;
  /** On touch screens every button is 44px, and so are the days of one month where the screen has the room. With several months, `md` (default) keeps 36px days and `lg` makes them 44px too. */
  size?: CalendarSize;
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Shown under the grid while the value is invalid. */
  errorMessage?: string;
  /** Months shown side by side (1–3), or below each other where the place is too narrow, such as on a phone. Default 1. */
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
 * For a language the browser has no names for (it then shows "M12" or English),
 * translate the month and weekday lists in the Kit's messages.
 *
 * Use inline when the date is the main input (scheduling). In forms use
 * DatePicker, which opens this in a popover. Values are
 * `@internationalized/date` objects; the Kit re-exports `parseDate`, `today`,
 * `getLocalTimeZone` and friends (`parseDate("2026-10-10")`, `today(tz)`).
 *
 * With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
 * current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.
 */
export function Calendar<T extends DateValue, P extends CalendarProps<T> = CalendarProps<T>>(props: Pick<CalendarProps<T>, "value" | "defaultValue" | "onChange"> & Complete<P, CalendarProps<DateValue>, NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement;
export function Calendar<T extends DateValue>({
  ref,
  className,
  size = "md",
  errorMessage,
  visibleMonths = 1,
  showFooter = true,
  timeZone,
  ...props
}: CalendarProps<T>) {
  return (
    <AriaCalendar<T>
      {...openOn(timeZone, props)}
      {...props}
      ref={ref}
      visibleDuration={{ months: visibleMonths }}
      data-slot="calendar"
      className={cn("inline-block max-sm:block", className)}
    >
      <CalendarBody name={props["aria-label"]} range={false} timeZone={timeZone} size={size} visibleMonths={visibleMonths} showFooter={showFooter} errorMessage={errorMessage} />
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
 *
 * With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
 * current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.
 */
export function RangeCalendar<T extends DateValue, P extends RangeCalendarProps<T> = RangeCalendarProps<T>>(props: Pick<RangeCalendarProps<T>, "value" | "defaultValue" | "onChange"> & Complete<P, RangeCalendarProps<DateValue>, NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement;
export function RangeCalendar<T extends DateValue>({
  ref,
  className,
  size = "md",
  errorMessage,
  visibleMonths = 1,
  showFooter = true,
  timeZone,
  presets,
  ...props
}: RangeCalendarProps<T>) {
  const t = useKitMessages();
  const presetList = presets === true ? defaultRangePresets.map((preset) => ({ ...preset, label: t(preset.label as KitMessageKey) })) : presets || undefined;
  return (
    <AriaRangeCalendar<T>
      {...openOn(timeZone, props)}
      {...props}
      ref={ref}
      visibleDuration={{ months: visibleMonths }}
      data-slot="range-calendar"
      className={cn("w-fit max-w-full max-sm:w-full", className)}
    >
      <CalendarBody
        name={props["aria-label"]}
        range
        timeZone={timeZone}
        size={size}
        visibleMonths={visibleMonths}
        showFooter={showFooter}
        presets={presetList}
        errorMessage={errorMessage}
      />
    </AriaRangeCalendar>
  );
}

"use client";

import { startOfWeek, isWeekend, CalendarDate, Time } from "@internationalized/date";
import { Copy, Minus, Plus } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type Ref, type ReactElement } from "react";
import { useLocale, type CalendarProps, type DateValue } from "react-aria-components";
import type { Complete, NeedsHandler, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { useDateText } from "../../lib/date-names";
import { clock } from "../../lib/format-date";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { fieldStyles } from "../field/field";
import { Icon } from "../icon/icon";
import { Menu, MenuItem, MenuSection, MenuTrigger } from "../menu/menu";
import { Switch } from "../switch/switch";
import { TimeField } from "../time-field/time-field";
import { DAY_END, hoursOf, minutesOf, nextRange, timeText, weeklyHoursProblems, withHours, type Range, type Weekday, type WeeklyHours } from "./weekly-hours";

export interface WeeklyHoursEditorProps {
  ref?: Ref<HTMLDivElement>;
  /** The open hours of a week (controlled). A day without hours is closed. */
  value?: readonly WeeklyHours[];
  /** The hours at the start (uncontrolled). */
  defaultValue?: readonly WeeklyHours[];
  /** Called with all hours of the week after every change. They can overlap while somebody is typing: ask `weeklyHoursProblems` before saving. */
  onChange?: (value: WeeklyHours[]) => void;
  /** Visible name of the editor. */
  label?: ReactNode;
  /** One short sentence of help, for example the time zone the hours are in. */
  description?: ReactNode;
  /** What is wrong, for example when saving failed. */
  errorMessage?: ReactNode;
  /** Hours for a day that is switched on for the first time. @default { start: "09:00", end: "17:00" } */
  defaultHours?: Pick<WeeklyHours, "start" | "end">;
  /** Shown beside a day without hours. @default "Closed" */
  closedLabel?: string;
  /** 12 or 24 hours. @default what the locale uses */
  hourCycle?: 12 | 24;
  /** The first day of the list, as in Calendar. @default what the locale uses */
  firstDayOfWeek?: CalendarProps<DateValue>["firstDayOfWeek"];
  /** Shows the hours as text. */
  isReadOnly?: boolean;
  /** Nothing can be changed, while saving for example. */
  isDisabled?: boolean;
  /** Accessible name when there is no `label`. */
  "aria-label"?: string;
  /** Id of the element that names the editor. */
  "aria-labelledby"?: string;
  className?: string;
}

/** 1 January 2024 was a Monday. */
const dateOf = (weekday: Weekday) => new CalendarDate(2024, 1, weekday);
const weekdayOf = (date: CalendarDate) => (((date.toDate("UTC").getUTCDay() + 6) % 7) + 1) as Weekday;
/** Null, an empty field, for what is no time. */
const timeOf = (text: string, isEnd = false) => { const minutes = minutesOf(text, isEnd) % DAY_END; return Number.isNaN(minutes) ? null : new Time(Math.floor(minutes / 60), minutes % 60); };

/** The days in the order of the reader's calendar, with their names. */
function useWeek(firstDayOfWeek: WeeklyHoursEditorProps["firstDayOfWeek"]) {
  const { locale } = useLocale();
  const names = useDateText();
  return useMemo(() => {
    const first = weekdayOf(startOfWeek(dateOf(7), locale, firstDayOfWeek));
    return Array.from({ length: 7 }, (_, index) => {
      const weekday = (((first - 1 + index) % 7) + 1) as Weekday;
      return { weekday, name: names.weekday(dateOf(weekday), "long"), isWorkday: !isWeekend(dateOf(weekday), locale) };
    });
  }, [firstDayOfWeek, locale, names]);
}

/** The reader's clock: hours as text, and whether an hour has two digits, so the fields read like the text. */
function useClock(hourCycle: 12 | 24 | undefined) {
  const { locale } = useLocale();
  const words = clock(locale, { timeZone: "UTC", hourCycle });
  const at = (minutes: number) => new Date(Date.UTC(2024, 0, 1, 0, minutes % DAY_END));
  const write = (minutes: number) => (Number.isNaN(minutes) ? "—" : words.format(at(minutes)));
  return {
    rangeText: ({ start, end }: Range) => `${write(minutesOf(start))} – ${write(minutesOf(end, true))}`,
    hasTwoDigits: words.formatToParts(at(540)).some(({ type, value }) => type === "hour" && value.length === 2),
  };
}

type Day = ReturnType<typeof useWeek>[number];
/** What gets the focus after its button is gone or a field is new. */
type FocusTarget = "last-start" | "add";

function DayRow({ day, week, hours, editor, isDisabled, onRanges, onCopy }: {
  day: Day;
  week: Day[];
  hours: readonly WeeklyHours[];
  editor: Pick<WeeklyHoursEditorProps, "hourCycle" | "closedLabel" | "isReadOnly"> & { defaultHours: Range };
  isDisabled: boolean;
  onRanges: (ranges: Range[]) => void;
  onCopy: (weekdays: Weekday[], names: string) => void;
}) {
  const t = useKitMessages();
  const { rangeText, hasTwoDigits } = useClock(editor.hourCycle);
  const rowRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef<{ target: FocusTarget; count: number } | undefined>(undefined);
  /** What a day had before it was switched off, so switching it on again brings it back. */
  const before = useRef<Range[] | undefined>(undefined);
  const { weekday, name } = day;
  const ranges = hoursOf(hours, weekday);
  const isOpen = ranges.length > 0;

  const problems = weeklyHoursProblems(ranges);
  // On the way to "17:00" the field says "01:00": only complain once somebody is done with the day, or if it was wrong already.
  const [knownWhileEditing, setKnown] = useState<string[]>();
  const problemOf = (index: number) => {
    const problem = problems.find((entry) => entry.index === index)?.problem;
    if (!problem || (knownWhileEditing && !knownWhileEditing.includes(`${index}`))) return undefined;
    if (problem === "format") return t("Enter a start and an end.");
    return problem === "order" ? t("The end must be after the start.") : t("These hours overlap.");
  };

  useEffect(() => {
    const asked = focusNext.current;
    focusNext.current = undefined;
    // The app may have said no to that change; then this is another one.
    if (asked?.count !== ranges.length) return;
    const row = rowRef.current;
    const starts = row?.querySelectorAll('[data-part="start"]');
    const next = asked.target === "add" ? row?.querySelector<HTMLElement>('[data-part="add"]') : starts?.[starts.length - 1]?.querySelector<HTMLElement>('[data-type="hour"]');
    next?.focus();
  }, [ranges.length]);

  const change = (index: number, next: Partial<Range>) => onRanges(ranges.map((range, each) => (each === index ? { ...range, ...next } : range)));
  const added = nextRange(ranges);
  const others = week.filter((each) => each.weekday !== weekday);
  const workdays = others.filter((each) => each.isWorkday);
  const copy = (days: Day[], names: string) => onCopy(days.map((each) => each.weekday), names);
  const closed = <span className="text-foreground-tertiary">{editor.closedLabel ?? t("Closed")}</span>;

  if (editor.isReadOnly) {
    return (
      <div data-slot="weekly-hours-day" className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-2 text-body @md:grid-cols-[var(--size-step-36)_minmax(0,1fr)]">
        <span className="font-medium capitalize">{name}</span>
        <span className="flex flex-col gap-1 tabular-nums">{isOpen ? ranges.map((range, index) => <span key={index}>{rangeText(range)}</span>) : closed}</span>
      </div>
    );
  }

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label={name}
      data-slot="weekly-hours-day"
      className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 py-2 @md:grid-cols-[var(--size-step-36)_minmax(0,1fr)_auto]"
      onFocus={() => { if (!knownWhileEditing) setKnown(problems.map(({ index }) => `${index}`)); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKnown(undefined); }}
    >
      <Switch
        className="px-0"
        isSelected={isOpen}
        isDisabled={isDisabled}
        onChange={(isOn) => {
          if (!isOn) before.current = ranges;
          onRanges(isOn ? before.current ?? [editor.defaultHours] : []);
        }}
      >
        <span className="font-medium capitalize">{name}</span>
      </Switch>
      <div className={cn("flex min-w-0 flex-col gap-2 @md:col-start-2 @md:row-start-1", isOpen ? "col-span-full row-start-2 @md:col-span-1" : "min-h-control-height-md justify-center text-body")}>
        {isOpen ? ranges.map((range, index) => {
          const problem = problemOf(index);
          const number = index + 1;
          const isOnly = ranges.length === 1;
          const field = { hourCycle: editor.hourCycle, shouldForceLeadingZeros: hasTwoDigits, isDisabled, isInvalid: Boolean(problem), className: "min-w-0 flex-1 @md:max-w-(--size-step-28)" };
          return (
            <div key={index} className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <TimeField
                  {...field}
                  data-part="start"
                  aria-label={isOnly ? t("{day}, start", { day: name }) : t("{day}, start {number}", { day: name, number })}
                  value={timeOf(range.start)}
                  onChange={(time) => { if (time) change(index, { start: timeText(time.hour * 60 + time.minute) }); }}
                />
                <span aria-hidden className="text-foreground-tertiary">–</span>
                <TimeField
                  {...field}
                  data-part="end"
                  aria-label={isOnly ? t("{day}, end", { day: name }) : t("{day}, end {number}", { day: name, number })}
                  value={timeOf(range.end, true)}
                  // Midnight at the end is the end of this day, never the start of it.
                  onChange={(time) => { if (time) change(index, { end: timeText(time.hour * 60 + time.minute || DAY_END) }); }}
                />
                {isOnly ? null : (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={isDisabled}
                    aria-label={t("Remove {hours} on {day}", { hours: rangeText(range), day: name })}
                    onPress={() => { focusNext.current = { target: "add", count: ranges.length - 1 }; onRanges(ranges.filter((_, each) => each !== index)); }}
                  >
                    <Icon as={Minus} size="sm" />
                  </Button>
                )}
              </div>
              {problem ? <span role="alert" className={fieldStyles.error}>{problem}</span> : null}
            </div>
          );
        }) : closed}
      </div>
      {isOpen ? (
        <div className="col-start-2 row-start-1 flex min-h-control-height-md items-center gap-1 @md:col-start-3">
          <Button
            variant="ghost"
            size="icon-sm"
            data-part="add"
            aria-label={t("Add hours on {day}", { day: name })}
            disabled={isDisabled || !added}
            disabledReason={!isDisabled && !added ? t("This day is full") : undefined}
            onPress={() => { if (added) { focusNext.current = { target: "last-start", count: ranges.length + 1 }; onRanges([...ranges, added]); } }}
          >
            <Icon as={Plus} size="sm" />
          </Button>
          <MenuTrigger>
            <Button variant="ghost" size="icon-sm" disabled={isDisabled} aria-label={t("Copy the hours of {day}", { day: name })}>
              <Icon as={Copy} size="sm" />
            </Button>
            <Menu aria-label={t("Copy the hours of {day}", { day: name })} placement="bottom end">
              <MenuSection title={t("Copy to")}>
                <MenuItem onAction={() => copy(others, t("Every day"))}>{t("Every day")}</MenuItem>
                <MenuItem onAction={() => copy(workdays, t("Working days"))}>{t("Working days")}</MenuItem>
              </MenuSection>
              <MenuSection aria-label={t("One day")}>
                {others.map((each) => <MenuItem key={each.weekday} onAction={() => copy([each], each.name)}><span className="capitalize">{each.name}</span></MenuItem>)}
              </MenuSection>
            </Menu>
          </MenuTrigger>
        </div>
      ) : null}
    </div>
  );
}

/**
 * The hours of a normal week, for opening hours or when somebody can be booked: switch a day on or off, add hours for a
 * day with a break, and copy a day to others. It fills the width of its parent and stacks on a phone.
 *
 * It only knows a normal week. Holidays and single days belong in a list of their own. For one time use TimeField.
 *
 * With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`, as with TimeField.
 */
export function WeeklyHoursEditor<P extends WeeklyHoursEditorProps>(props: Complete<P, WeeklyHoursEditorProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement | null;
export function WeeklyHoursEditor({
  ref,
  value,
  defaultValue = [],
  onChange,
  label,
  description,
  errorMessage,
  defaultHours = { start: "09:00", end: "17:00" },
  closedLabel,
  hourCycle,
  firstDayOfWeek,
  isReadOnly,
  isDisabled = false,
  className,
  "aria-labelledby": labelledBy,
  ...labels
}: WeeklyHoursEditorProps) {
  const t = useKitMessages();
  const id = useId();
  const week = useWeek(firstDayOfWeek);
  const [own, setOwn] = useState(defaultValue);
  const [copied, setCopied] = useState("");
  const hours = value ?? own;
  const save = (next: WeeklyHours[]) => { setOwn(next); onChange?.(next); };
  const helpIds = [description && `${id}-help`, errorMessage && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div
      {...labels}
      ref={ref}
      role="group"
      aria-labelledby={labelledBy ?? (label ? `${id}-label` : undefined)}
      aria-describedby={helpIds || undefined}
      data-slot="weekly-hours-editor"
      className={cn(fieldStyles.root, "@container", className)}
    >
      {label ? <span id={`${id}-label`} className={fieldStyles.label}>{label}</span> : null}
      <div className="flex flex-col divide-y divide-border-subtle">
        {week.map((day) => (
          <DayRow
            key={day.weekday}
            day={day}
            week={week}
            hours={hours}
            editor={{ hourCycle, closedLabel, isReadOnly, defaultHours }}
            isDisabled={isDisabled}
            onRanges={(ranges) => save(withHours(hours, [day.weekday], ranges))}
            onCopy={(weekdays, names) => {
              save(withHours(hours, weekdays, hoursOf(hours, day.weekday)));
              // The same words twice would not be read again.
              const words = t("Hours of {day} copied: {days}", { day: day.name, days: names });
              setCopied((last) => (last === words ? `${words}\u00a0` : words));
            }}
          />
        ))}
      </div>
      <span role="status" className="sr-only">{copied}</span>
      {description ? <span id={`${id}-help`} className={fieldStyles.description}>{description}</span> : null}
      {errorMessage ? <span id={`${id}-error`} role="alert" className={fieldStyles.error}>{errorMessage}</span> : null}
    </div>
  );
}

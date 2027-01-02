"use client";

import { useId, useState, type ReactNode, type Ref, type ReactElement } from "react";
import { RadioButton, RadioField, RadioGroup as AriaRadioGroup, useLocale, type RadioRenderProps } from "react-aria-components";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { cachedDateTimeFormat } from "../../lib/intl-formatters";
import { clock, toDate } from "../../lib/format-date";
import type { KitMessageKey } from "../../lib/messages";
import { useReaderZone } from "../../lib/use-reader-zone";
import { useKitMessages } from "../../providers/kit-messages";
import { FieldDescription, FieldError, FieldLabel, fieldStyles, type FieldChromeProps } from "../field/field";
import { Skeleton } from "../skeleton/skeleton";

export interface TimeSlot {
  /** The moment it starts: a `Date`, milliseconds, or ISO text that ends in `Z` or an offset ("2026-01-12T09:00:00+01:00"). */
  start: Date | string | number;
  /** What `value` and `onChange` use. Needed when two slots start at the same moment. @default `start` when it is text, else its ISO text in UTC */
  id?: string;
  /** One short line under the time: "2 places left". */
  description?: ReactNode;
  /** Shows the time but nobody can choose it. */
  isDisabled?: boolean;
}

export interface TimeSlotPickerProps extends Omit<FieldChromeProps, "errorMessage"> {
  ref?: Ref<HTMLDivElement>;
  /** The free times of one day, in order. Leave out the ones that are taken, or set `isDisabled` to keep them in sight. */
  slots: readonly TimeSlot[];
  /** The `id` of the chosen slot, or null for none (controlled). A slot that is no longer in `slots` shows as none: set it to null when the day changes. */
  value?: string | null;
  /** The slot chosen at the start (uncontrolled). */
  defaultValue?: string | null;
  /** Called with the `id` of the chosen slot, and the slot itself. */
  onChange?: (value: string, slot: TimeSlot) => void;
  /** IANA zone the times are written in. Say in `description` which one it is when it can differ from the reader's. @default the zone of the browser */
  timeZone?: string;
  /** 12 or 24 hours. @default what the locale uses */
  hourCycle?: 12 | 24;
  /** Puts Morning, Afternoon and Evening above the times. @default from 9 times on */
  isGrouped?: boolean;
  /** Shows gray boxes while the times are on their way. */
  isLoading?: boolean;
  /** Shown when there are no times, for example an EmptyState with a button to the next free day. @default "No times available" */
  emptyState?: ReactNode;
  /** Makes every slot unavailable, while saving for example. */
  isDisabled?: boolean;
  /** Marks the field as required. */
  isRequired?: boolean;
  /** Shows `errorMessage`. */
  isInvalid?: boolean;
  /** What is wrong, while `isInvalid`. */
  errorMessage?: string;
  /** Name of the field in a form. */
  name?: string;
  /** Accessible name when there is no `label`. */
  "aria-label"?: string;
  /** Id of the element that names the picker, for example the heading with the day. */
  "aria-labelledby"?: string;
  className?: string;
}

const GROUP_FROM = 9;
/** Filled like the chosen day of a Calendar, as the two stand beside each other. */
const slotClassName = (state: RadioRenderProps) =>
  cn(
    "flex min-h-control-height-md min-w-0 cursor-pointer flex-col items-center justify-center rounded-control border px-2 py-1 text-center text-body font-medium tabular-nums outline-none",
    "pointer-coarse:min-h-(--size-step-11)",
    "transition-[background-color,border-color,color] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
    state.isSelected
      ? cn("border-primary bg-primary text-primary-foreground", !state.isDisabled && (state.isHovered || state.isPressed) && "border-primary-hover bg-primary-hover")
      : cn(
          "border-input bg-background-control text-foreground",
          !state.isDisabled && (state.isPressed ? "border-input-active bg-background-active" : state.isHovered && "border-input-hover bg-background-hover"),
          state.isInvalid && "border-destructive",
        ),
    state.isFocusVisible && "ring-2 ring-ring ring-offset-2 ring-offset-background",
    state.isDisabled && "cursor-not-allowed opacity-50",
    state.isDisabled && !state.isSelected && "line-through",
  );

type Part = Extract<KitMessageKey, "Morning" | "Afternoon" | "Evening">;
interface ShownSlot { id: string; time: string; part: Part; slot: TimeSlot }

/** The words of each slot. An hour that comes twice, when the clocks go back, also says its zone. */
function showSlots(slots: readonly TimeSlot[], locale: string, timeZone: string | undefined, hourCycle: 12 | 24 | undefined): ShownSlot[] {
  const words = clock(locale, { timeZone, hourCycle });
  const zoneOf = (date: Date) => cachedDateTimeFormat(locale, { timeZone, hour: "numeric", timeZoneName: "short" }).formatToParts(date).find(({ type }) => type === "timeZoneName")?.value ?? "";
  const hourOf = cachedDateTimeFormat("en-US", { timeZone, hour: "2-digit", hourCycle: "h23" });
  const shown = slots.flatMap((slot) => {
    const date = toDate(slot.start);
    if (!date) return [];
    const hour = Number(hourOf.format(date));
    const part: Part = hour < 12 ? "Morning" : hour < 18 ? "Afternoon" : "Evening";
    return [{ id: slot.id ?? (typeof slot.start === "string" ? slot.start : date.toISOString()), time: words.format(date), part, slot, date }];
  });
  const times = shown.map(({ time }) => time);
  return shown.map(({ date, ...entry }) => (times.indexOf(entry.time) === times.lastIndexOf(entry.time) ? entry : { ...entry, time: `${entry.time} ${zoneOf(date)}` }));
}

/** Times that follow each other in the same part of the day. */
function byPart(slots: ShownSlot[]): { part: Part; slots: ShownSlot[] }[] {
  const groups: { part: Part; slots: ShownSlot[] }[] = [];
  for (const slot of slots) {
    const last = groups.at(-1);
    if (last?.part === slot.part) last.slots.push(slot);
    else groups.push({ part: slot.part, slots: [slot] });
  }
  return groups;
}

/**
 * Choose one free time of a day: a grid of times that fills the width it gets, for bookings and appointments. Put it
 * beside or under a Calendar and give it the free times of the chosen day. Arrow keys move and choose, like any radio
 * group.
 *
 * The app decides which times are free and how long they last; the picker writes them in `timeZone`. For any time of day
 * use TimeField; for a date with a time in a form use DatePicker.
 */
export function TimeSlotPicker<P extends TimeSlotPickerProps>(props: Complete<P, TimeSlotPickerProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function TimeSlotPicker({
  ref,
  slots,
  value,
  defaultValue = null,
  onChange,
  timeZone: zone,
  hourCycle,
  isGrouped,
  isLoading = false,
  emptyState,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  isDisabled,
  isRequired,
  isInvalid,
  name,
  className,
  ...labels
}: TimeSlotPickerProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const timeZone = useReaderZone(zone);
  const groupId = useId();
  const [own, setOwn] = useState(defaultValue);
  const shown = isLoading ? [] : showSlots(slots, locale, timeZone, hourCycle);
  const chosen = value === undefined ? own : value;
  const has = (id: string | null) => shown.some((entry) => entry.id === id);
  // React Aria keeps the Tab stop on the slot that had focus last. When that one is gone, for example on another day,
  // no slot would be reachable, so the group starts again.
  const [tabStop, setTabStop] = useState<{ id: string | null; round: number }>({ id: null, round: 0 });
  if (tabStop.id !== null && shown.length > 0 && !has(tabStop.id)) setTabStop({ id: null, round: tabStop.round + 1 });
  // Coming back to a day does not bring back a choice nobody sees any more.
  if (own !== null && shown.length > 0 && !has(own)) setOwn(null);

  const groups = byPart(shown);
  const isSplit = (isGrouped ?? shown.length >= GROUP_FROM) && groups.length > 0;
  const grid = cn(
    "grid gap-2",
    slots.some((slot) => slot.description) ? "grid-cols-[repeat(auto-fill,minmax(var(--size-step-28),1fr))]" : "grid-cols-[repeat(auto-fill,minmax(var(--size-step-20),1fr))]",
  );
  const times = (entries: ShownSlot[]) =>
    entries.map(({ id, time, slot }) => (
      <RadioField key={id} value={id} isDisabled={slot.isDisabled} className="contents">
        <RadioButton data-slot="time-slot" className={slotClassName}>
          {/* Node and the browser may write a time with another kind of space. */}
          <span suppressHydrationWarning>{time}</span>
          {slot.description ? <span className="text-xs font-normal">{slot.description}</span> : null}
        </RadioButton>
      </RadioField>
    ));

  return (
    <AriaRadioGroup
      key={tabStop.round}
      {...labels}
      ref={ref}
      data-slot="time-slot-picker"
      orientation="horizontal"
      aria-busy={isLoading || undefined}
      value={has(chosen) ? chosen : null}
      onChange={(id) => {
        setOwn(id);
        const entry = shown.find((each) => each.id === id);
        if (entry) onChange?.(id, entry.slot);
      }}
      isDisabled={isDisabled}
      isRequired={isRequired}
      isInvalid={isInvalid}
      name={name}
      className={cn(fieldStyles.root, className)}
    >
      {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      {/* Under a label the first part of the day stands as far away as the next one. */}
      <div className={cn("flex flex-col gap-4", isSplit && label && "pt-2.5")} onFocus={(event) => { if (event.target instanceof HTMLInputElement) setTabStop({ id: event.target.value, round: tabStop.round }); }}>
        {isLoading ? (
          <div className={grid}>
            {Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="h-control-height-md w-full pointer-coarse:h-(--size-step-11)" />)}
          </div>
        ) : shown.length === 0 ? (
          emptyState ?? <span className="text-body text-foreground-tertiary">{t("No times available")}</span>
        ) : isSplit ? (
          groups.map(({ part, slots: entries }, index) => (
            <div key={entries[0]!.id} role="group" aria-labelledby={`${groupId}-${index}`} className="flex flex-col gap-2">
              <span id={`${groupId}-${index}`} className="text-xs font-medium text-foreground-tertiary">{t(part)}</span>
              <div className={grid}>{times(entries)}</div>
            </div>
          ))
        ) : (
          <div className={grid}>{times(shown)}</div>
        )}
      </div>
      {/* Always there, or a screen reader does not notice the words in it. */}
      <span role="status" className="sr-only">{isLoading ? t("Loading times…") : ""}</span>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaRadioGroup>
  );
}

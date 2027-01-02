"use client";

import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { useKitMessages, useKitTranslation } from "../../providers/kit-messages";
import { CalendarDays } from "lucide-react";
import { useContext, useEffect, useRef, useState, type ReactNode, type Ref, type ReactElement } from "react";
import {
  Button as AriaButton,
  DateField,
  DateFieldStateContext,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  Dialog,
  Group,
  useLocale,
  type DatePickerProps as AriaDatePickerProps,
  type DateRangePickerProps as AriaDateRangePickerProps,
  type DateSegmentProps,
  type DateValue,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { useDateText, type DateTextPart } from "../../lib/date-names";
import { controlAffordanceVariants, controlTouchAffordance, controlVariants, type ControlShape } from "../../lib/control-styles";
import { railValueControl } from "../../lib/rail-value";
import { LayerPopover } from "../../lib/layer-popover";
import { popoverMotion, useModalWidth } from "../../lib/overlay";
import { useMediaQuery } from "../../lib/use-media-query";
import { Calendar, RangeCalendar } from "../calendar/calendar";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
import { PropertyRailContext } from "../../lib/property-context";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";
import { displayField, displayLayout, formatDisplayDate, type DisplayFormat } from "./format-display-date";
import { KitDateInput, KitDateSegment } from "./date-segment";

/**
 * The editable segments of a formatted field, laid out like the display text.
 *
 * React Aria orders segments by the locale's numeric pattern ("1 / 4 / 2027" in en-US), which made a field reflow
 * from "4 Jan 2027" to that the moment it took focus. Here the segments keep the display's order (in the DOM, so
 * tab and arrow order match what is on screen), name the month and carry the ordinal day, while typing, stepping
 * and the screen-reader names stay React Aria's. The locale's own literals are dropped; the format's separators
 * sit between the segments. DateInput calls this once per segment, so only the first renders all of them.
 */
function FormattedSegments({ segment, layout, text, className }: {
  segment: DateSegmentProps["segment"];
  /** Fields and separators in display order. */
  layout: readonly DateTextPart[];
  /** How a filled field reads; the typed digits by default. */
  text?: (field: "day" | "month" | "year", value: number) => string;
  className?: string;
}) {
  const state = useContext(DateFieldStateContext);
  const segments = state?.segments ?? [];
  const isDatePart = (type: string) => type === "day" || type === "month" || type === "year";
  const last = segments.reduce((found, entry, index) => isDatePart(entry.type) ? index : found, -1);
  const dateSegments = segments.slice(0, last + 1);
  // A time of day follows the date in React Aria's own layout; the display formats have no time.
  const rest = segments.slice(last + 1).filter((entry, index, list) => entry.type !== "literal" || index < list.length - 1);
  // Non-Gregorian eras keep React Aria's own layout.
  const supported = dateSegments.every((entry) => isDatePart(entry.type) || entry.type === "literal")
    && dateSegments.filter((entry) => isDatePart(entry.type)).length === 3 && rest.every((entry) => entry.type !== "era");
  if (!state || !supported || (text && rest.length > 0)) return <KitDateSegment segment={segment} />;
  if (segments[0] !== segment) return null;
  return (
    <>
      {layout.map((part, index) => {
        if (part.type === "literal") {
          return <span key={index} aria-hidden data-slot="date-separator" className="whitespace-pre text-foreground-tertiary">{part.value}</span>;
        }
        const field = part.type as "day" | "month" | "year";
        const entry = dateSegments.find((candidate) => candidate.type === field)!;
        return <KitDateSegment key={field} segment={entry} className={className}>{entry.isPlaceholder || entry.value == null || !text ? entry.text : text(field, entry.value)}</KitDateSegment>;
      })}
      {rest.map((entry, index) => <KitDateSegment key={`time-${index}`} segment={entry} />)}
    </>
  );
}

function Segments({ slot, className, format }: { slot?: "start" | "end"; className?: string; format?: DisplayFormat }) {
  const { locale } = useLocale();
  const dateText = useDateText();
  const formatted = format && format !== "numeric" ? format : null;
  return (
    // Not flex: the parts are one piece of text, so that right to left "9.1.2026" keeps its order.
    <KitDateInput slot={slot} className={cn("min-w-0 whitespace-nowrap", className)}>
      {(segment) => formatted
        // px-0: the separators carry the spacing, so the text reads as one date ("4 Jan 2027") not as spaced chips.
        // inline-block: React Aria writes each part from left to right; as a box, a date with a month name still follows the page.
        ? <FormattedSegments segment={segment} layout={displayLayout(formatted)} text={(field, value) => displayField(field, value, formatted, locale, dateText)} className="inline-block px-0 py-0" />
        : dateText.numericPattern ? <FormattedSegments segment={segment} layout={dateText.numericPattern} />
        : <KitDateSegment segment={segment} />}
    </KitDateInput>
  );
}

function CalendarButton({ shape, size }: { shape?: ControlShape; size?: FieldSize }) {
  const translate = useKitTranslation();
  const label = translate("Calendar");
  return (
    <AriaButton
      {...(label === undefined ? {} : { "aria-label": label })}
      className={cn(controlAffordanceVariants({ shape }), "pressed:bg-background-active", size === "lg" && controlTouchAffordance)}
    >
      <CalendarDays aria-hidden />
    </AriaButton>
  );
}

// RAC caps the popover at the available viewport height; scroll inside it so the
// Clear / Done footer never paints outside the card in short or crowded viewports.
const popoverClassName = cn(
  "z-popover max-w-(--popover-viewport-max) overflow-y-auto overflow-x-auto overscroll-contain rounded-card border border-border-subtle bg-popover p-3 text-popover-foreground shadow-popover outline-none scrollbar-subtle",
  popoverMotion,
  "duration-(--duration-base)",
);

/** Smallest popover width, in px, that fits two months beside the quick ranges (two 16rem months plus presets). */
const TWO_MONTH_MIN_WIDTH = 760;

function GhostDateControl({ children, name, isOpen, isDisabled, isEmpty, onOpen, className, suffix, size }: {
  children: ReactNode;
  name?: string;
  isOpen: boolean;
  isDisabled: boolean;
  isEmpty: boolean;
  onOpen: () => void;
  className?: string;
  suffix?: ReactNode;
  size?: FieldSize;
}) {
  const inRail = useContext(PropertyRailContext);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const openCalendar = () => { setTooltipOpen(false); onOpen(); };
  return <Group className="flex min-w-0 items-center gap-1">
    <span data-slot="date-control" data-empty={isEmpty || undefined} className="contents"><Tooltip content={children} isOpen={!isOpen && !isDisabled && tooltipOpen} onOpenChange={setTooltipOpen} isDisabled={isOpen || isDisabled}><AriaButton slot={null} aria-label={name} aria-haspopup="dialog" aria-expanded={isOpen} isDisabled={isDisabled}
      onPress={openCalendar}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" && !isDisabled) { event.preventDefault(); openCalendar(); }
      }}
      data-slot="date-trigger"
      data-open={isOpen || undefined}
      className={cn(
        controlVariants({ size, variant: "ghost" }),
        "inline-flex max-w-full cursor-pointer items-center gap-1.5 duration-(--duration-fast) motion-reduce:transition-none pressed:bg-background-active",
        inRail && railValueControl,
        // Open is an explicit state, not a hover overload: keep the selected tint while
        // open (and hovered) so it never competes with the ghost variant's hover fill.
        isOpen && "data-[open]:bg-background-selected hover:bg-background-selected",
        className,
      )}>
      <span data-slot="date-display" className="min-w-0 truncate text-start">{children}</span>
      <CalendarDays aria-hidden className="shrink-0 text-foreground-tertiary" />
    </AriaButton></Tooltip></span>
    {suffix}
  </Group>;
}

function DatePopoverActions({ empty, invalid, onClear, onDone }: { empty: boolean; invalid: boolean; onClear: () => void; onDone: () => void }) {
  const t = useKitMessages();
  return <div className="flex items-center justify-between border-t border-border-subtle pt-2">
    <Button variant="ghost" size="sm" disabled={empty} onPress={onClear}>{t("Clear")}</Button>
    <Button size="sm" disabled={invalid} onPress={onDone}>{t("Done")}</Button>
  </div>;
}

function GhostDateCommit({ isOpen, value, isInvalid, onCommit }: { isOpen: boolean; value: DateValue | null; isInvalid: boolean; onCommit?: (value: DateValue | null) => void }) {
  const wasOpen = useRef(false);
  useEffect(() => {
    const closed = wasOpen.current && !isOpen;
    wasOpen.current = isOpen;
    // Calendar selection can update the value and close in one render. Commit
    // after that render so consumers receive the final value, including Clear.
    if (closed && !isInvalid) onCommit?.(value);
  }, [isOpen, isInvalid, value, onCommit]);
  return null;
}

export interface DatePickerProps<T extends DateValue>
  extends Omit<AriaDatePickerProps<T>, "className" | "children" | "style">,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + field + help). */
  className?: string;
  /** Classes for the bordered field. */
  controlClassName?: string;
  /** `sm`/`compact` 28px, `md` 32px (default) or `lg` 40px. On touch screens the days and arrows are 44px where the screen has the room; with `lg` also in two months, and the calendar button is. */
  size?: FieldSize;
  /** Shared default/subtle/ghost control surface. `outline` is a compatibility alias of default. */
  variant?: "default" | "outline" | "subtle" | "ghost";
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. Ignored by the ghost variant. */
  shape?: ControlShape;
  /** Empty ghost trigger text; typing is available inside the popover. */
  emptyLabel?: string;
  /** Quiet context inside the control, before its calendar action (for example Auto). */
  suffix?: ReactNode;
  /** Final value when ghost editing closes, including calendar selection and Clear. */
  onCommit?: (value: DateValue | null) => void;
  /**
   * How the chosen date reads when the field isn't being edited.
   * `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL).
   * `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only).
   * `day-month`: "26 Sep 2026".
   * Outline fields expose segments on focus; ghost controls open a popover
   * containing the typeable segments.
   */
  displayFormat?: DisplayFormat;
}

/**
 * A date field with typeable, locale-ordered segments (dd-mm-jjjj in nl-NL),
 * optionally shown as "Sep 26th, 2026" or "26 Sep 2026" when not editing
 * (`displayFormat`), and a calendar popover. 32px, 6px radius. Values are
 * `@internationalized/date` objects; `minValue`, `maxValue` and
 * `isDateUnavailable` constrain both typing and the calendar.
 *
 * For a language the browser has no data for, translate the month and weekday lists,
 * the pattern `{month}/{day}/{year}`, `dd`, `mm`, `yyyy`, `Previous` and `Next` in the
 * Kit's messages.
 *
 * Use for single dates in forms and filters (due date, invoice date). For a
 * period use DateRangePicker; for an always-visible month use Calendar.
 * For local timestamps use parseDateTime with granularity="minute" and the
 * numeric display format; timestamp/timezone conversion stays in the app.
 *
 * With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
 * current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.
 */
export function DatePicker<T extends DateValue, P extends DatePickerProps<T> = DatePickerProps<T>>(props: Pick<DatePickerProps<T>, "value" | "defaultValue" | "onChange"> & Complete<P, DatePickerProps<DateValue>, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement;
export function DatePicker<T extends DateValue>({
  ref,
  className,
  controlClassName,
  size: sizeProp = "md",
  displayFormat = "numeric",
  variant = "default",
  shape = "control",
  emptyLabel: emptyLabelMessageOverride,
  suffix,
  onCommit,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  ...props
}: DatePickerProps<T>) {
  const inRail = useContext(PropertyRailContext);
  const size = inRail ? "sm" : sizeProp;
  const t = useKitMessages();
  const emptyLabel = emptyLabelMessageOverride === undefined ? t("Add date") : emptyLabelMessageOverride;
  const { locale } = useLocale();
  const dateText = useDateText();
  const calendarSize = size === "lg" ? "lg" : "md";
  return (
    <AriaDatePicker<T> {...props} ref={ref} data-slot="date-picker" data-variant={variant} className={cn(fieldStyles.root, className)}>
      {({ state }) => {
        return (
          <>
            {variant === "ghost" ? <GhostDateCommit isOpen={state.isOpen} value={state.value} isInvalid={state.isInvalid} onCommit={onCommit} /> : null}
            {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
            {variant === "ghost" ? <GhostDateControl name={props["aria-label"] ?? (typeof label === "string" ? label : undefined)} isOpen={state.isOpen} isDisabled={!!(props.isDisabled || props.isReadOnly)} isEmpty={state.value == null} onOpen={() => state.setOpen(true)} className={controlClassName} suffix={suffix} size={size}>
              {state.value ? formatDisplayDate(state.value, displayFormat === "numeric" ? "day-month" : displayFormat, locale, dateText) : <span className="text-foreground-tertiary">{emptyLabel}</span>}
            </GhostDateControl> : <Group className={cn(fieldControlVariants({ size, shape, variant: variant === "outline" ? "default" : variant }), "w-auto pe-1", controlClassName)}>
              {/* flex-1 keeps the calendar button at the far end however wide the field is. */}
              <div data-slot="date-segments" className="flex min-w-0 flex-1 items-center">
                <Segments format={displayFormat} />
              </div>
              {suffix}
              <CalendarButton shape={shape} size={size} />
            </Group>}
            <FieldHelp description={description} errorMessage={errorMessage} />
            <LayerPopover offset={4} placement="bottom start" className={popoverClassName}>
              <Dialog className="flex flex-col gap-3 outline-none">
                {variant === "ghost" ? <div data-slot="date-popover-fields" onKeyDownCapture={(event) => { if (event.key === "Enter" && !state.isInvalid) { event.preventDefault(); event.stopPropagation(); state.setOpen(false); } }}><DateField><Segments className={fieldControlVariants({ size: "compact" })} /></DateField></div> : null}
                <Calendar size={calendarSize} />
                {variant === "ghost" ? <DatePopoverActions empty={state.value == null} invalid={state.isInvalid} onClear={() => { state.setValue(null); state.setOpen(false); }} onDone={() => state.setOpen(false)} /> : null}
              </Dialog>
            </LayerPopover>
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
  /** Placement classes for the control, such as a width. */
  controlClassName?: string;
  /** `sm`/`compact` 28px, `md` 32px (default) or `lg` 40px. On touch screens the days and arrows are 44px where the screen has the room; with `lg` also in two months, and the calendar button is. */
  size?: FieldSize;
  /** Shared default/subtle/ghost control surface. `outline` is a compatibility alias of default. */
  variant?: "default" | "outline" | "subtle" | "ghost";
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. Ignored by the ghost variant. */
  shape?: ControlShape;
  /** Empty ghost trigger text; typing is available inside the popover. */
  emptyLabel?: string;
  /**
   * How the chosen date reads when the field isn't being edited.
   * `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL).
   * `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only).
   * `day-month`: "26 Sep 2026".
   * Outline fields expose segments on focus; ghost controls open a popover
   * containing the typeable segments.
   */
  displayFormat?: DisplayFormat;
}

/**
 * Start and end date segments in one field with a range-calendar popover.
 * Use for periods (reporting ranges, leave, sprint dates).
 * Phones show one month with quick ranges above; larger forms show two months.
 *
 * With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
 * current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.
 */
export function DateRangePicker<T extends DateValue, P extends DateRangePickerProps<T> = DateRangePickerProps<T>>(props: Pick<DateRangePickerProps<T>, "value" | "defaultValue" | "onChange"> & Complete<P, DateRangePickerProps<DateValue>, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement;
export function DateRangePicker<T extends DateValue>({
  ref,
  className,
  controlClassName,
  size: sizeProp = "md",
  displayFormat = "numeric",
  variant = "default",
  shape = "control",
  emptyLabel: emptyLabelMessageOverride,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  ...props
}: DateRangePickerProps<T>) {
  const inRail = useContext(PropertyRailContext);
  const size = inRail ? "sm" : sizeProp;
  const t = useKitMessages();
  const emptyLabel = emptyLabelMessageOverride === undefined ? t("Add dates") : emptyLabelMessageOverride;
  const { locale } = useLocale();
  const dateText = useDateText();
  const calendarSize = size === "lg" ? "lg" : "md";
  const viewportNarrow = useMediaQuery("(width < 40rem)");
  // Two months and the quick ranges need a wide popover: a narrow drawer gets one month instead of a clipped pair.
  const modalWidth = useModalWidth();
  // With 44px days two months need more than a portrait tablet.
  const touchNarrow = useMediaQuery("(width < 54rem) and (pointer: coarse)") && size === "lg";
  const narrow = viewportNarrow || touchNarrow || (modalWidth !== undefined && modalWidth < TWO_MONTH_MIN_WIDTH);
  return (
    <AriaDateRangePicker<T>
      {...props}
      ref={ref}
      data-slot="date-range-picker"
      data-variant={variant}
      className={cn(fieldStyles.root, className)}
    >
      {({ state }) => {
        return (
          <>
            {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
            {variant === "ghost" ? <GhostDateControl name={props["aria-label"] ?? (typeof label === "string" ? label : undefined)} isOpen={state.isOpen} isDisabled={!!(props.isDisabled || props.isReadOnly)} isEmpty={state.value?.start == null || state.value.end == null} onOpen={() => state.setOpen(true)} className={controlClassName} size={size}>
              {state.value?.start && state.value.end ? <>{formatDisplayDate(state.value.start, displayFormat === "numeric" ? "day-month" : displayFormat, locale, dateText)} – {formatDisplayDate(state.value.end, displayFormat === "numeric" ? "day-month" : displayFormat, locale, dateText)}</> : <span className="text-foreground-tertiary">{emptyLabel}</span>}
            </GhostDateControl> : <Group className={cn(fieldControlVariants({ size, shape, variant: variant === "outline" ? "default" : variant }), "w-auto pe-1", controlClassName)}>
              {/* flex-1 keeps the calendar button at the far end however wide the field is. */}
              <div data-slot="date-segments" className="flex min-w-0 flex-1 items-center">
                <Segments slot="start" format={displayFormat} />
                <span aria-hidden className="px-1 text-foreground-tertiary">
                  –
                </span>
                <Segments slot="end" format={displayFormat} />
              </div>
              <CalendarButton shape={shape} size={size} />
            </Group>}
            <FieldHelp description={description} errorMessage={errorMessage} />
            <LayerPopover offset={4} placement="bottom start" className={popoverClassName}>
              <Dialog className="flex flex-col gap-3 outline-none">
                {variant === "ghost" ? <div data-slot="date-popover-fields" className="flex flex-col gap-2" onKeyDownCapture={(event) => { if (event.key === "Enter" && !state.isInvalid) { event.preventDefault(); event.stopPropagation(); state.setOpen(false); } }}>
                  <div role="group" aria-label={t("Start date")}><DateField slot="start"><FieldLabel>{t("Start")}</FieldLabel><Segments className={fieldControlVariants({ size: "compact" })} /></DateField></div>
                  <div role="group" aria-label={t("End date")}><DateField slot="end"><FieldLabel>{t("End")}</FieldLabel><Segments className={fieldControlVariants({ size: "compact" })} /></DateField></div>
                </div> : null}
                {/* One month keeps rail popovers within phone viewports; forms retain their two-month layout. */}
                {variant === "ghost" ? <RangeCalendar size={calendarSize} /> : <RangeCalendar size={calendarSize} visibleMonths={narrow ? 1 : 2} presets />}
                {variant === "ghost" ? <DatePopoverActions empty={state.value == null} invalid={state.isInvalid} onClear={() => { state.setValue(null); state.setOpen(false); }} onDone={() => state.setOpen(false)} /> : null}
              </Dialog>
            </LayerPopover>
          </>
        );
      }}
    </AriaDateRangePicker>
  );
}

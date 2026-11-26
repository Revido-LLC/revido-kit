"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { CalendarDays } from "lucide-react";
import { useContext, useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import {
  Button as AriaButton,
  DateField,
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
import { controlAffordanceVariants, controlVariants } from "../../lib/control-styles";
import { railValueControl } from "../../lib/rail-value";
import { kitLayerStyle, useModalPortalContainer } from "../../lib/overlay";
import { useMediaQuery } from "../../lib/use-media-query";
import { Calendar, RangeCalendar } from "../calendar/calendar";
import { Button } from "../button/button";
import { Tooltip } from "../tooltip/tooltip";
import { PropertyRailContext } from "../property/property-field";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";
import { formatDisplayDate, type DisplayFormat } from "./format-display-date";

// Segments carry no inline padding: separators sit tight against the digits ("dd-mm-jjjj", not "dd - mm - jjjj").
const segmentClassName = cn(
  "rounded-sm tabular-nums text-foreground outline-none caret-transparent",
  "type-literal:text-foreground-tertiary",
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
      className={cn(controlAffordanceVariants(), "pressed:bg-background-active")}
    >
      <CalendarDays aria-hidden />
    </AriaButton>
  );
}

// RAC caps the popover at the available viewport height; scroll inside it so the
// Clear / Done footer never paints outside the card in short or crowded viewports.
const popoverClassName = cn(
  "z-popover overflow-y-auto overscroll-contain rounded-card border border-border-subtle bg-popover p-3 text-popover-foreground shadow-popover outline-none scrollbar-subtle",
  "entering:animate-in entering:fade-in-0 entering:zoom-in-95 exiting:animate-out exiting:fade-out-0 exiting:zoom-out-95 duration-(--duration-base)",
);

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
      className={cn(controlVariants({ size, variant: "ghost" }), "inline-flex max-w-full cursor-pointer items-center gap-1.5 pressed:bg-background-active", inRail && railValueControl, isOpen && "bg-background-selected hover:bg-background-selected", className)}>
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
  /** `md` 32px (default) or `compact` 28px. */
  size?: FieldSize;
  /** Shared default/subtle/ghost control surface. `outline` is a compatibility alias of default. */
  variant?: "default" | "outline" | "subtle" | "ghost";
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
   * `day-month`: "26 Sep, 2026".
   * Outline fields expose segments on focus; ghost controls open a popover
   * containing the typeable segments.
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
 * For local timestamps use parseDateTime with granularity="minute" and the
 * numeric display format; timestamp/timezone conversion stays in the app.
 */
export function DatePicker<T extends DateValue>({
  ref,
  className,
  controlClassName,
  size: sizeProp = "md",
  displayFormat = "numeric",
  variant = "default",
  emptyLabel: emptyLabelMessageOverride,
  suffix,
  onCommit,
  label,
  description,
  errorMessage,
  ...props
}: DatePickerProps<T>) {
  const inRail = useContext(PropertyRailContext);
  const size = inRail ? "sm" : sizeProp;
  const portalContainer = useModalPortalContainer();
  const t = useKitMessages();
  const emptyLabel = emptyLabelMessageOverride === undefined ? t("Add date") : emptyLabelMessageOverride;
  const { locale } = useLocale();
  return (
    <AriaDatePicker<T> {...props} ref={ref} data-slot="date-picker" data-variant={variant} className={cn(fieldStyles.root, className)}>
      {({ state, isFocusWithin }) => {
        const showDisplay = !isFocusWithin && state.value != null && displayFormat !== "numeric";
        return (
          <>
            {variant === "ghost" ? <GhostDateCommit isOpen={state.isOpen} value={state.value} isInvalid={state.isInvalid} onCommit={onCommit} /> : null}
            {label ? <FieldLabel>{label}</FieldLabel> : null}
            {variant === "ghost" ? <GhostDateControl name={props["aria-label"] ?? (typeof label === "string" ? label : undefined)} isOpen={state.isOpen} isDisabled={!!(props.isDisabled || props.isReadOnly)} isEmpty={state.value == null} onOpen={() => state.setOpen(true)} className={controlClassName} suffix={suffix} size={size}>
              {state.value ? formatDisplayDate(state.value, displayFormat === "numeric" ? "day-month" : displayFormat, locale) : <span className="text-foreground-tertiary">{emptyLabel}</span>}
            </GhostDateControl> : <Group className={cn(fieldControlVariants({ size, variant: variant === "outline" ? "default" : variant }), "w-auto pe-1", controlClassName)}>
              <div className="grid min-w-0">
                <Segments className={cn("[grid-area:1/1]", showDisplay && "opacity-0")} />
                {showDisplay ? (
                  <span aria-hidden data-slot="date-display" className="pointer-events-none self-center truncate text-foreground [grid-area:1/1]">
                    {formatDisplayDate(state.value!, displayFormat, locale)}
                  </span>
                ) : null}
              </div>
              {suffix}
              <CalendarButton />
            </Group>}
            <FieldHelp description={description} errorMessage={errorMessage} />
            <Popover UNSTABLE_portalContainer={portalContainer} offset={4} style={kitLayerStyle} placement="bottom start" className={popoverClassName}>
              <Dialog className="flex flex-col gap-3 outline-none">
                {variant === "ghost" ? <div data-slot="date-popover-fields" onKeyDownCapture={(event) => { if (event.key === "Enter" && !state.isInvalid) { event.preventDefault(); event.stopPropagation(); state.setOpen(false); } }}><DateField><Segments className={fieldControlVariants({ size: "compact" })} /></DateField></div> : null}
                <Calendar />
                {variant === "ghost" ? <DatePopoverActions empty={state.value == null} invalid={state.isInvalid} onClear={() => { state.setValue(null); state.setOpen(false); }} onDone={() => state.setOpen(false)} /> : null}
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
  /** Placement classes for the control in date range picker; use them when the surrounding layout needs a width. */
  controlClassName?: string;
  /** Control size for the date range picker; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: FieldSize;
  /** Shared default/subtle/ghost control surface. `outline` is a compatibility alias of default. */
  variant?: "default" | "outline" | "subtle" | "ghost";
  /** Empty ghost trigger text; typing is available inside the popover. */
  emptyLabel?: string;
  /**
   * How the chosen date reads when the field isn't being edited.
   * `numeric` (default): the typeable segments in locale order (dd-mm-jjjj in nl-NL).
   * `month-day`: "Sep 26th, 2026" (ordinal suffix in English locales only).
   * `day-month`: "26 Sep, 2026".
   * Outline fields expose segments on focus; ghost controls open a popover
   * containing the typeable segments.
   */
  displayFormat?: DisplayFormat;
}

/**
 * Start and end date segments in one field with a range-calendar popover.
 * Use for periods (reporting ranges, leave, sprint dates).
 * Phones show one month with quick ranges above; larger forms show two months.
 */
export function DateRangePicker<T extends DateValue>({
  ref,
  className,
  controlClassName,
  size: sizeProp = "md",
  displayFormat = "numeric",
  variant = "default",
  emptyLabel: emptyLabelMessageOverride,
  label,
  description,
  errorMessage,
  ...props
}: DateRangePickerProps<T>) {
  const inRail = useContext(PropertyRailContext);
  const size = inRail ? "sm" : sizeProp;
  const portalContainer = useModalPortalContainer();
  const t = useKitMessages();
  const emptyLabel = emptyLabelMessageOverride === undefined ? t("Add dates") : emptyLabelMessageOverride;
  const { locale } = useLocale();
  const narrow = useMediaQuery("(max-width: 639px)");
  return (
    <AriaDateRangePicker<T>
      {...props}
      ref={ref}
      data-slot="date-range-picker"
      data-variant={variant}
      className={cn(fieldStyles.root, className)}
    >
      {({ state, isFocusWithin }) => {
        const showDisplay =
          !isFocusWithin && state.value?.start != null && state.value?.end != null && displayFormat !== "numeric";
        return (
          <>
            {label ? <FieldLabel>{label}</FieldLabel> : null}
            {variant === "ghost" ? <GhostDateControl name={props["aria-label"] ?? (typeof label === "string" ? label : undefined)} isOpen={state.isOpen} isDisabled={!!(props.isDisabled || props.isReadOnly)} isEmpty={state.value?.start == null || state.value.end == null} onOpen={() => state.setOpen(true)} className={controlClassName} size={size}>
              {state.value?.start && state.value.end ? <>{formatDisplayDate(state.value.start, displayFormat === "numeric" ? "day-month" : displayFormat, locale)} – {formatDisplayDate(state.value.end, displayFormat === "numeric" ? "day-month" : displayFormat, locale)}</> : <span className="text-foreground-tertiary">{emptyLabel}</span>}
            </GhostDateControl> : <Group className={cn(fieldControlVariants({ size, variant: variant === "outline" ? "default" : variant }), "w-auto pe-1", controlClassName)}>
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
            </Group>}
            <FieldHelp description={description} errorMessage={errorMessage} />
            <Popover UNSTABLE_portalContainer={portalContainer} offset={4} style={kitLayerStyle} placement="bottom start" className={popoverClassName}>
              <Dialog className="flex flex-col gap-3 outline-none">
                {variant === "ghost" ? <div data-slot="date-popover-fields" className="flex flex-col gap-2" onKeyDownCapture={(event) => { if (event.key === "Enter" && !state.isInvalid) { event.preventDefault(); event.stopPropagation(); state.setOpen(false); } }}>
                  <div role="group" aria-label={t("Start date")}><DateField slot="start"><FieldLabel>{t("Start")}</FieldLabel><Segments className={fieldControlVariants({ size: "compact" })} /></DateField></div>
                  <div role="group" aria-label={t("End date")}><DateField slot="end"><FieldLabel>{t("End")}</FieldLabel><Segments className={fieldControlVariants({ size: "compact" })} /></DateField></div>
                </div> : null}
                {/* One month keeps rail popovers within phone viewports; forms retain their two-month layout. */}
                {variant === "ghost" ? <RangeCalendar /> : <RangeCalendar visibleMonths={narrow ? 1 : 2} presets />}
                {variant === "ghost" ? <DatePopoverActions empty={state.value == null} invalid={state.isInvalid} onClear={() => { state.setValue(null); state.setOpen(false); }} onDone={() => state.setOpen(false)} /> : null}
              </Dialog>
            </Popover>
          </>
        );
      }}
    </AriaDateRangePicker>
  );
}

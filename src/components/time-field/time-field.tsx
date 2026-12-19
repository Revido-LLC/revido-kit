"use client";

import type { Ref } from "react";
import {
  TimeField as AriaTimeField,
  DateInput,
  DateSegment,
  Group,
  type TimeFieldProps as AriaTimeFieldProps,
  type TimeValue,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";

/** One editable time segment (hour, minute, second, day period or literal separator). */
const segmentClassName = cn(
  "rounded-sm px-0.5 tabular-nums text-foreground outline-none caret-transparent",
  "type-literal:px-0 type-literal:text-foreground-tertiary",
  "placeholder-shown:text-foreground-tertiary",
  "focus:bg-primary focus:text-primary-foreground",
  "disabled:text-foreground-quaternary",
);

export interface TimeFieldProps<T extends TimeValue = TimeValue>
  extends Omit<AriaTimeFieldProps<T>, "className" | "children" | "style" | "granularity">,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + field + help). */
  className?: string;
  /** Classes for the bordered field frame. */
  controlClassName?: string;
  /** `md` 32px (default), `sm`/`compact` 28px or `lg` 40px. */
  size?: FieldSize;
  /** Which segments show: hour only, hour and minute (default), or hour, minute and second. */
  granularity?: "hour" | "minute" | "second";
}

/**
 * A time-of-day field with editable hour, minute and optional second segments,
 * a visible label and help/error rows. 32px, 6px radius.
 *
 * Use for a clock time in a form (opening hours, an appointment, a reminder).
 * For a date with a time use DatePicker with `granularity`; for a duration use
 * NumberField with a unit.
 */
export function TimeField<T extends TimeValue = TimeValue>({
  ref,
  className,
  controlClassName,
  size = "md",
  label,
  description,
  errorMessage,
  ...props
}: TimeFieldProps<T>) {
  return (
    <AriaTimeField {...props} ref={ref} data-slot="time-field" className={cn(fieldStyles.root, className)}>
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <Group data-slot="time-field-control" className={cn(fieldControlVariants({ size }), controlClassName)}>
        <DateInput data-slot="time-field-input" className="flex min-w-0 flex-1 items-center">
          {(segment) => <DateSegment segment={segment} className={segmentClassName} />}
        </DateInput>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </AriaTimeField>
  );
}

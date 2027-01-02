"use client";

import type { Ref, ReactElement } from "react";
import {
  TimeField as AriaTimeField,
  Group,
  type TimeFieldProps as AriaTimeFieldProps,
  type TimeValue,
} from "react-aria-components";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { KitDateInput, KitDateSegment } from "../date-picker/date-segment";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";

export interface TimeFieldProps<T extends TimeValue = TimeValue>
  extends Omit<AriaTimeFieldProps<T>, "className" | "children" | "style" | "granularity">,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + field + help). */
  className?: string;
  /** Classes for the bordered field frame. */
  controlClassName?: string;
  /** `md` 32px (default), `sm`/`compact` 28px or `lg` 40px. On touch screens every segment of `lg` is at least 44px wide and high. */
  size?: FieldSize;
  /** Which segments show: hour only, hour and minute (default), or hour, minute and second. */
  granularity?: "hour" | "minute" | "second";
  /** Always show two digits for the hour (`09:30`, not `9:30`). By default the locale decides. */
  shouldForceLeadingZeros?: boolean;
}

/**
 * `lg` on touch: a 44px target per segment. It is taller than the frame, which keeps its own height; the focus fill
 * stays inside it. The separators stay plain text: they carry the direction marks that keep the order from right to left.
 */
const touchSegment = "pointer-coarse:inline-flex pointer-coarse:h-(--size-step-11) pointer-coarse:min-w-(--size-step-11) pointer-coarse:items-center pointer-coarse:justify-center pointer-coarse:bg-clip-content pointer-coarse:py-1.5 type-literal:pointer-coarse:inline";

/**
 * A time-of-day field with editable hour, minute and optional second segments,
 * a visible label and help/error rows. 32px, 6px radius.
 *
 * Use for a clock time in a form (opening hours, an appointment, a reminder).
 * Segment names ("hour", "minute") follow the locale. For a language the browser
 * does not know, translate `Hour`, `Minute`, `Second` and `AM/PM` in the Kit's messages.
 * For a date with a time use DatePicker with `granularity`; for a duration use
 * NumberField with a unit.
 *
 * With Next.js `cacheComponents` (on in new apps) wrap it in `<Suspense>`: it reads the
 * current date while rendering, which stops `next build`. See "Next.js Cache Components" in the README.
 */
export function TimeField<T extends TimeValue, P extends TimeFieldProps<T> = TimeFieldProps<T>>(props: Pick<TimeFieldProps<T>, "value" | "defaultValue" | "onChange"> & Complete<P, TimeFieldProps<TimeValue>, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement;
export function TimeField<T extends TimeValue = TimeValue>({
  ref,
  className,
  controlClassName,
  size = "md",
  label,
  hideRequiredMark,
  description,
  errorMessage,
  ...props
}: TimeFieldProps<T>) {
  return (
    <AriaTimeField {...props} ref={ref} data-slot="time-field" className={cn(fieldStyles.root, className)}>
      {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      <Group data-slot="time-field-control" className={cn(fieldControlVariants({ size }), controlClassName)}>
        {/* Not flex: the parts are one piece of text, so that right to left the hour still comes before the minutes. */}
        <KitDateInput data-slot="time-field-input" className="min-w-0 flex-1 whitespace-nowrap">
          {(segment) => <KitDateSegment segment={segment} className={size === "lg" ? touchSegment : undefined} />}
        </KitDateInput>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </AriaTimeField>
  );
}

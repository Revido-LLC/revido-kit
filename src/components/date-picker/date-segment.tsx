"use client";

import { useContext, useRef, type HTMLAttributes, type ReactNode } from "react";
import { DateFieldStateContext, DateInput, DateSegment, type DateInputProps, type DateSegmentProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { pressSpanTarget } from "../../lib/control-styles";
import { usePressSpans } from "../../lib/press-spans";
import { useDateText } from "../../lib/date-names";
import { useKitTranslation } from "../../providers/kit-messages";

const segmentClassName = cn(
  "rounded-sm px-0.5 py-0.5 tabular-nums text-foreground outline-none caret-transparent",
  "type-literal:px-0 type-literal:text-foreground-tertiary",
  "placeholder-shown:text-foreground-tertiary",
  "focus:bg-primary focus:text-primary-foreground",
  "disabled:text-foreground-quaternary",
);

/** Each part can be pressed over 24px, and over the height of a finger on touch screens; it is drawn as large as its text. */
const segmentTarget = [
  pressSpanTarget.x,
  // position-exception: the same area, 44px high on touch screens
  "pointer-coarse:after:inset-y-[min(0px,calc((100%_-_var(--size-step-11))/2))]",
].join(" ");

/** React Aria's row of date and time parts, which shares its room between them. @internal */
export function KitDateInput(props: DateInputProps) {
  const ref = useRef<HTMLDivElement>(null);
  usePressSpans(ref, '[data-type]:not([data-type="literal"])', "x");
  return <DateInput {...props} ref={ref} />;
}

/**
 * One editable part of a date or time (day, month, hour, …), shared by DatePicker and TimeField. Its accessible name
 * and its placeholder come from the message catalog when the app translated them, else from React Aria.
 * @internal
 */
export function KitDateSegment({ segment, className, children }: { segment: DateSegmentProps["segment"]; className?: string; children?: ReactNode }) {
  const translate = useKitTranslation();
  const dateText = useDateText();
  const calendar = useContext(DateFieldStateContext)?.calendar.identifier;
  const { type, isPlaceholder, value } = segment;
  const name = type === "day" ? translate("Day")
    : type === "month" ? translate("Month")
    : type === "year" ? translate("Year")
    : type === "hour" ? translate("Hour")
    : type === "minute" ? translate("Minute")
    : type === "second" ? translate("Second")
    : type === "dayPeriod" ? translate("AM/PM")
    : undefined;
  const placeholder = !isPlaceholder ? undefined
    : type === "day" ? translate("dd")
    : type === "month" ? translate("mm")
    : type === "year" ? translate("yyyy")
    : undefined;
  const month = type === "month" && !isPlaceholder && value != null ? dateText.customMonth(value, "long", calendar) : undefined;
  const valueText = isPlaceholder ? translate("Empty") : month ? `${segment.text} – ${month}` : undefined;
  // React Aria's own label and value win over props on DateSegment, so they are replaced on the element itself.
  const relabel = (props: HTMLAttributes<HTMLElement>): HTMLAttributes<HTMLElement> => {
    const label = props["aria-label"];
    return {
      ...props,
      // "month, Invoice date": the segment's name comes first.
      ...(name !== undefined && label ? { "aria-label": label.replace(/^[^,]*/, () => name) } : {}),
      // Absent on iOS, where the segment is a text box.
      ...(valueText !== undefined && props["aria-valuetext"] ? { "aria-valuetext": valueText } : {}),
    };
  };
  return (
    <DateSegment
      segment={segment}
      className={cn(segmentClassName, type !== "literal" && segmentTarget, className)}
      {...(name !== undefined || valueText !== undefined ? { render: (props) => <span {...relabel(props)} /> } : {})}
    >
      {placeholder ?? children ?? segment.text}
    </DateSegment>
  );
}

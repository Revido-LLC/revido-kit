"use client";

import { useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { useLocale } from "react-aria-components";
import { cn } from "../../lib/cn";
import { useDateText } from "../../lib/date-names";
import { dateWords, isDayOnly, toDate, type DateFormat, type DateValueInput } from "../../lib/format-date";
import { useNow } from "../../lib/use-now";
import { useKitMessages } from "../../providers/kit-messages";

const never = () => () => undefined;

export interface DateTextProps extends Omit<ComponentProps<"time">, "children" | "dateTime"> {
  /** A `Date`, ISO text or milliseconds; "2026-12-30" is a day without a time and is the same day everywhere. */
  value: DateValueInput | null | undefined;
  /**
   * `auto`: "3 hours ago" within the last week, then "30 Dec 2026". `relative`: always counted from now. `date`,
   * `dateTime` ("30 Dec 2026, 14:05") and `time` never change.
   * @default "auto"
   */
  format?: DateFormat;
  /** IANA zone, for example the one of the project. @default the zone of the browser @throws RangeError for an unknown zone: a wrong time would go unseen. */
  timeZone?: string;
  /** The moment "ago" counts from, for tests and pictures. Without it the text follows the clock. */
  now?: Date | number;
  /** Shown when there is no date. @default "—" */
  fallback?: ReactNode;
}

/**
 * A date or time as text, the same in every table, list and record. The full date is in its tooltip and a "3 minutes
 * ago" keeps counting. To choose a date use DatePicker; for text outside a component use `formatDate`.
 */
export function DateText({ value, format = "auto", timeZone: zone, now, fallback = "—", className, ...props }: DateTextProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const names = useDateText();
  const date = value == null || value === "" ? undefined : toDate(value);
  const counts = format === "auto" || format === "relative";
  const clock = useNow(counts && date !== undefined && now === undefined);
  const current = now ?? clock;
  // The server may live in another zone, so both write UTC first and the reader's own zone comes right after.
  const isHydrated = useSyncExternalStore(never, () => true, () => false);
  const timeZone = zone || (isHydrated ? undefined : "UTC");
  if (value == null || value === "" || !date) {
    const isMissing = value == null || value === "";
    return (
      <span data-slot="date-text" className={cn("text-foreground-tertiary", className)}>
        <span aria-hidden={fallback === "—" ? "true" : undefined}>{fallback}</span>
        {fallback === "—" ? <span className="sr-only">{isMissing ? t("No date") : t("Time unavailable")}</span> : null}
      </span>
    );
  }
  // Without a clock (on the server) the date itself: the same words, only later replaced by "3 hours ago".
  const shown = counts && current === undefined ? "date" : format;
  const text = dateWords(value, { format: shown, locale, timeZone, now: current ?? date }, names);
  const full = dateWords(value, { format: "dateTime", locale, timeZone }, names);
  return (
    <time
      title={full === text ? undefined : full}
      {...props}
      data-slot="date-text"
      dateTime={isDayOnly(value) ? (value as string) : date.toISOString()}
      className={cn("whitespace-nowrap tabular-nums", className)}
      // Node and the browser may know a language a little differently: another space, another dot.
      suppressHydrationWarning
    >
      {text}
    </time>
  );
}

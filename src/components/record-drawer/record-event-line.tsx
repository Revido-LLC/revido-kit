"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { Bot, Circle } from "lucide-react";
import type { ReactNode } from "react";
import { useLocale } from "react-aria";
import { Avatar } from "../avatar/avatar";
import { cachedDateTimeFormat, cachedRelativeTimeFormat } from "../../lib/intl-formatters";
import { Icon } from "../icon/icon";
import type { StreamItem } from "./record-comments-layout";

/** How event lines show time; the RecordCommentStream props of the same names, threaded through. */
export interface EventTimeOptions {
  timeZone?: string;
  timeFormat?: "relative" | "time" | "dateTime";
  timeUnavailableLabel?: string;
}

/** Internal activity line shared by single events and grouped changes. A trailing value sits before the time and never wraps. */
export function EventLine({ item, children, time = {} }: { item: StreamItem; children?: ReactNode; time?: EventTimeOptions }) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const { timeZone, timeFormat = "relative", timeUnavailableLabel = t("Time unavailable") } = time;
  const event = item.event;
  const date = new Date(item.createdAt);
  const valid = !Number.isNaN(date.getTime());
  const absolute = valid ? cachedDateTimeFormat(locale, { timeZone, dateStyle: "medium", timeStyle: "short" }).format(date) : timeUnavailableLabel;
  const minutes = valid ? Math.round((date.getTime() - Date.now()) / 60000) : 0;
  const magnitude = Math.abs(minutes);
  const unit = magnitude < 60 ? "minute" : magnitude < 1440 ? "hour" : "day";
  const relative = !valid ? absolute
    : timeFormat === "dateTime" ? absolute
    : timeFormat === "time" ? cachedDateTimeFormat(locale, { timeZone, timeStyle: "short" }).format(date)
    : cachedRelativeTimeFormat(locale).format(Math.round(minutes / (unit === "minute" ? 1 : unit === "hour" ? 60 : 1440)), unit);
  return <div data-slot="timeline-item" data-tone={event?.tone ?? "default"} className="flex min-w-0 items-start gap-2 py-1 text-xs text-foreground-secondary">
    <span data-slot="timeline-marker" className="inline-flex size-(--size-step-5) shrink-0 items-center justify-center text-foreground-tertiary">
      {event?.leading?.kind === "avatar" ? <Avatar name={event.leading.name} src={event.leading.src} size="xs" className="size-(--size-step-5)" /> : <Icon as={event?.leading?.kind === "bot" ? Bot : event?.leading?.kind === "icon" ? event.leading.icon : Circle} size="sm" />}
    </span>
    <div className="min-w-0 flex-1 leading-5">
      {event?.actor ? <><span className="font-medium">{event.actor}</span>{" "}</> : null}{event?.action ?? item.render()}
      {children}
      {event?.details ? <div className="text-foreground-tertiary">{event.details}</div> : null}
    </div>
    {event?.trailing != null && event.trailing !== false ? <span data-slot="timeline-trailing" className="shrink-0 whitespace-nowrap tabular-nums leading-5 text-foreground">{event.trailing}</span> : null}
    {/* dateTime shows the full text already: no title or focus stop that would only repeat it. */}
    <time tabIndex={timeFormat === "dateTime" ? undefined : 0} dateTime={valid ? item.createdAt : undefined} title={timeFormat === "dateTime" ? undefined : absolute} className="shrink-0 rounded-control text-2xs leading-5 text-foreground-tertiary outline-none focus-visible:ring-2 focus-visible:ring-ring">{relative}</time>
  </div>;
}


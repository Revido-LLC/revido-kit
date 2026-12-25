"use client";

import { ChevronRight } from "lucide-react";
import type { HTMLAttributes, ReactElement, Ref } from "react";
import { Link as AriaLink, type LinkProps as AriaLinkProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { isSafeHref } from "../../lib/safe-href";
import { interactiveChip, interactiveMotion } from "../../lib/surface-styles";
import { Badge, type BadgeStatusTone } from "../badge/badge";
import { Icon } from "../icon/icon";
import type { IconName } from "../icon/icon-registry";

export type AnnouncementBadgeVariant = "surface" | "soft";

const SOFT_SURFACE: Record<BadgeStatusTone, string> = {
  neutral: "bg-badge-neutral text-foreground-secondary",
  primary: "bg-badge-primary text-primary-text",
  success: "bg-badge-success text-success",
  warning: "bg-badge-warning text-warning",
  danger: "bg-badge-danger text-destructive",
  info: "bg-badge-info text-info",
};

const SOFT_LINK_HOVER: Record<BadgeStatusTone, string> = {
  neutral: "hover:bg-background-active",
  primary: "hover:bg-primary-subtle",
  success: "hover:bg-success-subtle",
  warning: "hover:bg-warning-subtle",
  danger: "hover:bg-destructive-subtle",
  info: "hover:bg-info-subtle",
};

export interface AnnouncementBadgeProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  ref?: Ref<HTMLElement>;
  /** Short inner badge text at the inline start (e.g. `"New"`, `"v0.25"`, `"Beta"`). */
  lead: string;
  /** Primary announcement text shown beside the lead chip. */
  title: string;
  /** Semantic status tone applied to the lead chip (`"surface"`) or outer pill (`"soft"`). @default "primary" */
  tone?: BadgeStatusTone;
  /** `"surface"` frames a raised pill with a tinted inner Badge; `"soft"` tints the outer pill with a raised inner chip. @default "surface" */
  variant?: AnnouncementBadgeVariant;
  /** Optional registered Lucide kebab icon name displayed before `title` for JSON composition. */
  icon?: IconName;
  /** Optional destination URL; validated via `isSafeHref`. Unsafe schemes degrade to a non-interactive pill. */
  href?: string;
}

/**
 * Compound pill pairing a short lead badge (`"New"`, `"v0.25"`) with an announcement
 * message and an optional sanitized link. Use Badge for single tags and Notice for
 * regional status messages with wrap-friendly text.
 */
export function AnnouncementBadge({
  lead,
  title,
  tone = "primary",
  variant = "surface",
  icon,
  href,
  className,
  ref,
  ...props
}: AnnouncementBadgeProps): ReactElement {
  const safeHref = isSafeHref(href) ? href : undefined;

  const classes = cn(
    "inline-flex min-w-0 max-w-full items-center rounded-badge border py-1 ps-1 pe-2.5 text-xs font-medium",
    safeHref ? interactiveChip : interactiveMotion,
    "gap-2 rounded-badge",
    variant === "surface"
      ? "border-border bg-background-raised text-foreground"
      : cn("border-transparent", SOFT_SURFACE[tone], safeHref && SOFT_LINK_HOVER[tone]),
    className,
  );

  // One leading glyph, inside the lead pill: the announcement reads as a single chip
  // instead of an icon floating between the badge and the title.
  const leadIcon = icon ? <Icon name={icon} size="xs" tone="inherit" className="shrink-0" /> : null;

  const inner = (
    <>
      {variant === "surface" ? (
        <Badge size="sm" tone={tone} variant="soft" className="gap-1">
          {leadIcon}
          {lead}
        </Badge>
      ) : (
        <span
          data-slot="announcement-badge-lead"
          className="inline-flex h-(--size-step-5) shrink-0 items-center gap-1 rounded-badge bg-background-raised px-2 text-2xs font-medium text-foreground"
        >
          {leadIcon}
          {lead}
        </span>
      )}
      <span data-slot="announcement-badge-title" className="min-w-0 truncate">
        {title}
      </span>
      {safeHref ? <Icon as={ChevronRight} size="xs" tone={variant === "surface" ? "tertiary" : undefined} className="shrink-0 rtl:rotate-180" /> : null}
    </>
  );

  if (safeHref) {
    return (
      <AriaLink
        {...(props as Omit<AriaLinkProps, "children" | "className" | "style" | "href">)}
        ref={ref as Ref<HTMLAnchorElement>}
        href={safeHref}
        data-slot="announcement-badge"
        data-variant={variant}
        data-tone={tone}
        className={classes}
      >
        {inner}
      </AriaLink>
    );
  }

  return (
    <span
      {...(props as HTMLAttributes<HTMLSpanElement>)}
      ref={ref as Ref<HTMLSpanElement>}
      data-slot="announcement-badge"
      data-variant={variant}
      data-tone={tone}
      className={classes}
    >
      {inner}
    </span>
  );
}

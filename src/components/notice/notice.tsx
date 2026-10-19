"use client";

import { CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "../button/button";
import { Icon } from "../icon/icon";

/** Semantic intent for a compact regional notice. */
export type NoticeTone = "neutral" | "info" | "success" | "warning" | "danger";

const TONES = {
  neutral: { classes: "bg-background-canvas text-foreground-secondary", icon: Info, iconTone: "tertiary" },
  info: { classes: "bg-info-subtle text-info", icon: Info, iconTone: "info" },
  success: { classes: "bg-success-subtle text-success", icon: CircleCheck, iconTone: "success" },
  warning: { classes: "bg-warning-subtle text-warning", icon: TriangleAlert, iconTone: "warning" },
  danger: { classes: "bg-destructive-subtle text-destructive", icon: OctagonAlert, iconTone: "danger" },
} as const;

/** A short notice and optional action, without a separate title/body hierarchy. */
export interface NoticeProps extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  ref?: Ref<HTMLDivElement>;
  tone?: NoticeTone;
  action?: { label: string; onPress?: ButtonProps["onPress"]; href?: string };
}

/**
 * A quiet icon-and-text notice for a record rail or inline exception, with an
 * optional action. Text wraps at narrow widths instead of clipping.
 * Use Callout for supporting detail or disclosure, Toast for transient feedback.
 */
export function Notice({ tone = "neutral", action, children, className, ref, ...props }: NoticeProps) {
  const treatment = TONES[tone];
  const actionable = action?.onPress != null || Boolean(action?.href);
  const content = <>
    <Icon as={treatment.icon} size="sm" tone={treatment.iconTone} className="shrink-0" />
    <span className="min-w-0 flex-1 text-left">{children}</span>
    {actionable ? <span className="shrink-0 font-medium">{action!.label}</span> : null}
  </>;
  return <div {...props} ref={ref} role={tone === "danger" ? "alert" : "status"} data-slot="notice" data-tone={tone} className={cn("min-w-0 rounded-control text-xs", treatment.classes, !actionable && "flex items-center gap-2 px-2 py-1.5", className)}>
    {actionable ? <Button variant="ghost" size="xs" aria-label={action!.label} href={action!.href} onPress={action!.onPress}
      className="h-auto w-full min-w-0 justify-start gap-2 rounded-control px-2 py-1.5 text-current whitespace-normal hover:bg-background-hover active:bg-background-active">{content}</Button> : content}
  </div>;
}

"use client";

import { CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "../button/button";
import { Icon } from "../icon/icon";

/** Semantic intent for a compact regional notice. */
export type NoticeTone = "neutral" | "primary" | "info" | "success" | "warning" | "danger";

const TONES = {
  primary: { classes: "bg-primary-subtle text-primary-text", icon: Info, iconTone: "primary" },
  neutral: { classes: "bg-background-canvas text-foreground-secondary", icon: Info, iconTone: "tertiary" },
  info: { classes: "bg-info-subtle text-info", icon: Info, iconTone: "info" },
  success: { classes: "bg-success-subtle text-success", icon: CircleCheck, iconTone: "success" },
  warning: { classes: "bg-warning-subtle text-warning", icon: TriangleAlert, iconTone: "warning" },
  danger: { classes: "bg-destructive-subtle text-destructive", icon: OctagonAlert, iconTone: "danger" },
} as const;

/** A short notice and optional action, without a separate title/body hierarchy. */
export interface NoticeProps extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  ref?: Ref<HTMLDivElement>;
  /** Semantic colour treatment for the notice; choose it to convey status or action intent. */
  tone?: NoticeTone;
  /** Action control displayed by notice; provide it when users can act on the shown state. */
  action?: { label: string; onPress?: ButtonProps["onPress"]; href?: string; autoFocus?: boolean; variant?: ButtonProps["variant"] };
  /** Separate the action from the status text (e.g. Undo, Retry); default keeps the whole notice clickable. */
  actionLayout?: "surface" | "separate";
  /** Controls whether the notice icon is shown or enabled; set it when that state applies. */
  showIcon?: boolean;
}

/**
 * A quiet icon-and-text notice for a record rail or inline exception, with an
 * optional action. Text wraps at narrow widths instead of clipping.
 * Use Callout for supporting detail or disclosure, Toast for transient feedback.
 */
export function Notice({ tone = "neutral", action, actionLayout = "surface", showIcon = true, children, className, ref, ...props }: NoticeProps) {
  const treatment = TONES[tone];
  const actionable = action?.onPress != null || Boolean(action?.href);
  const content = <>
    {showIcon ? <Icon as={treatment.icon} size="sm" tone={treatment.iconTone} className="shrink-0" /> : null}
    <span className="min-w-0 flex-1 text-start">{children}</span>
    {actionable ? <span className="shrink-0 font-medium">{action!.label}</span> : null}
  </>;
  return <div {...props} ref={ref} role={tone === "danger" ? "alert" : "status"} data-slot="notice" data-tone={tone} className={cn("min-w-0 rounded-control text-xs", treatment.classes, (!actionable || actionLayout === "separate") && "flex flex-wrap items-center gap-2 px-3 py-2", className)}>
    {actionable && actionLayout === "separate" ? <>{showIcon ? <Icon as={treatment.icon} size="sm" tone={treatment.iconTone} /> : null}<span className="min-w-0 flex-1 text-body">{children}</span><Button size="sm" variant={action!.variant ?? "secondary"} autoFocus={action!.autoFocus} onPress={action!.onPress} href={action!.href}>{action!.label}</Button></> : actionable ? <Button variant="ghost" size="xs" aria-label={action!.label} href={action!.href} onPress={action!.onPress}
      className="h-auto w-full min-w-0 justify-start gap-2 rounded-control px-2 py-1.5 text-current whitespace-normal hover:bg-background-hover active:bg-background-active">{content}</Button> : content}
  </div>;
}

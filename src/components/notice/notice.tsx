"use client";

import { ArrowRight, CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";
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

/** Page-level treatment per tone: soft border, a tone accent at the inline start, and a filled icon circle. */
const STRONG_TONES = {
  primary: { surface: "border-primary/25 border-s-primary bg-primary-subtle", circle: "bg-primary text-primary-foreground" },
  neutral: { surface: "border-border-subtle border-s-foreground-tertiary bg-background-canvas", circle: "bg-foreground-secondary text-background" },
  info: { surface: "border-info/25 border-s-info bg-info-subtle", circle: "bg-info text-info-foreground" },
  success: { surface: "border-success/25 border-s-success bg-success-subtle", circle: "bg-success text-success-foreground" },
  warning: { surface: "border-warning/25 border-s-warning bg-warning-subtle", circle: "bg-warning text-warning-foreground" },
  danger: { surface: "border-destructive/25 border-s-destructive bg-destructive-subtle", circle: "bg-destructive text-destructive-foreground" },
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
  /** `quiet` (default) is the small inline strip for record rails; `strong` is one page-level notice that asks for an action: a bordered card with a tone accent, a filled icon circle and a real action button (always separate, whatever `actionLayout` says). */
  emphasis?: "quiet" | "strong";
}

/**
 * A quiet icon-and-text notice for a record rail or inline exception, with an
 * optional action. Text wraps at narrow widths instead of clipping.
 * Use Callout for supporting detail or disclosure, Toast for transient feedback.
 */
export function Notice({ tone = "neutral", action, actionLayout = "surface", showIcon = true, emphasis = "quiet", children, className, ref, ...props }: NoticeProps) {
  const treatment = TONES[tone];
  const role = tone === "danger" ? "alert" : "status";
  if (emphasis === "strong") {
    const strong = STRONG_TONES[tone];
    return <div {...props} ref={ref} role={role} data-slot="notice" data-tone={tone} data-emphasis="strong" className={cn("@container/notice flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 rounded-card border border-s-4 px-4 py-3 text-body text-foreground", strong.surface, className)}>
      {showIcon ? <span data-part="notice-icon" className={cn("flex size-(--size-step-8) shrink-0 items-center justify-center rounded-full", strong.circle)}><Icon as={treatment.icon} size="md" tone="inherit" /></span> : null}
      <span data-part="notice-text" className="flex min-h-(--size-step-8) min-w-0 grow-100 basis-48 items-center text-start">{children}</span>
      {action ? <span data-part="notice-action" className="flex shrink-0 grow justify-end @max-sm/notice:basis-full"><Button size="sm" variant={action.variant ?? "secondary"} autoFocus={action.autoFocus} onPress={action.onPress} href={action.href}>{action.label}<Icon as={ArrowRight} size="sm" tone="inherit" className="rtl:-scale-x-100" /></Button></span> : null}
    </div>;
  }
  const actionable = action?.onPress != null || Boolean(action?.href);
  const content = <>
    {showIcon ? <Icon as={treatment.icon} size="sm" tone={treatment.iconTone} className="shrink-0" /> : null}
    <span className="min-w-0 flex-1 text-start">{children}</span>
    {actionable ? <span className="shrink-0 font-medium">{action!.label}</span> : null}
  </>;
  return <div {...props} ref={ref} role={role} data-slot="notice" data-tone={tone} data-emphasis="quiet" className={cn("min-w-0 rounded-control text-xs", treatment.classes, (!actionable || actionLayout === "separate") && "flex flex-wrap items-center gap-2 px-3 py-2", className)}>
    {actionable && actionLayout === "separate" ? <>{showIcon ? <Icon as={treatment.icon} size="sm" tone={treatment.iconTone} /> : null}<span className="min-w-0 flex-1 text-body">{children}</span><Button size="sm" variant={action!.variant ?? "secondary"} autoFocus={action!.autoFocus} onPress={action!.onPress} href={action!.href}>{action!.label}</Button></> : actionable ? <Button variant="ghost" size="xs" aria-label={action!.label} href={action!.href} onPress={action!.onPress}
      className={cn("h-auto w-full min-w-0 justify-start gap-2 rounded-control px-2 py-1.5 text-current whitespace-normal", interactiveMotion, "hover:bg-background-hover active:bg-background-active")}>{content}</Button> : content}
  </div>;
}

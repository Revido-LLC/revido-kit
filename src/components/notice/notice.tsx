"use client";

import { ArrowRight } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { cardSurface, interactiveMotion } from "../../lib/surface-styles";
import { toneIcon } from "../../lib/tone-icon";
import { Button, type ButtonProps } from "../button/button";
import { Icon } from "../icon/icon";
import { IconTile } from "../icon/icon-tile";

/** Semantic intent for a compact regional notice. */
export type NoticeTone = "neutral" | "primary" | "info" | "success" | "warning" | "danger";

const TONES = {
  primary: { classes: "bg-primary-subtle text-primary-text", iconTone: "primary" },
  neutral: { classes: "bg-background-canvas text-foreground-secondary", iconTone: "tertiary" },
  info: { classes: "bg-info-subtle text-info", iconTone: "info" },
  success: { classes: "bg-success-subtle text-success", iconTone: "success" },
  warning: { classes: "bg-warning-subtle text-warning", iconTone: "warning" },
  danger: { classes: "bg-destructive-subtle text-destructive", iconTone: "danger" },
} as const;

/** A short notice and optional action, without a separate title/body hierarchy. */
export interface NoticeProps extends Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  ref?: Ref<HTMLDivElement>;
  /** Colour and icon by meaning. */
  tone?: NoticeTone;
  /** Button or link beside the text. */
  action?: { label: string; onPress?: ButtonProps["onPress"]; href?: string; autoFocus?: boolean; variant?: ButtonProps["variant"] };
  /** Separate the action from the status text (e.g. Undo, Retry); default keeps the whole notice clickable. */
  actionLayout?: "surface" | "separate";
  /** Shows the tone's icon. @default true */
  showIcon?: boolean;
  /** `quiet` (default) is the small inline strip for record rails; `strong` is one page-level notice that asks for an action: a Card with the icon tile of the tone, like Callout, and a real action button (always separate, whatever `actionLayout` says). */
  emphasis?: "quiet" | "strong";
}

/**
 * A quiet icon-and-text notice for a record rail or inline exception, with an
 * optional action. Text wraps at narrow widths instead of clipping.
 * Use Callout for supporting detail or disclosure, Toast for transient feedback.
 */
export function Notice({ tone = "neutral", action, actionLayout = "surface", showIcon = true, emphasis = "quiet", children, className, ref, ...props }: NoticeProps) {
  const treatment = { ...TONES[tone], icon: toneIcon[tone] };
  const role = tone === "danger" ? "alert" : "status";
  if (emphasis === "strong") {
    return <div {...props} ref={ref} role={role} data-slot="notice" data-tone={tone} data-emphasis="strong" className={cn("@container/notice flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 p-4 text-body text-foreground", cardSurface, className)}>
      {showIcon ? <IconTile data-part="notice-icon" as={treatment.icon} tone={tone === "neutral" ? "secondary" : tone} /> : null}
      <span data-part="notice-text" className="flex min-h-(--size-step-8) min-w-0 grow-100 basis-48 items-center text-start">{children}</span>
      {action ? <span data-part="notice-action" className="flex min-h-(--size-step-8) shrink-0 grow items-center justify-end @max-sm/notice:basis-full"><Button size="sm" variant={action.variant ?? "outline"} autoFocus={action.autoFocus} onPress={action.onPress} href={action.href}>{action.label}<Icon as={ArrowRight} size="sm" tone="inherit" className="rtl:-scale-x-100" /></Button></span> : null}
    </div>;
  }
  const actionable = action?.onPress != null || Boolean(action?.href);
  const content = <>
    {showIcon ? <Icon as={treatment.icon} size="sm" tone={treatment.iconTone} className="shrink-0" /> : null}
    <span className="min-w-0 flex-1 text-start">{children}</span>
    {actionable ? <span className="shrink-0 font-medium">{action!.label}</span> : null}
  </>;
  return <div {...props} ref={ref} role={role} data-slot="notice" data-tone={tone} data-emphasis="quiet" className={cn("min-w-0 rounded-control text-xs", treatment.classes, (!actionable || actionLayout === "separate") && "flex flex-wrap items-center gap-2 px-3 py-2", className)}>
    {actionable && actionLayout === "separate" ? <>{showIcon ? <Icon as={treatment.icon} size="sm" tone={treatment.iconTone} /> : null}<span className="min-w-0 flex-1 text-body">{children}</span><Button size="sm" variant={action!.variant ?? "outline"} autoFocus={action!.autoFocus} onPress={action!.onPress} href={action!.href}>{action!.label}</Button></> : actionable ? <Button variant="ghost" size="xs" height="content" aria-label={action!.label} href={action!.href} onPress={action!.onPress}
      className={cn("w-full gap-2 px-2 py-1.5 text-current", interactiveMotion, "hover:bg-background-hover hover:text-foreground active:bg-background-active")}>{content}</Button> : content}
  </div>;
}

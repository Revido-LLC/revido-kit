"use client";

import { CircleCheck, CircleHelp, Info, OctagonAlert, TriangleAlert, type LucideIcon } from "lucide-react";
import { useState, type HTMLAttributes, type Ref } from "react";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";
import { Icon } from "../icon/icon";
import { Tooltip } from "../tooltip/tooltip";
import { Button } from "../button/button";

/** Semantic intent for status text inside captions and small summaries. */
export type InlineStatusTone = "neutral" | "primary" | "success" | "warning" | "danger" | "info";
const TONES = {
  neutral: { classes: "text-foreground-tertiary", icon: CircleHelp, iconTone: "tertiary" },
  primary: { classes: "text-primary-text", icon: Info, iconTone: "primary" },
  success: { classes: "text-success", icon: CircleCheck, iconTone: "success" },
  warning: { classes: "text-warning", icon: TriangleAlert, iconTone: "warning" },
  danger: { classes: "text-destructive", icon: OctagonAlert, iconTone: "danger" },
  info: { classes: "text-info", icon: Info, iconTone: "info" },
} as const;

/** Caption status, with optional focusable source detail. */
export interface InlineStatusProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
  /** Semantic colour treatment for the inline status; choose it to convey status or action intent. */
  tone?: InlineStatusTone;
  /** Icon shown by inline status; choose it when the item needs a recognizable visual cue. */
  icon?: LucideIcon;
  /** Accessible explanatory tooltip for inline status; provide it when its label alone is unclear. */
  tooltip?: string;
}

/**
 * Small tone-and-icon text without badge chrome, for Meter captions and rail
 * context. Tooltip detail is available on hover and keyboard focus.
 * Use Badge for a standalone category, Notice for a problem requiring attention.
 */
export function InlineStatus({ tone = "neutral", icon, tooltip, children, className, ref, ...props }: InlineStatusProps) {
  const [isOpen, setOpen] = useState(false);
  const treatment = TONES[tone];
  const status = <span {...props} ref={ref} data-slot="inline-status" data-tone={tone} className={cn("inline-flex min-w-0 items-start gap-1 rounded-sm text-2xs outline-none focus-visible:ring-3 focus-visible:ring-ring/35", treatment.classes, className)}>
    {/* The icon centres on the first line of text, also when the text wraps to more lines. */}
    <span data-slot="inline-status-icon" className="flex h-lh shrink-0 items-center"><Icon as={icon ?? treatment.icon} size="xs" tone={treatment.iconTone} /></span>{children}
  </span>;
  return tooltip ? <Tooltip content={tooltip} isOpen={isOpen} onOpenChange={setOpen}><Button variant="ghost" size="xs" onPress={() => setOpen(!isOpen)} className={cn("h-auto min-w-0 rounded-control px-1 py-0.5 font-normal", interactiveMotion, "hover:bg-background-hover active:bg-background-active", isOpen && "bg-background-selected hover:bg-background-selected")}>{status}</Button></Tooltip> : status;
}

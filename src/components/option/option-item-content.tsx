"use client";

import { Check, ChevronRight, Minus, OctagonAlert } from "lucide-react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { KeyboardContext, Text, useContextProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { CountryFlag } from "../country-flag/country-flag";
import { Icon, type IconTone } from "../icon/icon";
import type { IconName } from "../icon/icon-registry";
import { Kbd } from "../kbd/kbd";
import { StatusIcon } from "../status-icon/status-icon";
import type { OptionLeading } from "./option";

const TONES: Record<IconTone, string> = {
  default: "text-foreground", secondary: "text-foreground-secondary", tertiary: "text-foreground-tertiary",
  primary: "text-primary-text", success: "text-success", warning: "text-warning", danger: "text-destructive", info: "text-info",
};

/** The Kit priority glyph family: increasing bars, an urgent alert, and no priority. */
export function PriorityIcon({ level }: {
  /** Priority level shown by priority icon; set it from the item priority. */
  level: Extract<OptionLeading, { kind: "priority" }>["level"] }) {
  const className = cn("size-(--size-step-4) shrink-0", level === "urgent" ? "text-destructive" : "text-foreground-tertiary");
  if (level === "urgent") return <span aria-hidden data-slot="priority-icon" data-level={level} className={className}><Icon as={OctagonAlert} tone="danger" /></span>;
  if (level === "none") return <span aria-hidden data-slot="priority-icon" data-level={level} className={className}><Icon as={Minus} tone="tertiary" /></span>;
  const bars = { low: 1, medium: 2, high: 3 }[level];
  return <svg aria-hidden data-slot="priority-icon" data-level={level} viewBox="0 0 16 16" className={className} fill="currentColor">
    {[5, 9, 13].map((height, index) => <rect key={height} x={2 + index * 5} y={15 - height} width="3" height={height} rx="0.5" opacity={index < bars ? 1 : 0.2} />)}
  </svg>;
}

/** The same decorative 16px leading box in lists, selected values and chips. */
export function OptionLeadingContent({ leading, inheritColor = false }: {
  /** Content placed before the main label in option leading content; use it for an icon, avatar or other identifier. */
  leading?: OptionLeading;
  /** Use the surrounding text colour in option leading content; enable it when the leading icon should follow its parent. */
  inheritColor?: boolean }) {
  if (!leading) return null;
  let visual: ReactNode;
  switch (leading.kind) {
    case "icon": {
      const tone = leading.tone ?? "tertiary";
      visual = typeof leading.icon === "string"
        ? <Icon name={leading.icon as IconName} tone={tone} className={inheritColor ? "text-inherit" : undefined} />
        : <span className={cn("contents", inheritColor ? "text-inherit" : TONES[tone])}>{leading.icon}</span>;
      break;
    }
    case "status": visual = <StatusIcon category={leading.category} color={leading.color} progress={leading.progress} size={16} />; break;
    case "avatar": visual = <Avatar size="xs" name={leading.name} src={leading.src} shape={leading.shape} aria-hidden />; break;
    case "color": visual = <span data-slot="option-color" className="size-(--size-step-3) rounded-sm border border-border-subtle bg-(--option-color)" style={{ "--option-color": leading.color } as CSSProperties} />; break;
    case "priority": visual = <PriorityIcon level={leading.level} />; break;
    case "flag": visual = <CountryFlag country={leading.country} />; break;
  }
  return <span aria-hidden data-slot="option-leading" data-kind={leading.kind} className={cn("flex size-(--size-step-4) shrink-0 items-center justify-center", leading.kind !== "flag" && "[&_svg]:size-(--size-step-4)")}>{visual}</span>;
}

function OptionShortcut({ shortcut }: { shortcut: string }) {
  const ref = useRef<HTMLElement>(null);
  const [props, mergedRef] = useContextProps({ children: shortcut }, ref, KeyboardContext);
  return <Kbd {...props} ref={mergedRef} data-slot="option-shortcut" className="" />;
}

export interface OptionItemContentProps {
  /** Accessible name for the option item content; provide it when the control needs a clear label. */
  label: ReactNode;
  /** Supporting description below the command item title; provide it when the title needs context. */
  description?: ReactNode;
  /** Neutral role/category chip, shown beside the name in lists only. */
  meta?: string;
  /** Content placed before the main label in command item; use it for an icon, avatar or other identifier. */
  leading?: OptionLeading;
  /** Keyboard shortcut displayed by option item content; set it when the same action also has a registered shortcut. */
  shortcut?: string;
  /** Explain why the command item cannot be used; provide it when disabling an available-looking action. */
  disabledReason?: string;
  /** Semantic colour treatment for the command item; choose it to convey status or action intent. */
  tone?: "default" | "danger";
  /** Single or multiple selection treatment for command item; set it to match the owning picker. */
  selectionMode?: "none" | "single" | "multiple";
  /** Controlled selected for the command item; provide it when the application owns this state. */
  isSelected?: boolean;
  /** Closed controls omit description, shortcut and selection chrome. */
  presentation?: "list" | "value";
  /** RAC list primitives associate Text slots with their accessible labels. */
  textSlots?: boolean;
  /** Layout classes for the label in option item content; use them only when the parent layout requires placement. */
  labelClassName?: string;
  /** ID of supporting description text for option item content; provide it to connect the option to accessible help. */
  descriptionId?: string;
  /** Text for the hide control in the option item content; customize it for the surrounding action. */
  hideLabel?: boolean;
  /** Match a selected control's foreground instead of the icon's default muted tone. */
  inheritIconColor?: boolean;
  /** Controls whether the option item content submenu is shown or enabled; set it when that state applies. */
  hasSubmenu?: boolean;
  /** Content placed after the main label in command item; use it for metadata or a secondary control. */
  trailing?: ReactNode;
}

/**
 * Shared option row anatomy. Interactive parents own focus and selection;
 * this renderer owns all leading, label, shortcut and selection metrics.
 * Custom lists can use textSlots for React Aria or ordinary spans otherwise.
 */
export function OptionItemContent({
  label, description, meta, leading, shortcut, disabledReason, tone = "default", selectionMode = "none", isSelected = false,
  presentation = "list", textSlots = false, labelClassName, descriptionId, hideLabel = false, hasSubmenu, trailing, inheritIconColor,
}: OptionItemContentProps) {
  const list = presentation === "list";
  const Label = textSlots ? Text : "span";
  const multi = list && selectionMode === "multiple";
  const selection = (mode: "single" | "multiple") => (
    <span aria-hidden data-slot="option-selection" data-mode={mode} className={cn(
      "flex size-(--size-step-4) shrink-0 items-center justify-center",
      mode === "multiple" ? "rounded-sm border" : "text-primary-text",
      mode === "multiple" && (isSelected ? "border-primary bg-primary text-primary-foreground" : "border-input"),
    )}>
      {isSelected ? <Check className={mode === "multiple" ? "size-(--size-step-3)" : "size-(--size-step-4)"} /> : null}
    </span>
  );
  const twoLines = list && (description != null || disabledReason != null);
  return <span data-slot="option-item-content" data-tone={tone} className={cn("flex min-w-0 flex-1 gap-2 text-start", twoLines ? "items-start [&>[data-slot=option-leading]]:h-(--size-step-5) [&>[data-slot=option-selection]]:h-(--size-step-5)" : "items-center", tone === "danger" && "text-destructive")}>
    {multi ? selection("multiple") : null}
    <OptionLeadingContent leading={leading} inheritColor={inheritIconColor} />
    {!hideLabel ? <span data-slot="option-text" className="flex min-w-0 flex-1 flex-col">
      <span className="flex min-w-0 items-center gap-2">
        <Label {...(textSlots ? { slot: "label" } : {})} data-slot="option-label" className={cn("min-w-0 truncate", hideLabel && "sr-only", labelClassName)}>{hideLabel ? null : label}</Label>
        {list && meta ? <Badge aria-hidden variant="soft" tone="neutral" size="sm" className="max-w-(--size-step-24) min-w-0 shrink truncate">{meta}</Badge> : null}
      </span>
      {list && (description || disabledReason || meta) ? <Label {...(textSlots ? { slot: "description" } : {})} data-slot="option-description" id={descriptionId} className="flex min-w-0 flex-col truncate text-xs text-foreground-tertiary">
        {description ? <><span className="truncate text-foreground-tertiary">{description}</span>{" "}</> : null}
        {disabledReason ? <><span className="truncate">{disabledReason}</span>{" "}</> : null}
        {meta ? <span className="sr-only">{meta}</span> : null}
      </Label> : null}
    </span> : null}
    {list && shortcut ? <OptionShortcut shortcut={shortcut} /> : null}
    {list ? trailing : null}
    {list && selectionMode === "single" ? selection("single") : null}
    {hasSubmenu ? <ChevronRight aria-hidden className="size-(--size-step-4) shrink-0 text-foreground-tertiary rtl:rotate-180" /> : null}
  </span>;
}

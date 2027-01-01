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
import { isOptionLeading, type LeadingVisual, type OptionLeading } from "./option";

const TONES: Record<IconTone, string> = {
  default: "text-foreground", secondary: "text-foreground-secondary", tertiary: "text-foreground-tertiary",
  primary: "text-primary-text", success: "text-success", warning: "text-warning", danger: "text-destructive", info: "text-info",
};

/** The Kit priority glyph family: increasing bars, an urgent alert, and no priority. */
export function PriorityIcon({ level }: {
  /** Priority to show. */
  level: Extract<OptionLeading, { kind: "priority" }>["level"] }) {
  const className = cn("size-(--size-step-4) shrink-0", level === "urgent" ? "text-destructive" : "text-foreground-tertiary");
  if (level === "urgent") return <span aria-hidden data-slot="priority-icon" data-level={level} className={className}><Icon as={OctagonAlert} tone="danger" /></span>;
  if (level === "none") return <span aria-hidden data-slot="priority-icon" data-level={level} className={className}><Icon as={Minus} tone="tertiary" /></span>;
  const bars = { low: 1, medium: 2, high: 3 }[level];
  return <svg aria-hidden data-slot="priority-icon" data-level={level} viewBox="0 0 16 16" className={className} fill="currentColor">
    {[5, 9, 13].map((height, index) => <rect key={height} x={2 + index * 5} y={15 - height} width="3" height={height} rx="0.5" opacity={index < bars ? 1 : 0.2} />)}
  </svg>;
}

/** 16px, so the text of every row starts on one line, and wider for an avatar that is larger: it would lie over the text. */
const LEADING_BOX = "flex size-(--size-step-4) min-w-(--size-step-4) shrink-0 items-center justify-center has-[[data-slot=avatar]]:w-auto";

/** The same decorative 16px leading box in lists, selected values and chips. */
export function OptionLeadingContent({ leading, inheritColor = false }: {
  /** Icon, avatar, status or other visual. An element of your own, such as an `Avatar`, keeps its size. */
  leading?: LeadingVisual;
  /** Use the surrounding text colour. */
  inheritColor?: boolean }) {
  if (!leading) return null;
  if (!isOptionLeading(leading)) return <span aria-hidden data-slot="option-leading" data-kind="element" className={cn(LEADING_BOX, "w-auto [&>svg]:size-(--size-step-4) [&>svg]:text-foreground-tertiary")}>{leading}</span>;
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
  return <span aria-hidden data-slot="option-leading" data-kind={leading.kind} className={cn(LEADING_BOX, leading.kind !== "flag" && "[&_svg]:size-(--size-step-4)")}>{visual}</span>;
}

function OptionShortcut({ shortcut }: { shortcut: string }) {
  const ref = useRef<HTMLElement>(null);
  const [props, mergedRef] = useContextProps({ children: shortcut }, ref, KeyboardContext);
  return <Kbd {...props} ref={mergedRef} data-slot="option-shortcut" className="" />;
}

/** Decorative check of a chosen row; the row itself reports its selection. Internal. */
export function OptionSelectionMark({ mode, isSelected }: { mode: "single" | "multiple"; isSelected: boolean }) {
  return (
    <span aria-hidden data-slot="option-selection" data-mode={mode} className={cn(
      "flex size-(--size-step-4) shrink-0 items-center justify-center",
      mode === "multiple" ? "rounded-sm border" : "text-primary-text",
      mode === "multiple" && (isSelected ? "border-primary bg-primary text-primary-foreground" : "border-input"),
    )}>
      {isSelected ? <Check className={mode === "multiple" ? "size-(--size-step-3)" : "size-(--size-step-4)"} /> : null}
    </span>
  );
}

export interface OptionItemContentProps {
  /** Text of the option. */
  label: ReactNode;
  /** Supporting line below the text. */
  description?: ReactNode;
  /** Neutral role/category chip, shown beside the name in lists only. */
  meta?: string;
  /** Icon, avatar, status or other visual before the text. An element of your own, such as an `Avatar`, keeps its size. */
  leading?: LeadingVisual;
  /** Shows a keyboard shortcut; the app registers the shortcut itself. */
  shortcut?: string;
  /** Why the option cannot be chosen; shown below the text. */
  disabledReason?: string;
  /** Colour by intent: `danger` for a destructive action. */
  tone?: "default" | "danger";
  /** Selection mark that matches the owning picker. */
  selectionMode?: "none" | "single" | "multiple";
  /** Shows the option as selected. */
  isSelected?: boolean;
  /** Closed controls omit description, shortcut and selection chrome. */
  presentation?: "list" | "value";
  /** RAC list primitives associate Text slots with their accessible labels. */
  textSlots?: boolean;
  /** Placement classes for the label. */
  labelClassName?: string;
  /** Element id of the description, for `aria-describedby`. */
  descriptionId?: string;
  /** Leaves the text out, for an icon-only control that has its own accessible name. */
  hideLabel?: boolean;
  /** Match a selected control's foreground instead of the icon's default muted tone. */
  inheritIconColor?: boolean;
  /** Shows the arrow of an item that opens a submenu. */
  hasSubmenu?: boolean;
  /** Metadata or a control after the text. */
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
  const twoLines = list && (description != null || disabledReason != null);
  return <span data-slot="option-item-content" data-tone={tone} className={cn("flex min-w-0 flex-1 gap-2 text-start", twoLines ? "items-start [&>[data-slot=option-leading]]:h-(--size-step-5) [&>[data-slot=option-selection]]:h-(--size-step-5)" : "items-center", tone === "danger" && "text-destructive")}>
    {multi ? <OptionSelectionMark mode="multiple" isSelected={isSelected} /> : null}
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
    {list && selectionMode === "single" ? <OptionSelectionMark mode="single" isSelected={isSelected} /> : null}
    {/* `rtl:` also answers to a right-to-left page around a left-to-right menu. */}
    {hasSubmenu ? <ChevronRight aria-hidden className="size-(--size-step-4) shrink-0 text-foreground-tertiary rtl:rotate-180 [&:dir(ltr)]:rotate-0" /> : null}
  </span>;
}

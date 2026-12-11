"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { ChevronDown, CircleCheck, Info, OctagonAlert, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { Children, Fragment, isValidElement, useId, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";

/** Semantic intent for an inline regional message. */
export type CalloutTone = "neutral" | "info" | "success" | "warning" | "danger";

const TONES = {
  neutral: { classes: "border-border-subtle bg-background-canvas", icon: Info, iconTone: "tertiary" },
  info: { classes: "border-info/20 bg-info-subtle", icon: Info, iconTone: "info" },
  success: { classes: "border-success/20 bg-success-subtle", icon: CircleCheck, iconTone: "success" },
  warning: { classes: "border-warning/20 bg-warning-subtle", icon: TriangleAlert, iconTone: "warning" },
  danger: { classes: "border-destructive/20 bg-destructive-subtle", icon: OctagonAlert, iconTone: "danger" },
} as const;

/** Header arrangement: `stack` (default) or a one-line `banner`. */
export type CalloutLayout = "stack" | "banner";

/** Props for a regional message; tone owns its announcement urgency. */
export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  ref?: Ref<HTMLDivElement>;
  /** Semantic colour treatment for the callout; choose it to convey status or action intent. */
  tone?: CalloutTone;
  /** Override the tone's glyph, or pass null for a quiet message. */
  icon?: LucideIcon | null;
  /** Visible title of the callout; provide it when the item needs a named heading. */
  title?: ReactNode;
  /** Supporting description below the callout title; provide it when the title needs context. */
  description?: ReactNode;
  /** Kit Buttons, ordered secondary first and primary last. */
  actions?: ReactNode;
  /** Handle dismiss from the callout; provide it when the application needs to respond to that interaction. */
  onDismiss?: () => void;
  /** Accessible name of the dismiss button. Pass a translation for non-English UIs. @default "Dismiss message" */
  dismissLabel?: string;
  /** Collapse long supporting content into a single header. */
  collapsible?: boolean;
  /** Accessible name of the disclosure button while the details are hidden (it expands them). Pass a translation for non-English UIs. @default "Show details" */
  expandLabel?: string;
  /** Accessible name of the disclosure button while the details are shown (it collapses them). Pass a translation for non-English UIs. @default "Hide details" */
  collapseLabel?: string;
  /** Initial uncontrolled expanded for the callout; use it when the application does not control subsequent changes. */
  defaultExpanded?: boolean;
  /** Controlled expanded for the callout; provide it when the application owns this state. */
  isExpanded?: boolean;
  /** Receive expanded changes from the callout; use it to synchronize controlled state. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Viewer-scoped key supplied by the app; storage denial never blocks disclosure. */
  persistenceKey?: string;
  /** Header content beside the title: progress, compact chips, or other concise context. */
  summary?: ReactNode | ((state: { isExpanded: boolean; setExpanded: (expanded: boolean) => void }) => ReactNode);
  /** Row spacing for the callout; use compact in dense lists and default or comfortable where space allows. */
  density?: "default" | "compact";
  /**
   * `stack` (default): the title takes the free width and the details sit below the whole header.
   * `banner`: one centred row for page-level notices: icon, title and summary together at the start,
   * actions and the details/dismiss buttons grouped at the end, details aligned with the title.
   * @default "stack"
   */
  layout?: CalloutLayout;
}

/** True for content that renders no DOM: nothing, booleans, "", or (nested) fragments and arrays of those. */
function rendersNothing(node: ReactNode): boolean {
  if (node == null || typeof node === "boolean" || node === "") return true;
  if (Array.isArray(node)) return node.every(rendersNothing);
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) return Children.toArray(node.props.children).every(rendersNothing);
  return false;
}

/**
 * Inline context, feedback or a recoverable problem within a region.
 * Use Checklist for readiness, Toaster for transient feedback and AlertDialog
 * when an explicit decision must interrupt the flow.
 */
export function Callout(props: CalloutProps) {
  // A changed viewer/set starts its own disclosure state; field readiness changes
  // within a set keep the viewer's current preference.
  return <CalloutRegion key={props.persistenceKey} {...props} />;
}

function CalloutRegion({ tone = "neutral", icon, title, description, children, actions, onDismiss, dismissLabel: dismissLabelMessageOverride, expandLabel: expandLabelMessageOverride, collapseLabel: collapseLabelMessageOverride, density = "default", layout = "stack", collapsible = false, defaultExpanded = false, isExpanded, onExpandedChange, persistenceKey, summary, className, ref, ...props }: CalloutProps) {
  const t = useKitMessages();
  const dismissLabel = dismissLabelMessageOverride === undefined ? t("Dismiss message") : dismissLabelMessageOverride;
  const expandLabel = expandLabelMessageOverride === undefined ? t("Show details") : expandLabelMessageOverride;
  const collapseLabel = collapseLabelMessageOverride === undefined ? t("Hide details") : collapseLabelMessageOverride;
  const titleId = useId();
  const panelId = useId();
  const [localExpanded, setLocalExpanded] = useState(() => {
    try {
      if (persistenceKey && typeof window !== "undefined") {
        const stored = window.localStorage.getItem(`kit:callout:${persistenceKey}`);
        if (stored !== null) return stored === "true";
      }
    } catch { /* Private browsing may deny storage; disclosure still works. */ }
    return defaultExpanded;
  });
  const expanded = isExpanded ?? localExpanded;
  function setExpanded(next: boolean) {
    setLocalExpanded(next);
    onExpandedChange?.(next);
    try {
      if (persistenceKey && typeof window !== "undefined") window.localStorage.setItem(`kit:callout:${persistenceKey}`, String(next));
    } catch { /* Persistence is a convenience, never a requirement. */ }
  }
  const treatment = TONES[tone];
  const glyph = icon === undefined ? treatment.icon : icon;
  // Without a title there is no heading row to hang the body under, so the whole body sits beside the icon.
  const inlineBody = !title && !collapsible;
  const headerSummary = typeof summary === "function" ? summary({ isExpanded: expanded, setExpanded }) : summary;
  const hasControls = Boolean(actions || collapsible || onDismiss);
  // Stack callouts with nothing to line the text up with (no actions, toggle, dismiss or summary) drop the
  // control-height rows, so the padding around the text is the same on all four sides.
  const plain = layout === "stack" && density !== "compact" && !hasControls && rendersNothing(headerSummary);
  const disclosure = collapsible ? <Button variant="ghost" size="icon-xs" aria-label={expanded ? collapseLabel : expandLabel} aria-expanded={expanded} aria-controls={panelId} onPress={() => setExpanded(!expanded)}><Icon as={ChevronDown} size="sm" className={cn("transition-transform", expanded && "rotate-180")} /></Button> : null;
  const dismiss = onDismiss ? <Button variant="ghost" size="icon-xs" aria-label={dismissLabel} onPress={onDismiss}><Icon as={X} size="sm" tone="tertiary" /></Button> : null;
  const inlineContent = inlineBody && (description || children) ? <>{description && children ? <div>{description}</div> : description}{children}</> : null;
  const panel = inlineBody ? null : <div id={panelId} data-slot="callout-panel" className={cn((layout === "banner" || plain) && "empty:hidden", plain && "pt-1", layout === "banner" && glyph && "ps-(--size-step-6)")}>
    {(!collapsible || expanded) && (description || children) ? <div className="min-w-0 flex flex-col gap-2">
      {description ? <div>{description}</div> : null}
      {children ? <div className={cn(collapsible && "border-t border-border-subtle pt-2")}>{children}</div> : null}
    </div> : null}
  </div>;
  return (
    <div
      ref={ref}
      role={tone === "danger" ? "alert" : "status"}
      aria-labelledby={title ? titleId : undefined}
      data-slot="callout"
      data-tone={tone}
      data-density={density}
      data-layout={layout}
      {...props}
      className={cn(
        "@container/callout min-w-0 rounded-card border text-body text-foreground-secondary",
        treatment.classes,
        // The page-surface neutral Badge fill matches a tinted surface; a hairline keeps its pill visible.
        tone !== "neutral" && "[&_[data-slot=badge][data-tone=neutral][data-variant=soft]]:border-border",
        layout === "banner"
          ? cn("flex flex-col", density === "compact" ? "gap-1.5 px-3 py-2" : "gap-2 px-4 py-3")
          : density === "compact" ? "px-3 py-1.5" : "p-4",
        className,
      )}
    >
      {layout === "banner" ? (
        <div data-slot="callout-header" className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {/* Icon, title and summary read as one statement; the lead claims basis-64 so a narrow callout
              wraps the controls below instead of squeezing the title. */}
          <div data-slot="callout-lead" className="flex min-h-control-height-sm min-w-0 grow basis-64 items-center gap-2">
            {glyph ? <span className="flex shrink-0 items-center"><Icon as={glyph} tone={treatment.iconTone} /></span> : null}
            {title ? <div id={titleId} className="min-w-0 break-words font-medium text-foreground">{title}</div> : null}
            {inlineContent ? <div className="flex min-w-0 flex-col gap-2 break-words">{inlineContent}</div> : null}
            {!rendersNothing(headerSummary) ? <div data-slot="callout-summary" className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1 empty:hidden">{headerSummary}</div> : null}
          </div>
          {hasControls ? (
            <div data-slot="callout-controls" className="flex min-h-control-height-sm max-w-full shrink-0 flex-wrap items-center justify-end gap-x-1 gap-y-1 @max-sm/callout:basis-full">
              {actions ? <div data-slot="callout-actions" className="flex max-w-full min-w-0 flex-wrap items-center justify-end gap-2">{actions}</div> : null}
              {disclosure}
              {dismiss}
            </div>
          ) : null}
        </div>
      ) : (
        <div data-slot="callout-header" className={cn("flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1", hasControls && "justify-between")}>
          {glyph ? <span className={cn("flex shrink-0 items-center", plain ? "h-(--size-step-5)" : "h-(--size-step-7)")}><Icon as={glyph} tone={treatment.iconTone} /></span> : null}
          {/* The title claims basis-32 before a summary or controls share its line, so in a narrow callout they
              wrap below instead of squeezing it to a few characters; min-w-0 still lets it shrink when alone. */}
          {title ? <div id={titleId} className={cn("min-w-0 grow basis-32 break-words font-medium text-foreground @sm/callout:min-w-(--size-step-40)", !plain && "py-1")}>{title}</div> : null}
          {inlineContent ? <div className={cn("min-w-0 grow basis-32 flex flex-col gap-2 break-words @sm/callout:min-w-(--size-step-40)", !plain && "py-1")}>{inlineContent}</div> : null}
          {/* empty:hidden covers a summary component that renders null at runtime. */}
          {!rendersNothing(headerSummary) ? <div data-slot="callout-summary" className="flex min-h-(--size-step-7) min-w-0 flex-wrap items-center gap-x-2 gap-y-1 empty:hidden">{headerSummary}</div> : null}
          {hasControls ? (
            <div data-slot="callout-controls" className={cn("flex min-h-(--size-step-7) max-w-full shrink-0 flex-wrap items-start justify-end gap-x-2 gap-y-1", actions && "@max-sm/callout:basis-full")}>
              {actions ? <div data-slot="callout-actions" className="flex min-h-(--size-step-7) max-w-full min-w-0 flex-wrap items-center justify-end gap-2">{actions}</div> : null}
              {disclosure ? <span className="flex h-(--size-step-7) items-center">{disclosure}</span> : null}
              {dismiss ? <span className="flex h-(--size-step-7) items-center">{dismiss}</span> : null}
            </div>
          ) : null}
        </div>
      )}
      {panel}
    </div>
  );
}

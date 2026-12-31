"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { ChevronDown, X, type LucideIcon } from "lucide-react";
import { Children, Fragment, isValidElement, useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { usePersistedExpanded } from "../../hooks/use-persisted-expanded";
import { cn } from "../../lib/cn";
import { toneIcon } from "../../lib/tone-icon";
import { Button } from "../button/button";
import { Card, CardTitle } from "../card/card";
import { Icon } from "../icon/icon";
import { IconTile } from "../icon/icon-tile";

/** Semantic intent for an inline regional message. */
export type CalloutTone = "neutral" | "info" | "success" | "warning" | "danger";

/** Header arrangement: `stack` (default) or a one-line `banner`. */
export type CalloutLayout = "stack" | "banner";

/** Props for a regional message; tone owns its announcement urgency. */
export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  ref?: Ref<HTMLDivElement>;
  /** Colour and icon by meaning. */
  tone?: CalloutTone;
  /** Override the tone's glyph, or pass null for a quiet message. */
  icon?: LucideIcon | null;
  /** Heading of the callout. */
  title?: ReactNode;
  /** Text below the title. */
  description?: ReactNode;
  /** Kit Buttons, ordered secondary first and primary last. They sit at the end of the row, and below the text in a narrow callout. */
  actions?: ReactNode;
  /** Shows a close button; called when it is pressed. */
  onDismiss?: () => void;
  /** Accessible name of the dismiss button. Pass a translation for non-English UIs. @default "Dismiss message" */
  dismissLabel?: string;
  /** Collapse long supporting content into a single header. */
  collapsible?: boolean;
  /** Accessible name of the disclosure button while the details are hidden (it expands them). Pass a translation for non-English UIs. @default "Show details" */
  expandLabel?: string;
  /** Accessible name of the disclosure button while the details are shown (it collapses them). Pass a translation for non-English UIs. @default "Hide details" */
  collapseLabel?: string;
  /** Starts expanded, when uncontrolled. */
  defaultExpanded?: boolean;
  /** Expanded state, when the app controls it. */
  isExpanded?: boolean;
  /** Called when it expands or collapses. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Viewer-scoped key supplied by the app; storage denial never blocks disclosure. */
  persistenceKey?: string;
  /** Header content beside the title: progress, compact chips, or other concise context. */
  summary?: ReactNode | ((state: { isExpanded: boolean; setExpanded: (expanded: boolean) => void }) => ReactNode);
  /** Row spacing for the callout; use compact in dense lists and default or comfortable where space allows. */
  density?: "default" | "compact";
  /**
   * `stack` (default): a message within a region; the title takes the free width.
   * `banner`: a page-level notice: title and summary together at the start and less room above and below.
   * In both, text and actions line up with the title and the details/dismiss buttons stay at the end of its line.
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
  const [expanded, setExpanded] = usePersistedExpanded({ storageKey: persistenceKey ? `kit:callout:${persistenceKey}` : undefined, defaultExpanded, isExpanded, onExpandedChange });
  const glyph = icon === undefined ? toneIcon[tone] : icon;
  const headerSummary = typeof summary === "function" ? summary({ isExpanded: expanded, setExpanded }) : summary;
  const hasBody = !(rendersNothing(description) && rendersNothing(children));
  const showsBody = hasBody && !collapsible;
  const banner = layout === "banner";
  const compact = density === "compact";
  /** Icon, actions and buttons are this high, so they share one centre line, with one line of text or with two. */
  const line = compact ? "min-h-(--size-step-7)" : "min-h-(--size-step-8)";
  /** One line of text stands in the middle of the icon; a title with text beside it is about as high as the icon. */
  const lineText = compact ? "py-[calc((var(--size-step-7)-1lh)/2)]" : "py-[calc((var(--size-step-8)-1lh)/2)]";
  const controls = Boolean(collapsible || onDismiss);
  const disclosure = collapsible ? <Button variant="ghost" size="icon-xs" aria-label={expanded ? collapseLabel : expandLabel} aria-expanded={expanded} aria-controls={panelId} onPress={() => setExpanded(!expanded)}><Icon as={ChevronDown} size="sm" className={cn("transition-transform", expanded && "rotate-180")} /></Button> : null;
  const dismiss = onDismiss ? <Button variant="ghost" size="icon-xs" aria-label={dismissLabel} onPress={onDismiss}><Icon as={X} size="sm" tone="tertiary" /></Button> : null;
  return (
    <Card
      ref={ref}
      padding={compact || banner ? "sm" : "md"}
      role={tone === "danger" ? "alert" : "status"}
      aria-labelledby={title ? titleId : undefined}
      data-slot="callout"
      data-tone={tone}
      data-density={density}
      data-layout={layout}
      {...props}
      className={cn("@container/callout min-w-0 text-body text-foreground-secondary", className)}
    >
      {/* Icon, message, actions, then the buttons of the callout itself. In a narrow place the actions wrap to a line of
          their own, where they share the full width; one short button stays beside the message. */}
      <div data-slot="callout-header" className={cn("flex min-w-0 flex-wrap items-start gap-y-3 @xl/callout:flex-nowrap", compact ? "gap-x-2" : "gap-x-3")}>
        {glyph ? <span className={cn("flex shrink-0 items-center", line)}><IconTile as={glyph} size={compact ? "sm" : "md"} tone={tone === "neutral" ? "secondary" : tone} /></span> : null}
        <div data-slot="callout-message" className={cn("flex min-w-0 flex-1 grow-[999] basis-40 flex-col", showsBody && title && "gap-0.5")}>
          {title || !rendersNothing(headerSummary) ? <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            {title ? <CardTitle id={titleId} className={cn("min-w-0 leading-normal", !banner && "grow basis-32", !showsBody && lineText)}>{title}</CardTitle> : null}
            {/* empty:hidden covers a summary component that renders null at runtime. */}
            {!rendersNothing(headerSummary) ? <div data-slot="callout-summary" className="flex min-w-0 @max-md/callout:basis-full flex-wrap items-center gap-x-2 gap-y-1 empty:hidden">{headerSummary}</div> : null}
          </div> : null}
          {showsBody ? <div data-slot="callout-body" className={cn("flex min-w-0 flex-col gap-2 break-words", !title && lineText)}>
            {rendersNothing(description) ? null : <div>{description}</div>}
            {children}
          </div> : null}
        </div>
        {actions ? <div data-slot="callout-actions" className={cn("flex max-w-full grow flex-wrap items-center justify-end gap-2 @xl/callout:shrink-0 @max-xl/callout:order-last", controls && "@max-xl/callout:basis-full", "@max-md/callout:[&>*]:grow", line)}>{actions}</div> : null}
        {disclosure || dismiss ? <div data-slot="callout-controls" className={cn("flex shrink-0 items-center gap-1", line)}>{disclosure}{dismiss}</div> : null}
      </div>
      {/* Under a title with its actions beside it the details start with the title. In a narrow callout they start at the edge, like the icon and the actions above them. */}
      {collapsible ? <div id={panelId} data-slot="callout-panel" className={cn("empty:hidden", glyph && (compact ? "@xl/callout:ps-(--size-step-8)" : "@xl/callout:ps-(--size-step-11)"))}>
        {expanded && hasBody ? <div className="flex min-w-0 flex-col gap-2">
          {rendersNothing(description) ? null : <div>{description}</div>}
          {rendersNothing(children) ? null : <div className="border-t border-border-subtle pt-2">{children}</div>}
        </div> : null}
      </div> : null}
    </Card>
  );
}

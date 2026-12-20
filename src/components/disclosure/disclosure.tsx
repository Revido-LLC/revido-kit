"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, Inbox, Plus, type LucideIcon } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { Button as AriaButton, Disclosure as AriaDisclosure, DisclosurePanel, Heading } from "react-aria-components";
import { cn } from "../../lib/cn";
import { springs } from "../../motion";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { EmptyState } from "../empty-state/empty-state";
import { Tooltip } from "../tooltip/tooltip";

/** One item-creation action, shared by a list section header and its empty state. */
export interface DisclosureAddAction {
  label: string;
  onPress: () => void;
  isDisabled?: boolean;
  disabledReason?: string;
  shortcut?: string;
}

export interface DisclosureProps {
  /** Visible title of the disclosure; provide it when the item needs a named heading. */
  title: ReactNode;
  /** Numeric total shown by disclosure; provide it when users need the size of the associated set. */
  count?: number;
  /** Independent header actions; pressing them never toggles the panel. */
  actions?: ReactNode;
  /** Extra independent header controls, alongside the standard list add action. */
  headerActions?: ReactNode;
  /** Icon add action in the header; also the EmptyState button when empty. */
  addAction?: DisclosureAddAction;
  /** Compact count-zero message. Defaults to "No {title} yet"; null suppresses it for an inline draft. */
  emptyState?: ReactNode;
  /** Icon for the compact count-zero EmptyState. Defaults to Inbox. */
  emptyIcon?: LucideIcon;
  /** Defaults to open without a count, otherwise count > 0. Explicit values always win. */
  defaultExpanded?: boolean;
  /** Controlled expanded for the disclosure; provide it when the application owns this state. */
  isExpanded?: boolean;
  /** Receive expanded changes from the disclosure; use it to synchronize controlled state. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Main sections use default; property rail groups use compact. */
  density?: "default" | "compact";
  /**
   * Inline padding of the header and panel. `section` (default) pads them for a section that touches
   * the panel edge; `none` leaves the inline edges to the container, for a disclosure placed inside
   * padded content or nested in another one. Vertical rhythm is the same either way.
   * @default "section"
   */
  inset?: "section" | "none";
  /**
   * One quiet secondary line under the title, clamped to two lines. It starts at the title text and stays
   * visible while collapsed. It sits outside the trigger, which it describes without changing its name.
   */
  description?: ReactNode;
  /** Content stays mounted while collapsed, preserving draft edits. */
  children: ReactNode;
  className?: string;
  /** Stable identifier for disclosure; provide it when selection, linking or accessibility needs a persistent key. */
  id?: string;
}

/**
 * A collapsible record section with a count and independent header actions.
 * Content stays mounted and hidden when collapsed. Use compact density for
 * property rails; use Tabs for switching views rather than collapsing them.
 * Section inset pads the header and panel for a section at the panel edge; use
 * inset="none" when the disclosure sits inside padded content or inside another
 * disclosure, so the container owns the inline padding and levels do not stack.
 * The chevron aligns to the title's first line, so a wrapped title keeps it at the top.
 * Height motion runs under KitProvider's LazyMotion and respects reduced motion.
 * Count zero starts collapsed unless defaultExpanded/isExpanded is supplied.
 * An untouched, implicitly collapsed empty section opens when its first item arrives;
 * user toggles and controlled state always win. Adding to an empty section opens
 * its body so inline drafts are visible. When expanded, default density renders a
 * stacked compact EmptyState with a secondary add button; compact density renders
 * one muted rail line. Pass emptyState=null while an inline draft owns the body.
 */
export function Disclosure({
  title,
  count,
  actions,
  headerActions,
  addAction,
  emptyState,
  emptyIcon = Inbox,
  defaultExpanded,
  isExpanded,
  onExpandedChange,
  density = "default",
  inset = "section",
  description,
  children,
  className,
  id,
}: DisclosureProps) {
  const t = useKitMessages();
  const reduceMotion = useReducedMotion();
  const compact = density === "compact";
  const reasonId = useId();
  const descriptionId = useId();
  const sectionInset = inset === "section";
  const hasHeaderActions = Boolean(actions || headerActions || addAction);
  const empty = count === 0;
  const [expansion, setExpansion] = useState(() => ({
    expanded: defaultExpanded ?? (count === undefined ? true : count > 0),
    expandOnFirstItem: isExpanded === undefined && defaultExpanded === undefined && empty,
  }));
  // Only the implicit initial empty state can auto-open; a user decision is persistent.
  if (expansion.expandOnFirstItem) {
    if (isExpanded !== undefined || defaultExpanded !== undefined) {
      setExpansion({ ...expansion, expandOnFirstItem: false });
    } else if (count === undefined || count > 0) {
      // Adjust before committing children so arriving data (or a no-count error body)
      // never flashes hidden for a frame. This transition can happen only once.
      setExpansion({ expanded: true, expandOnFirstItem: false });
    }
  }
  const changeExpanded = (expanded: boolean) => {
    setExpansion({ expanded: isExpanded === undefined ? expanded : expansion.expanded, expandOnFirstItem: false });
    onExpandedChange?.(expanded);
  };
  const emptyMessage = emptyState === undefined ? t("No {label} yet", { label: typeof title === "string" ? title.toLowerCase() : t("items") }) : emptyState;
  const renderAdd = () => addAction ? (
    <Tooltip content={addAction.isDisabled ? (addAction.disabledReason ?? addAction.label) : addAction.label} shortcut={addAction.shortcut}>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={addAction.label}
        aria-disabled={addAction.isDisabled || undefined}
        aria-describedby={addAction.isDisabled && addAction.disabledReason ? reasonId : undefined}
        onPress={() => {
          if (addAction.isDisabled) return;
          if (empty && !(isExpanded ?? expansion.expanded)) changeExpanded(true);
          addAction.onPress();
        }}
        className="aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent aria-disabled:hover:text-foreground-tertiary"
      >
        <Icon as={Plus} />
      </Button>
    </Tooltip>
  ) : null;

  return (
    <AriaDisclosure
      id={id}
      isExpanded={isExpanded ?? expansion.expanded}
      onExpandedChange={changeExpanded}
      data-slot="disclosure"
      data-density={density}
      className={cn("group/disclosure min-w-0", compact ? "[--disclosure-title-start:calc(var(--size-step-3-5)+var(--size-step-2))]" : "[--disclosure-title-start:calc(var(--size-step-4)+var(--size-step-2))]", className)}
    >
      {({ isExpanded: expanded }) => (
        <>
          <div className={cn("grid min-w-0 items-start", hasHeaderActions ? "grid-cols-[minmax(0,1fr)_auto] gap-x-2" : "grid-cols-[minmax(0,1fr)]", compact ? "py-2" : "py-3", sectionInset && (compact ? "px-4" : "px-6"))}>
            <Heading level={3} className="col-start-1 row-start-1 min-w-0">
              <AriaButton
                slot="trigger"
                aria-describedby={description ? descriptionId : undefined}
                className={cn(
                  // The chevron and count sit on the title's first line; padding centres that line in the control height.
                  "flex max-w-full cursor-pointer items-start gap-(--size-step-2) rounded-control py-[calc((var(--size-control-compact)-1lh)/2)] font-medium text-foreground-secondary outline-none",
                  compact ? "text-xs" : "text-body",
                  "transition-colors duration-(--duration-fast) ease-standard hover:text-foreground pressed:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35 motion-reduce:transition-none",
                )}
              >
                <span className="flex h-lh shrink-0 items-center"><ChevronDown aria-hidden data-slot="disclosure-chevron" className={cn("transition-transform duration-(--duration-base) ease-standard motion-reduce:transition-none", expanded ? "rotate-0" : "-rotate-90", compact ? "size-(--size-step-3-5)" : "size-(--size-step-4)")} /></span>
                <span data-slot="disclosure-title" className="text-start whitespace-normal">{title}</span>
                {count !== undefined ? <span className="flex h-lh shrink-0 items-center"><Badge size="sm" tone="neutral" aria-label={t("{count} items", { count })} className="tabular-nums">{count}</Badge></span> : null}
              </AriaButton>
            </Heading>
            {description ? <p id={descriptionId} data-slot="disclosure-description" className={cn("col-start-1 row-start-2 line-clamp-2 ps-(--disclosure-title-start) font-normal text-foreground-tertiary", compact ? "text-xs" : "text-body")}>{description}</p> : null}
            {hasHeaderActions ? <div data-slot="disclosure-actions" className="col-start-2 row-start-1 flex min-h-control-compact items-center gap-1">
              {actions}{headerActions}
              {addAction ? <span data-slot="disclosure-add" className="inline-flex">{renderAdd()}</span> : null}
            </div> : null}
          </div>
          <DisclosurePanel data-slot="disclosure-panel" className="outline-none">
            <m.div
              initial={false}
              animate={{ height: expanded ? "auto" : 0 }}
              transition={reduceMotion ? { duration: 0 } : springs.panel}
              className="overflow-hidden"
            >
              {/* Flush (inset none): the content starts where the title text starts, one chevron
                  column in, so a nested log reads as an outline and details sit under their heading. */}
              <div className={cn(compact ? "pb-3" : "pb-4", sectionInset ? (compact ? "px-4" : "px-6") : "ps-(--disclosure-title-start)")}>
                {empty && emptyMessage != null ? <div data-slot="disclosure-empty"><EmptyState icon={emptyIcon} title={emptyMessage} density={compact ? "inline" : "compact"} actionLabel={compact ? undefined : addAction?.label} onAction={compact ? undefined : addAction?.onPress} actionVariant="secondary" isActionDisabled={addAction?.isDisabled} actionDisabledReason={addAction?.disabledReason} /></div> : null}
                {children}
              </div>
            </m.div>
          </DisclosurePanel>
          {addAction?.isDisabled && addAction.disabledReason ? <span id={reasonId} className="sr-only">{addAction.disabledReason}</span> : null}
        </>
      )}
    </AriaDisclosure>
  );
}

"use client";

import type { Complete, NeedsHandler } from "../../lib/complete-props";
import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, Inbox, Plus, type LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode, type ReactElement } from "react";
import { Button as AriaButton, Disclosure as AriaDisclosure, DisclosurePanel, Heading } from "react-aria-components";
import { cn } from "../../lib/cn";
import { collapsiblePanel } from "../../lib/collapsible-panel";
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
  /** Heading of the section, also its toggle. */
  title: ReactNode;
  /** Item count after the title; at 0 the section starts closed. */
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
  /** Expanded state, when the app controls it. */
  isExpanded?: boolean;
  /** Called when the section expands or collapses. */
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
  /** Element id, to link to the section. */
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
 * It opens and closes with a smooth height, and at once under reduced motion.
 * Count zero starts collapsed unless defaultExpanded/isExpanded is supplied.
 * An untouched, implicitly collapsed empty section opens when its first item arrives;
 * user toggles and controlled state always win. Adding to an empty section opens
 * its body so inline drafts are visible. When expanded, default density renders a
 * stacked compact EmptyState with a secondary add button; compact density renders
 * one muted rail line. Pass emptyState=null while an inline draft owns the body.
 */
export function Disclosure<P extends DisclosureProps>(props: Complete<P, DisclosureProps, NeedsHandler<P, "isExpanded", "onExpandedChange", "defaultExpanded">>): ReactElement | null;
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
      className={cn("group/disclosure min-w-0", "record-phone:[--disclosure-title-start:0px]", compact ? "[--disclosure-title-start:calc(var(--size-step-3-5)+var(--size-step-2))]" : "[--disclosure-title-start:calc(var(--size-step-4)+var(--size-step-2))]", className)}
    >
      {({ isExpanded: expanded }) => (
        <>
          <div className={cn("grid min-w-0 items-start", hasHeaderActions ? "grid-cols-[minmax(0,1fr)_auto] gap-x-2" : "grid-cols-[minmax(0,1fr)]", compact ? "py-2" : "py-3", "record-phone:py-0", sectionInset && (compact ? "px-(--disclosure-inset,var(--size-step-4))" : "px-(--disclosure-inset,var(--size-step-6))"))}>
            <Heading level={3} className="m-0 col-start-1 row-start-1 min-w-0">
              <AriaButton
                slot="trigger"
                aria-describedby={description ? descriptionId : undefined}
                className={cn(
                  // The chevron and count sit on the title's first line; padding centres that line in the control height.
                  "flex max-w-full cursor-pointer items-start gap-(--size-step-2) rounded-control py-[calc((var(--size-control-compact)-1lh)/2)] font-medium text-foreground-secondary outline-none",
                  compact ? "text-xs" : "text-body",
                  // In a narrow record headings start on the one text edge, and the whole line opens and closes the section.
                  "record-phone:w-full record-phone:py-3 record-phone:text-body record-phone:font-semibold record-phone:text-foreground",
                  "transition-colors duration-(--duration-fast) ease-standard hover:text-foreground pressed:bg-background-hover focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                )}
              >
                <span className="flex h-lh shrink-0 items-center record-phone:order-last record-phone:grow record-phone:justify-end"><ChevronDown aria-hidden data-slot="disclosure-chevron" className={cn("record-phone:text-foreground-quaternary transition-transform duration-(--duration-base) ease-standard motion-reduce:transition-none", expanded ? "rotate-0" : "-rotate-90", compact ? "size-(--size-step-3-5)" : "size-(--size-step-4)")} /></span>
                <span data-slot="disclosure-title" className="text-start whitespace-normal">{title}</span>
                {count !== undefined ? <span className="flex h-lh shrink-0 items-center"><Badge size="sm" tone="neutral" aria-label={t("{count} items", { count })} className="tabular-nums record-phone:border-transparent record-phone:bg-transparent record-phone:px-0 record-phone:text-body record-phone:text-foreground-tertiary">{count}</Badge></span> : null}
              </AriaButton>
            </Heading>
            {description ? <p id={descriptionId} data-slot="disclosure-description" className={cn("m-0 col-start-1 row-start-2 line-clamp-2 ps-(--disclosure-title-start) font-normal text-foreground-tertiary", compact ? "text-xs" : "text-body")}>{description}</p> : null}
            {hasHeaderActions ? <div data-slot="disclosure-actions" className="col-start-2 row-start-1 flex min-h-control-compact record-phone:min-h-(--size-step-11) items-center gap-1">
              {actions}{headerActions}
              {addAction ? <span data-slot="disclosure-add" className="inline-flex">{renderAdd()}</span> : null}
            </div> : null}
          </div>
          <DisclosurePanel data-slot="disclosure-panel" className={collapsiblePanel}>
            {/* Flush (inset none): the content starts where the title text starts, one chevron
                column in, so a nested log reads as an outline and details sit under their heading. */}
            <div className={cn(compact ? "pb-3" : "pb-4 record-phone:pb-3", // What stands in this padding needs no second one.
              sectionInset ? cn("*:[--disclosure-inset:0px]", compact ? "px-(--disclosure-inset,var(--size-step-4))" : "px-(--disclosure-inset,var(--size-step-6))") : "ps-(--disclosure-title-start)")}>
              {empty && emptyMessage != null ? <div data-slot="disclosure-empty"><EmptyState icon={emptyIcon} title={emptyMessage} density={compact ? "inline" : "compact"} actionLabel={compact ? undefined : addAction?.label} onAction={compact ? undefined : addAction?.onPress} actionVariant="secondary" isActionDisabled={addAction?.isDisabled} actionDisabledReason={addAction?.disabledReason} /></div> : null}
              {children}
            </div>
          </DisclosurePanel>
          {addAction?.isDisabled && addAction.disabledReason ? <span id={reasonId} className="sr-only">{addAction.disabledReason}</span> : null}
        </>
      )}
    </AriaDisclosure>
  );
}

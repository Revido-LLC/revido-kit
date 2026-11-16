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
  children,
  className,
  id,
}: DisclosureProps) {
  const t = useKitMessages();
  const reduceMotion = useReducedMotion();
  const compact = density === "compact";
  const reasonId = useId();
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
        className="aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed"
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
      className={cn("group/disclosure min-w-0", className)}
    >
      {({ isExpanded: expanded }) => (
        <>
          <div className={cn("flex min-w-0 items-center gap-2", compact ? "px-4 py-2" : "px-6 py-3")}>
            <Heading level={3} className="min-w-0 flex-1">
              <AriaButton
                slot="trigger"
                className={cn(
                  "flex min-h-control-compact max-w-full cursor-pointer items-center gap-2 rounded-control font-medium text-foreground-secondary outline-none",
                  compact ? "text-xs" : "text-body",
                  "hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/35",
                )}
              >
                <ChevronDown aria-hidden className={cn("shrink-0 -rotate-90 transition-transform duration-(--duration-base) ease-standard group-data-[expanded]/disclosure:rotate-0 motion-reduce:transition-none", compact ? "size-(--size-step-3-5)" : "size-(--size-step-4)")} />
                <span className="text-start whitespace-normal">{title}</span>
                {count !== undefined ? <Badge size="sm" tone="neutral" aria-label={t("{count} items", { count })} className="tabular-nums">{count}</Badge> : null}
              </AriaButton>
            </Heading>
            {actions || headerActions || addAction ? <div data-slot="disclosure-actions" className="flex shrink-0 items-center gap-1">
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
              <div className={cn(compact ? "px-4 pb-3" : "px-6 pb-4")}>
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

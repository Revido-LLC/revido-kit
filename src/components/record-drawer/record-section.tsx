"use client";

import { createContext, useContext, type ReactElement } from "react";
import type { Complete, NeedsHandler } from "../../lib/complete-props";
import { PropertyRailContext } from "../../lib/property-context";
import { cn } from "../../lib/cn";
import { Disclosure, type DisclosureProps } from "../disclosure/disclosure";

export interface RecordSectionProps extends Omit<DisclosureProps, "density"> {
  /** Main or rail placement outside RecordDrawer; inside the drawer it is inferred from the column. */
  placement?: "main" | "rail";
}

/** Drawer-owned placement survives wrappers and fragments. */
export const RecordSectionPlacementContext = createContext<"main" | "rail" | null>(null);

/**
 * Collapsible child lists or compact property groups in a RecordDrawer.
 * Lists pass count (including zero) and addAction for a consistent header and
 * an inline empty message in the rail, or a stacked compact EmptyState in the main
 * column, selected automatically from placement. Empty lists start collapsed;
 * untouched empty lists expand on their first item, while caller defaults and
 * user toggles win. The add action is always visible in the header and opens an
 * empty body for inline creation. Main headings use text-body, rail headings text-xs.
 * Customize its message with emptyState and icon with emptyIcon; null suppresses
 * it while an inline draft is open. Use headerActions for independent controls.
 */
export function RecordSection<P extends RecordSectionProps>(props: Complete<P, RecordSectionProps, NeedsHandler<P, "isExpanded", "onExpandedChange", "defaultExpanded">>): ReactElement | null;
export function RecordSection({ placement, className, children, ...props }: RecordSectionProps) {
  const inheritedPlacement = useContext(RecordSectionPlacementContext);
  const resolvedPlacement = inheritedPlacement ?? placement ?? "main";
  return <PropertyRailContext.Provider value={resolvedPlacement === "rail"}><section data-slot="record-section" data-placement={resolvedPlacement} className={cn("min-w-0", inheritedPlacement === null && "border-t border-border-subtle first:border-t-0")}><Disclosure density={resolvedPlacement === "rail" ? "compact" : "default"} className={cn(className)} {...props}>{children}</Disclosure></section></PropertyRailContext.Provider>;
}

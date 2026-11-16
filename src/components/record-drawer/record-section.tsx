"use client";

import { PropertyRailContext } from "../property/property-field";
import { cn } from "../../lib/cn";
import { Disclosure, type DisclosureProps } from "../disclosure/disclosure";

export interface RecordSectionProps extends Omit<DisclosureProps, "density"> {
  /** Main or rail placement of record section; choose it to match the containing drawer column. */
  placement?: "main" | "rail";
}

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
export function RecordSection({ placement = "main", className, ...props }: RecordSectionProps) {
  return <PropertyRailContext.Provider value={placement === "rail"}><Disclosure density={placement === "rail" ? "compact" : "default"} className={cn("border-t border-border-subtle", placement === "rail" && "first:border-t-0", className)} {...props} /></PropertyRailContext.Provider>;
}

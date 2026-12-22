"use client";

import { useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { mergeProps, useFocusable, usePress } from "react-aria";
import { cn } from "../../lib/cn";
import { railValueInset, railValueSlot } from "../../lib/rail-value";
import { interactiveMotion } from "../../lib/surface-styles";
import { Tooltip } from "../tooltip/tooltip";

/** One compact metric; pass a ghost control as value for an editable metric. In rows layout every value starts at the rail inset: the cell insets text and any node, except a direct text Button, which carries the inset itself. */
export interface StatGroupItem {
  label: string;
  value: ReactNode;
  /** Quiet measurement unit beside a known value; omitted when the value is missing. */
  unit?: string;
  /** Explain the metric's source or how it can be changed. */
  hint?: string;
  /** Full readable value for custom content (for example "4–7 SP"). */
  valueText?: string;
}

/** Props for equal-width metrics on a single divided surface. */
export interface StatGroupProps extends HTMLAttributes<HTMLDListElement> {
  ref?: Ref<HTMLDListElement>;
  /** Items rendered by the stat group; provide them when configuring its content. */
  items: readonly StatGroupItem[];
  /** Render each metric as a rail property row. The default divided tile surface is unchanged. */
  layout?: "tiles" | "rows";
}


/**
 * The container width from which every tile shares one row; narrower, tiles
 * pair up two per row. Literal classes per breakpoint so Tailwind generates them.
 */
const ONE_ROW = {
  sm: { basis: "@sm/stat-group:basis-0", rule: "@sm/stat-group:after:block", noRule: "@sm/stat-group:after:hidden", noUnder: "@sm/stat-group:before:hidden" },
  md: { basis: "@md/stat-group:basis-0", rule: "@md/stat-group:after:block", noRule: "@md/stat-group:after:hidden", noUnder: "@md/stat-group:before:hidden" },
  lg: { basis: "@lg/stat-group:basis-0", rule: "@lg/stat-group:after:block", noRule: "@lg/stat-group:after:hidden", noUnder: "@lg/stat-group:before:hidden" },
} as const;
const oneRowAt = (count: number) => (count <= 3 ? ONE_ROW.sm : count === 4 ? ONE_ROW.md : ONE_ROW.lg);

/**
 * Where a tile draws its hairlines: a vertical rule before the next tile in the
 * same row and a horizontal rule above the next row. Inset lines, so a tile's
 * rounded hover surface never bends a divider.
 */
function tileLayout(index: number, count: number): string {
  const last = index === count - 1;
  if (count <= 2) return cn("basis-0", last ? "after:hidden" : "after:block", "before:hidden");
  const row = oneRowAt(count);
  // Two per row: the left tile of a pair rules off its neighbour; every row but
  // the last is underlined (an odd count's last tile fills the final row alone).
  const pairedLeft = index % 2 === 0 && !last;
  const lastRowStart = count % 2 === 0 ? count - 2 : count - 1;
  return cn(
    "basis-1/2", row.basis,
    pairedLeft ? "after:block" : "after:hidden",
    last ? row.noRule : row.rule,
    index < lastRowStart ? "before:block" : "before:hidden",
    row.noUnder,
  );
}

function StatTileSurface({ label, value, unit, isOpen, onToggle, layout }: StatGroupItem & { isOpen: boolean; onToggle: () => void; layout: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // Consume the tooltip's focus context without turning the definition pair
  // into a button that would swallow an editable value's semantics.
  const { focusableProps } = useFocusable({}, ref);
  const { pressProps, isPressed } = usePress({ ref, onPress: onToggle });
  return <div {...mergeProps(focusableProps, pressProps)} ref={ref} role="group" aria-label={label} data-slot="stat-group-item" data-pressed={isPressed || undefined}
    className={cn("relative flex min-w-0 grow cursor-pointer flex-col gap-1 rounded-control px-2 py-1 outline-none",

      // position-exception: divider lines overlay group cells
      "after:pointer-events-none after:absolute after:inset-y-2 after:end-0 after:w-px after:bg-border-subtle",

      // position-exception: divider lines overlay group cells
      "before:pointer-events-none before:absolute before:inset-x-2 before:bottom-0 before:h-px before:bg-border-subtle",
      layout,
      interactiveMotion,
      "hover:bg-background-hover active:bg-background-active pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring", isOpen && "bg-background-selected hover:bg-background-selected")}>
    <span data-slot="stat-group-label" className="order-last min-w-0 text-balance text-2xs leading-4 text-foreground-tertiary">{label}</span>
    <span data-slot="stat-group-value" className="min-w-0 whitespace-nowrap text-sm leading-5 font-medium tabular-nums text-foreground">{value ?? "—"}{value != null && unit ? <> <span data-slot="stat-group-unit" className="text-2xs font-normal text-foreground-tertiary">{unit}</span></> : null}</span>
  </div>;
}

function StatTile({ label, value, unit, hint, valueText, layout }: StatGroupItem & { layout: string }) {
  const [isOpen, setOpen] = useState(false);
  const readableValue = valueText ?? (typeof value === "string" || typeof value === "number" ? [value, unit].filter(part => part != null).join(" ") : value == null ? "—" : undefined);
  const detail = [readableValue, hint].filter(Boolean).join(". ");
  return <Tooltip content={detail ? `${label}: ${detail}` : label} isOpen={isOpen} onOpenChange={setOpen}>
    <StatTileSurface label={label} value={value} unit={unit} isOpen={isOpen} onToggle={() => setOpen(!isOpen)} layout={layout} />
  </Tooltip>;
}

/**
 * Compact metrics for a drawer or record summary. The default tiles put values
 * first with labels below; layout="rows" uses the RecordDrawer rail label track.
 * Null values show an em dash.
 * Fits its own container: every tile shares one row when there is room and
 * tiles pair up two per row when there is not, so values never truncate and
 * labels wrap instead of cutting off. Use StatCard for dashboard headlines;
 * use PropertyGrid for prose properties.
 */
export function StatGroup({ items, layout = "tiles", className, ref, ...props }: StatGroupProps) {
  if (layout === "rows") return <dl {...props} ref={ref} data-slot="stat-group" data-layout="rows" className={cn("grid min-w-0 gap-y-0.5", className)}>
    {items.map(({ label, value, unit }) => <div key={label} data-slot="stat-group-item" data-empty={value == null || undefined} className="grid min-h-control-height-sm min-w-0 items-center gap-2" style={{ gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" }}>
      <dt title={label} className="min-w-0 truncate text-xs leading-4 text-foreground-tertiary">{label}</dt>
      <dd className={cn("min-w-0 truncate text-xs leading-4 font-normal tabular-nums", value == null ? "text-foreground-tertiary" : "text-foreground-secondary", railValueInset, railValueSlot, "has-[>[data-slot=button]:not([data-size^=icon])]:ps-0")}>{value ?? "—"}{value != null && unit ? <> <span data-slot="stat-group-unit" className="text-foreground-tertiary">{unit}</span></> : null}</dd>
    </div>)}
  </dl>;
  return <div {...props as HTMLAttributes<HTMLDivElement>} ref={ref as Ref<HTMLDivElement>} role="group" data-slot="stat-group" data-layout="tiles" className={cn("@container/stat-group flex min-w-0 flex-wrap rounded-card border border-border-subtle bg-background-canvas p-1", className)}>
    {items.map((item, index) => <StatTile key={item.label} {...item} layout={tileLayout(index, items.length)} />)}
  </div>;
}

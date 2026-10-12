"use client";

import { useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { mergeProps, useFocusable, usePress } from "react-aria";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

/** One compact metric; pass a ghost control as value for an editable metric. */
export interface StatGroupItem {
  label: string;
  value: ReactNode;
  /** Quiet measurement unit beside a known value; omitted when the value is missing. */
  unit?: string;
  /** Explain the metric's source or how it can be changed. */
  hint?: string;
  /** Full readable value for truncated custom content (for example "4–7 SP"). */
  valueText?: string;
}

/** Props for equal-width metrics on a single divided surface. */
export interface StatGroupProps extends HTMLAttributes<HTMLDListElement> {
  ref?: Ref<HTMLDListElement>;
  items: readonly StatGroupItem[];
}

function StatTileSurface({ label, value, unit, isOpen, onToggle }: StatGroupItem & { isOpen: boolean; onToggle: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // Consume the tooltip's focus context without turning the definition pair
  // into a button that would swallow an editable value's semantics.
  const { focusableProps } = useFocusable({}, ref);
  const { pressProps, isPressed } = usePress({ ref, onPress: onToggle });
  return <div {...mergeProps(focusableProps, pressProps)} ref={ref} role="group" aria-label={label} data-slot="stat-group-item" data-pressed={isPressed || undefined}
    className={cn("flex min-w-0 flex-1 cursor-pointer flex-col gap-1 rounded-control border-r border-border-subtle px-2 py-1 outline-none last:border-r-transparent",
      "hover:bg-background-hover active:bg-background-active pressed:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35", isOpen && "bg-background-selected hover:bg-background-selected")}>
    <dt className="order-last min-w-0 truncate text-2xs leading-4 text-foreground-tertiary">{label}</dt>
    <dd className="min-w-0 truncate text-sm leading-5 font-medium tabular-nums text-foreground">{value ?? "—"}{value != null && unit ? <> <span data-slot="stat-group-unit" className="text-2xs font-normal text-foreground-tertiary">{unit}</span></> : null}</dd>
  </div>;
}

function StatTile({ label, value, unit, hint, valueText }: StatGroupItem) {
  const [isOpen, setOpen] = useState(false);
  const readableValue = valueText ?? (typeof value === "string" || typeof value === "number" ? [value, unit].filter(part => part != null).join(" ") : value == null ? "—" : undefined);
  const detail = [readableValue, hint].filter(Boolean).join(". ");
  return <Tooltip content={detail ? `${label}: ${detail}` : label} isOpen={isOpen} onOpenChange={setOpen}>
    <StatTileSurface label={label} value={value} unit={unit} isOpen={isOpen} onToggle={() => setOpen(!isOpen)} />
  </Tooltip>;
}

/**
 * Compact metrics for a rail or record summary: values first, labels below,
 * with hairline dividers on one surface. Null values show an em dash.
 * Use StatCard for dashboard headlines; use PropertyGrid for prose properties.
 */
export function StatGroup({ items, className, ref, ...props }: StatGroupProps) {
  return <dl {...props} ref={ref} role="group" data-slot="stat-group" className={cn("flex min-w-0 rounded-card border border-border-subtle bg-background-canvas p-1", className)}>
    {items.map((item) => <StatTile key={item.label} {...item} />)}
  </dl>;
}

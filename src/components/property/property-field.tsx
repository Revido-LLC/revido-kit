"use client";

import { useContext, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { PropertyControlContext, PropertyGridContext, PropertyRailContext } from "../../lib/property-context";
import { railValueSlot } from "../../lib/rail-value";

export interface PropertyGridProps {
  /** One or two columns. Two become one where they would be too narrow for a name and its value; a drawer rail always has one. @default 1 */
  columns?: 1 | 2;
  /** The `PropertyField`s. */
  children: ReactNode;
  className?: string;
}

/** In a narrow record the names take the width of the longest one and leave the rest to the values. */
const NARROW_GRID = "record-phone:grid-cols-[fit-content(45%)_minmax(0,1fr)] record-phone:gap-x-4 record-phone:[&>*]:col-span-full record-phone:[&>[data-slot=property-field][data-layout=row]]:grid record-phone:[&>[data-slot=property-field][data-layout=row]]:grid-cols-subgrid record-phone:[&>[data-slot=property-field][data-layout=row]>label]:w-auto";

/**
 * As many columns as fit, and no more than two: each is at least half of the grid less the gap. A name in front of its
 * value takes 8rem, so those columns need more room than stacked ones.
 */
const TWO_COLUMNS = "[--property-column:var(--size-step-24)] has-[>[data-slot=property-field][data-layout=row]]:[--property-column:var(--size-step-52)] grid-cols-[repeat(auto-fill,minmax(min(100%,max(var(--property-column),50%-var(--size-step-1))),1fr))] [&>[data-slot=property-field][data-span='2']]:col-span-full";

/**
 * One or two tightly spaced columns of record properties. Use inside a
 * compact Disclosure. RecordDrawer rail placement always uses one shared label track.
 * Use a regular form layout for long data-entry forms.
 */
export function PropertyGrid({ columns = 1, children, className }: PropertyGridProps) {
  const inRail = useContext(PropertyRailContext);
  // App pickers can wrap a select with an error message; carry subgrid through that wrapper.
  return <PropertyGridContext.Provider value={inRail}><div data-slot="property-grid" style={inRail ? { gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" } : undefined} className={cn("grid min-w-0 gap-x-2 gap-y-0.5 record-phone:gap-y-0", inRail ? "[&>*]:col-span-full [&>div:has(>[data-slot=property-select])]:grid [&>div:has(>[data-slot=property-select])]:grid-cols-subgrid [&>div>[data-slot=property-select]~p]:col-span-full [&>div>p:has(~[data-slot=property-select])]:col-span-full" : cn(columns === 2 ? TWO_COLUMNS : "grid-cols-1", NARROW_GRID), className)}>{children}</div></PropertyGridContext.Provider>;
}

export interface PropertyFieldProps {
  /** Visible label, linked to the control. */
  label: string;
  /** Decorative property icon beside the label; value visuals belong to the child control. */
  icon?: ReactNode;
  /** The property's control or value. */
  children: ReactNode;
  /** Span both columns in a form grid; rail placement always keeps a single row column. */
  span?: 1 | 2;
  /** Single-line label and value. Rail labels share the drawer's 7rem track; tall values align to the first control line. @default "row" */
  layout?: "stacked" | "row";
  /** Explicit id for a control outside the property family. */
  htmlFor?: string;
  /** Required marker or hint after the label. */
  labelAdornment?: ReactNode;
  /** Mark an app-supplied date, credential or inline action as empty. The Kit applies the rail placeholder tone. */
  isEmpty?: boolean;
}

/**
 * Quiet sentence-case label and a record property control, stacked or in a row.
 * Property controls inherit its generated id; pass htmlFor for other controls.
 * Use FieldLabel for conventional form labels and headings for whole sections.
 */
export function PropertyField({ label, icon, children, span = 1, layout = "row", htmlFor, labelAdornment, isEmpty = false }: PropertyFieldProps) {
  const inRail = useContext(PropertyRailContext);
  const inGrid = useContext(PropertyGridContext);
  const generatedId = useId();
  const controlId = htmlFor ?? generatedId;
  const valueRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const value = valueRef.current;
    if (!inRail || !value) return;
    const updateTitle = () => {
      const copy = value.cloneNode(true) as HTMLElement;
      copy.querySelectorAll(".sr-only").forEach((element) => element.remove());
      const text = copy.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const inputs = Array.from(copy.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[type="text"], input:not([type]), textarea'));
      value.title = [text, ...inputs.map((input) => input.value.trim())].filter(Boolean).join(" ");
    };
    updateTitle();
    value.addEventListener("input", updateTitle);
    value.addEventListener("change", updateTitle);
    // Values supplied by async app components can change without rerendering the field.
    const observer = typeof MutationObserver === "undefined" ? null : new MutationObserver(updateTitle);
    observer?.observe(value, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["value", "aria-label"] });
    return () => {
      observer?.disconnect();
      value.removeEventListener("input", updateTitle);
      value.removeEventListener("change", updateTitle);
    };
  }, [inRail]);

  return (
    <div data-slot="property-field" data-layout={layout} data-span={span === 2 ? 2 : undefined} data-rail={inRail || undefined} data-empty={isEmpty || undefined} style={inRail && !inGrid && layout === "row" ? { gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" } : undefined} className={cn("min-w-0 gap-1.5", layout === "row" ? cn("items-start gap-2", inRail ? cn("col-span-full grid", inGrid && "grid-cols-subgrid") : "flex") : "flex flex-col", span === 2 && !inRail && "col-span-2")}>
      <label htmlFor={controlId} title={label} className={cn("flex min-w-0 shrink-0 items-center gap-1 text-xs font-medium leading-4 text-foreground-tertiary record-phone:gap-2.5 record-phone:text-body record-phone:font-normal", layout === "row" && cn("h-control-height-sm record-phone:h-control-height-md", inRail ? "max-w-(--size-step-28)" : "w-(--size-step-32)"))}>
        {icon ? <span aria-hidden className="flex size-(--size-step-4) shrink-0 items-center justify-center text-foreground-tertiary/80 [&_svg]:size-(--size-step-4)">{icon}</span> : null}
        <span className="truncate">{label}</span>{labelAdornment ? <> <span className="flex shrink-0 items-center font-normal text-foreground-tertiary">{labelAdornment}</span></> : null}
      </label>
      <PropertyControlContext.Provider value={controlId}><div ref={valueRef} data-slot="property-control" data-empty={isEmpty || undefined} className={cn("flex min-w-0 flex-1 items-start justify-start text-body text-foreground data-[empty]:text-foreground-tertiary", layout === "row" && "record-phone:min-h-control-height-md record-phone:items-center", inRail && cn("flex-wrap gap-1", railValueSlot, "[&>*]:max-w-full [&_[data-slot=combobox]]:min-w-0 [&_[data-slot=combobox]]:w-full"))}>{children}</div></PropertyControlContext.Provider>
    </div>
  );
}

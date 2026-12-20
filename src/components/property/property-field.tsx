"use client";

import { createContext, useContext, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { railValueSlot } from "../../lib/rail-value";

/** Internal rail placement: rail groups always use a single aligned row column. */
export const PropertyRailContext = createContext(false);

/** Internal shared-track placement; standalone rail rows keep their own two tracks. */
export const PropertyGridContext = createContext(false);

/** Internal label association shared by the property controls. */
export const PropertyControlContext = createContext<string | undefined>(undefined);

export interface PropertyGridProps {
  /** Column layout of property grid; choose it according to the available width and field count. */
  columns?: 1 | 2;
  /** Content rendered inside the property grid; provide it when composing its body or slots. */
  children: ReactNode;
  className?: string;
}

/**
 * One or two tightly spaced columns of record properties. Use inside a
 * compact Disclosure. RecordDrawer rail placement always uses one shared label track.
 * Use a regular form layout for long data-entry forms.
 */
export function PropertyGrid({ columns = 1, children, className }: PropertyGridProps) {
  const inRail = useContext(PropertyRailContext);
  // App pickers can wrap a select with an error message; carry subgrid through that wrapper.
  return <PropertyGridContext.Provider value={inRail}><div data-slot="property-grid" style={inRail ? { gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" } : undefined} className={cn("grid min-w-0 gap-x-2 gap-y-0.5", inRail ? "[&>*]:col-span-full [&>div:has(>[data-slot=property-select])]:grid [&>div:has(>[data-slot=property-select])]:grid-cols-subgrid [&>div:has(>[data-slot=property-select])>p]:col-span-full" : columns === 2 ? "grid-cols-2" : "grid-cols-1", className)}>{children}</div></PropertyGridContext.Provider>;
}

export interface PropertyFieldProps {
  /** Accessible name for the property field; provide it when the control needs a clear label. */
  label: string;
  /** Decorative property icon beside the label; value visuals belong to the child control. */
  icon?: ReactNode;
  /** Content rendered inside the property field; provide it when composing its body or slots. */
  children: ReactNode;
  /** Span both columns in a form grid; rail placement always keeps a single row column. */
  span?: 1 | 2;
  /** Single-line label and value. Rail labels share the drawer's 7rem track; tall values align to the first control line. @default "row" */
  layout?: "stacked" | "row";
  /** Explicit id for a control outside the property family. */
  htmlFor?: string;
  /** Content beside the field label in property field; use it for a required marker or hint. */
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
    <div data-slot="property-field" data-layout={layout} data-rail={inRail || undefined} data-empty={isEmpty || undefined} style={inRail && !inGrid && layout === "row" ? { gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" } : undefined} className={cn("min-w-0 gap-1.5", layout === "row" ? cn("items-start gap-2", inRail ? cn("col-span-full grid", inGrid && "grid-cols-subgrid") : "flex") : "flex flex-col", span === 2 && !inRail && "col-span-2")}>
      <label htmlFor={controlId} title={label} className={cn("flex min-w-0 shrink-0 items-center gap-1 text-xs font-medium leading-4 text-foreground-tertiary", layout === "row" && cn("h-control-height-sm", inRail ? "max-w-(--size-step-28)" : "w-(--size-step-32)"))}>
        {icon ? <span aria-hidden className="flex size-(--size-step-4) shrink-0 items-center justify-center [&_svg]:size-(--size-step-4)">{icon}</span> : null}
        <span className="truncate">{label}</span>{labelAdornment ? <> <span className="flex shrink-0 items-center font-normal text-foreground-quaternary">{labelAdornment}</span></> : null}
      </label>
      <PropertyControlContext.Provider value={controlId}><div ref={valueRef} data-slot="property-control" data-empty={isEmpty || undefined} className={cn("flex min-w-0 flex-1 items-start justify-start text-body text-foreground data-[empty]:text-foreground-quaternary", inRail && cn("flex-wrap gap-1", railValueSlot, "[&>*]:max-w-full [&_[data-slot=combobox]]:min-w-0 [&_[data-slot=combobox]]:w-full"))}>{children}</div></PropertyControlContext.Provider>
    </div>
  );
}

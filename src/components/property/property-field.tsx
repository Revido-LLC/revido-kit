"use client";

import { createContext, useId, type ReactNode } from "react";
import { cn } from "../../lib/cn";

/** Internal label association shared by the property controls. */
export const PropertyControlContext = createContext<string | undefined>(undefined);

export interface PropertyGridProps {
  columns?: 1 | 2;
  children: ReactNode;
  className?: string;
}

/**
 * One or two tightly spaced columns of record properties. Use inside a
 * compact Disclosure; use a regular form layout for long data-entry forms.
 */
export function PropertyGrid({ columns = 1, children, className }: PropertyGridProps) {
  return <div data-slot="property-grid" className={cn("grid min-w-0 gap-x-2 gap-y-3", columns === 2 ? "grid-cols-2" : "grid-cols-1", className)}>{children}</div>;
}

export interface PropertyFieldProps {
  label: string;
  children: ReactNode;
  span?: 1 | 2;
  layout?: "stacked" | "row";
  /** Explicit id for a control outside the property family. */
  htmlFor?: string;
  labelAdornment?: ReactNode;
}

/**
 * Quiet uppercase label and a record property control, stacked or in a row.
 * Property controls inherit its generated id; pass htmlFor for other controls.
 * Use FieldLabel for conventional form labels and headings for whole sections.
 */
export function PropertyField({ label, children, span = 1, layout = "stacked", htmlFor, labelAdornment }: PropertyFieldProps) {
  const generatedId = useId();
  const controlId = htmlFor ?? generatedId;

  return (
    <div data-slot="property-field" data-layout={layout} className={cn("min-w-0 gap-1.5", layout === "row" ? "flex items-center justify-between gap-2" : "flex flex-col", span === 2 && "col-span-2")}>
      <label htmlFor={controlId} className="flex shrink-0 items-center gap-1 text-2xs font-medium tracking-wide text-foreground-tertiary uppercase">
        {label}{labelAdornment ? <> {labelAdornment}</> : null}
      </label>
      <PropertyControlContext.Provider value={controlId}>{children}</PropertyControlContext.Provider>
    </div>
  );
}

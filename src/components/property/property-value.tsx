import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { railValueInset } from "../../lib/rail-value";
import type { OptionLeading } from "../option/option";
import { OptionLeadingContent } from "../option/option-item-content";

export interface PropertyValueProps {
  /** Content rendered inside the property value; provide it when composing its body or slots. */
  children: ReactNode;
  /** Inline unit for a computed fact, e.g. 7 SP. */
  unit?: ReactNode;
  /** Icon shown by property value; choose it when the item needs a recognizable visual cue. */
  icon?: ReactNode;
  /** Semantic value visual (status, avatar, priority, color or custom icon); takes precedence over icon. */
  leading?: OptionLeading;
  /** Read-only placeholder state, such as an unassigned owner. */
  isEmpty?: boolean;
}

/**
 * Quiet read-only record value with tabular numerals, optionally led by an icon.
 * Use for computed facts in a property rail; use PropertySelect or
 * PropertyNumber when the viewer can change the value.
 */
export function PropertyValue({ children, icon, leading, unit, isEmpty = false }: PropertyValueProps) {
  return (
    <span data-slot="property-value" data-empty={isEmpty || undefined} className={cn("inline-flex min-w-0 items-center gap-1.5 rounded-control bg-transparent pe-2 py-1.5", railValueInset, "text-xs leading-4 tabular-nums font-normal", isEmpty ? "text-foreground-quaternary" : "text-foreground-secondary")}>
      {leading ? <span className="flex shrink-0 self-center items-center justify-center leading-none"><OptionLeadingContent leading={leading} /></span> : icon ? <span aria-hidden className="flex size-(--size-step-4) shrink-0 self-center items-center justify-center leading-none text-foreground-tertiary [&_svg]:size-(--size-step-4)">{icon}</span> : null}
      <span className="min-w-0 self-center break-words whitespace-normal leading-4">{children}</span>
      {unit ? <>{" "}<span className="shrink-0 self-center leading-4 text-foreground-tertiary">{unit}</span></> : null}
    </span>
  );
}

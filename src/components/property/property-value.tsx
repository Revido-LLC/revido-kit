import type { ReactNode } from "react";
import type { OptionLeading } from "../option/option";
import { OptionLeadingContent } from "../option/option-item-content";

export interface PropertyValueProps {
  children: ReactNode;
  /** Inline unit for a computed fact, e.g. 7 SP. */
  unit?: ReactNode;
  icon?: ReactNode;
  /** Semantic value visual (status, avatar, priority, color or custom icon); takes precedence over icon. */
  leading?: OptionLeading;
}

/**
 * Quiet read-only record value with tabular numerals, optionally led by an icon.
 * Use for computed facts in a property rail; use PropertySelect or
 * PropertyNumber when the viewer can change the value.
 */
export function PropertyValue({ children, icon, leading, unit }: PropertyValueProps) {
  return (
    <span data-slot="property-value" className="inline-flex min-h-control-compact max-w-full min-w-0 items-center gap-1.5 rounded-control bg-transparent px-2 py-1.5 text-xs leading-4 hover:bg-background-hover tabular-nums text-foreground-secondary">
      {leading ? <OptionLeadingContent leading={leading} /> : icon ? <span aria-hidden className="flex size-4 shrink-0 items-center justify-center text-foreground-tertiary [&_svg]:size-4">{icon}</span> : null}
      <span className="min-w-0 break-words whitespace-normal">{children}</span>{unit ? <> <span className="shrink-0 text-foreground-tertiary">{unit}</span></> : null}
    </span>
  );
}

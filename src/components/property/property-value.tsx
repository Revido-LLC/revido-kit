import type { ReactNode } from "react";

export interface PropertyValueProps {
  children: ReactNode;
  icon?: ReactNode;
}

/**
 * Quiet read-only record value with tabular numerals, optionally led by an icon.
 * Use for computed facts in a property rail; use PropertySelect or
 * PropertyNumber when the viewer can change the value.
 */
export function PropertyValue({ children, icon }: PropertyValueProps) {
  return (
    <span data-slot="property-value" className="inline-flex h-control-compact min-w-0 items-center gap-1.5 rounded-control bg-background-sunken px-2 text-xs tabular-nums text-foreground-secondary">
      {icon ? <span aria-hidden className="flex shrink-0 items-center text-foreground-tertiary [&_svg]:size-4">{icon}</span> : null}
      <span className="truncate">{children}</span>
    </span>
  );
}

import type { ComponentType, HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { Card } from "../card/card";

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: Ref<HTMLDivElement>;
  /** Metric label (e.g. “Pipeline”). */
  label: ReactNode;
  /** The number or short value — use tabular numerals via the default styles. */
  value: ReactNode;
  /** Optional context under the value (period, unit, delta). */
  detail?: ReactNode;
  /** @deprecated Prefer `detail`. */
  sublabel?: ReactNode;
  /** Optional leading icon next to the label. */
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  /** Extra classes on the value (e.g. `text-success`). */
  valueClassName?: string;
}

/**
 * A single labelled metric on a Card surface — pipeline totals, forecast,
 * overdue counts. Use in a `PageSummary` row or a metrics strip; not for
 * interactive cards (use `Card variant="interactive"`).
 */
export function StatCard({
  label,
  value,
  detail,
  sublabel,
  icon: Icon,
  valueClassName,
  className,
  ref,
  ...props
}: StatCardProps) {
  const context = detail ?? sublabel;
  return (
    <Card
      ref={ref}
      data-slot="stat-card"
      className={cn("min-w-0 gap-1 p-4", className)}
      {...props}
    >
      <p className="flex items-center gap-1.5 text-xs text-foreground-tertiary">
        {Icon ? <Icon aria-hidden className="size-3.5" /> : null}
        {label}
      </p>
      <p className={cn("break-words text-xl font-semibold tabular-nums text-foreground", valueClassName)}>
        {value}
      </p>
      {context != null ? <div className="text-xs text-foreground-tertiary">{context}</div> : null}
    </Card>
  );
}

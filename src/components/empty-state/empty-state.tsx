import type { LucideIcon } from "lucide-react";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";

export type EmptyStateDensity = "default" | "compact";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: Ref<HTMLDivElement>;
  /** Leading Lucide icon in a muted circle. */
  icon: LucideIcon;
  /** Short headline (one line). */
  title: ReactNode;
  /** One supporting sentence. */
  description: ReactNode;
  /** Label for the optional primary action. Requires `onAction`. */
  actionLabel?: string;
  /** Called when the action button is pressed. */
  onAction?: () => void;
  /** `compact` for drawers/columns; `default` for full pages. */
  density?: EmptyStateDensity;
}

/**
 * Empty result: icon + one line + optional action. Use when a list, board or
 * search has nothing to show — never a spinner or skeleton for “no data”.
 *
 * Keep the title short and the description to one sentence. For loading use
 * Skeleton / TopProgressBar; for errors use an AlertDialog or inline error.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  density = "default",
  className,
  ref,
  ...props
}: EmptyStateProps) {
  const compact = density === "compact";
  const showAction = Boolean(actionLabel && onAction);

  return (
    <div
      ref={ref}
      data-slot="empty-state"
      data-density={density}
      className={cn(
        "flex flex-col items-center justify-center px-4 text-center",
        compact ? "gap-3 py-8" : "gap-4 py-16",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-pill bg-muted",
          compact ? "size-9" : "size-12",
        )}
      >
        <Icon
          aria-hidden
          className={cn("text-foreground-tertiary", compact ? "size-4" : "size-6")}
          strokeWidth={1.5}
        />
      </div>
      <div className="flex flex-col items-center gap-1">
        <h3 className="text-sm font-medium text-foreground">{title}</h3>
        <p className="max-w-sm text-body text-foreground-tertiary">{description}</p>
      </div>
      {showAction ? (
        <Button size="sm" onPress={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

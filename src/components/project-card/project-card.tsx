import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { interactiveCard } from "../../lib/surface-styles";
import { Card } from "../card/card";

/** Reusable project summary with optional status, context and a prominent metric. */
export interface ProjectCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Visible title of the project card; provide it when the item needs a named heading. */
  title: ReactNode;
  /** Secondary line beneath the title in project card; provide it when a project needs context. */
  subtitle?: ReactNode;
  /** A Badge or another concise status indicator, when explicitly known. */
  status?: ReactNode;
  /** Optional project icon, avatar or colour marker supplied by the caller. */
  leading?: ReactNode;
  /** Descriptive label and formatted value; no currency assumptions are made. */
  metric?: { label: ReactNode; value: ReactNode; detail?: ReactNode };
  /** Secondary context such as team members or a progress indicator. */
  children?: ReactNode;
  /** Compact is useful in metric grids; standard gives details more breathing room. */
  size?: "compact" | "standard";
}

/**
 * Summarise a project in an overview or list. Supply explicit status rather than
 * inferring health, and use a normal Card for content unrelated to a project.
 * Actions should be real links or buttons supplied in the surrounding layout.
 */
export function ProjectCard({ title, subtitle, status, leading, metric, children, size = "standard", className, ...props }: ProjectCardProps) {
  return <Card
    data-slot="project-card"
    data-size={size}
    className={cn(
      // The shared card primitive owns the primary-tinted hover/press elevation.
      interactiveCard,
      "min-w-0 p-4",
      size === "compact" ? "gap-3" : "gap-4",
      className,
    )}
    {...props}
  >
    <div data-slot="project-card-header" className="flex min-w-0 items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {leading != null ? <div className="shrink-0">{leading}</div> : null}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div data-slot="project-card-title" className="truncate text-sm font-semibold tracking-tight text-foreground">{title}</div>
          {subtitle != null ? <div data-slot="project-card-subtitle" className="truncate text-xs text-foreground-tertiary">{subtitle}</div> : null}
        </div>
      </div>
      {status != null ? <div className="shrink-0">{status}</div> : null}
    </div>
    {metric ? <div className="flex flex-col gap-3">
      <div data-slot="project-card-metric" className="flex flex-col gap-0.5">
        <div className="text-xs text-foreground-tertiary">{metric.label}</div>
        <div className="text-xl font-semibold tracking-tight tabular-nums text-foreground">{metric.value}</div>
        {metric.detail != null ? <div className="text-xs text-foreground-tertiary">{metric.detail}</div> : null}
      </div>
      {children != null ? <div data-slot="project-card-context" className="text-body text-foreground-secondary">{children}</div> : null}
    </div> : children != null ? <div data-slot="project-card-context" className="text-body text-foreground-secondary">{children}</div> : null}
  </Card>;
}

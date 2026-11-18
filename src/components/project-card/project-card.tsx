import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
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
  return <Card data-slot="project-card" data-size={size} className={cn("min-w-0 gap-4", metric && "justify-between", size === "compact" ? "p-4" : "p-6", className)} {...props}>
    <div className="flex min-w-0 items-start gap-3">
      {leading != null ? <div className="shrink-0">{leading}</div> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div data-slot="project-card-title" className="truncate text-sm font-semibold text-foreground">{title}</div>
        {subtitle != null ? <div className="text-xs text-foreground-tertiary">{subtitle}</div> : null}
      </div>
      {status != null ? <div className="shrink-0">{status}</div> : null}
    </div>
    {metric ? <div className="flex flex-col gap-4">
      <div data-slot="project-card-metric" className="flex flex-col gap-1">
        <div className="text-xs text-foreground-tertiary">{metric.label}</div>
        <div className="text-lg font-semibold tabular-nums text-foreground">{metric.value}</div>
        {metric.detail != null ? <div className="text-xs text-foreground-tertiary">{metric.detail}</div> : null}
      </div>
      {children != null ? <div data-slot="project-card-context" className="text-body text-foreground-secondary">{children}</div> : null}
    </div> : children != null ? <div data-slot="project-card-context" className="text-body text-foreground-secondary">{children}</div> : null}
  </Card>;
}

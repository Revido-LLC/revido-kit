import { useId, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref, type SVGAttributes } from "react";
import { cn } from "../../lib/cn";

export const STATUS_CATEGORIES = [
  "backlog",
  "todo",
  "in-progress",
  "in-review",
  "done",
  "cancelled",
  "blocked",
] as const;

/** The status category a workflow status belongs to (not the status itself). */
export type StatusCategory = (typeof STATUS_CATEGORIES)[number];

/** Default colour per category, as a token utility (overridden by `color`). */
const DEFAULT_COLOR: Record<StatusCategory, string> = {
  backlog: "text-foreground-tertiary",
  todo: "text-foreground-tertiary",
  "in-progress": "text-warning",
  "in-review": "text-primary",
  done: "text-primary",
  cancelled: "text-foreground-quaternary",
  blocked: "text-destructive",
};

/** A pie slice of the inner disc, from 12 o'clock clockwise. */
function pie(fraction: number) {
  const r = 3.5;
  const angle = fraction * 2 * Math.PI;
  const x = 7 + r * Math.sin(angle);
  const y = 7 - r * Math.cos(angle);
  const large = fraction > 0.5 ? 1 : 0;
  return `M7 7 L7 ${7 - r} A${r} ${r} 0 ${large} 1 ${x.toFixed(3)} ${y.toFixed(3)} Z`;
}

function Glyph({ category, maskId }: { category: StatusCategory; maskId: string }) {
  const ring = <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" />;
  switch (category) {
    case "backlog":
      return <circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="1.4 1.74" />;
    case "todo":
      return ring;
    case "in-progress":
      return (
        <>
          {ring}
          <path d={pie(0.5)} fill="currentColor" />
        </>
      );
    case "in-review":
      return (
        <>
          {ring}
          <path d={pie(0.75)} fill="currentColor" />
        </>
      );
    case "blocked":
      return (
        <>
          {ring}
          <path d="M3 11 L11 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </>
      );
    case "done":
    case "cancelled":
      // A filled disc with the mark cut out, so it reads on any surface.
      return (
        <>
          <mask id={maskId}>
            <rect width="14" height="14" fill="white" />
            {category === "done" ? (
              <path d="M4.25 7.25 L6.1 9.1 L9.75 5.1" fill="none" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            ) : (
              <path d="M4.9 4.9 L9.1 9.1 M9.1 4.9 L4.9 9.1" stroke="black" strokeWidth="1.5" strokeLinecap="round" />
            )}
          </mask>
          <circle cx="7" cy="7" r="7" fill="currentColor" mask={`url(#${maskId})`} />
        </>
      );
  }
}

export interface StatusIconProps extends Omit<SVGAttributes<SVGSVGElement>, "color"> {
  ref?: Ref<SVGSVGElement>;
  category: StatusCategory;
  /** Any CSS colour or `var(--token)`. Defaults to the category's token colour. */
  color?: string;
  /** Pixel size (square). Default 14. */
  size?: number;
  /** Accessible name. Omit when visible text names the status (decorative). */
  label?: string;
}

/**
 * Linear-style status glyph, drawn per status **category**: backlog (dashed
 * ring), todo (ring), in progress (half), in review (three quarters), done
 * (filled check), cancelled (filled x), blocked (ring with a bar).
 *
 * Use it in rows, kanban cards and pickers, always next to the status name
 * (or with `label`). Pass `color` to use a workflow's own status hue. For a
 * labelled status use StatusLabel; for non-status chips use Badge.
 */
export function StatusIcon({ category, color, size = 14, label, className, style, ref, ...props }: StatusIconProps) {
  const maskId = `status-icon-${useId().replace(/:/g, "")}`;
  return (
    <svg
      ref={ref}
      viewBox="0 0 14 14"
      width={size}
      height={size}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      focusable="false"
      data-slot="status-icon"
      data-category={category}
      className={cn("shrink-0", !color && DEFAULT_COLOR[category], className)}
      style={color ? ({ color, ...style } as CSSProperties) : style}
      {...props}
    >
      <Glyph category={category} maskId={maskId} />
    </svg>
  );
}

export interface StatusLabelProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
  category: StatusCategory;
  /** Icon colour (any CSS colour or `var(--token)`); the text stays neutral. */
  color?: string;
  /** The status name, e.g. "In review". */
  children: ReactNode;
}

/**
 * Status icon + status name — the standard way to show a work item's status.
 * Colour is never the only cue: the text carries the meaning.
 */
export function StatusLabel({ category, color, children, className, ref, ...props }: StatusLabelProps) {
  return (
    <span
      ref={ref}
      data-slot="status-label"
      data-category={category}
      className={cn("inline-flex min-w-0 items-center gap-1.5 text-body text-foreground", className)}
      {...props}
    >
      <StatusIcon category={category} color={color} />
      <span className="truncate">{children}</span>
    </span>
  );
}

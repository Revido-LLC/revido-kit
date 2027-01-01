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
  "in-review": "text-primary-text",
  done: "text-success",
  cancelled: "text-foreground-tertiary",
  blocked: "text-destructive",
};

function Glyph({ category, maskId, customColor }: { category: StatusCategory; maskId: string; customColor: boolean }) {
  // Workflow hues can be very pale on raised surfaces. Theme foreground keeps
  // their glyphs legible without changing the consumer's stored status colour.
  const ink = customColor ? "color-mix(in oklab, currentColor 50%, var(--foreground))" : "currentColor";
  const ring = <circle cx="7" cy="7" r="6" fill="none" stroke={ink} strokeWidth="1.5" />;
  switch (category) {
    case "backlog":
      return <circle cx="7" cy="7" r="6" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="1.4 1.74" />;
    case "todo":
      return ring;
    case "in-progress":
    case "in-review":
      return (
        <>
          {ring}
          {/* A full-width circular stroke is a disc sector, starting at noon.
              The inherited variable also lets a board lane supply progress. */}
          <circle data-slot="status-progress" cx="7" cy="7" r="1.75" fill="none"
            stroke={ink} strokeWidth="3.5" pathLength="1"
            strokeDasharray={`var(--status-progress, ${category === "in-review" ? 0.75 : 0.5}) 1`}
            transform="rotate(-90 7 7)" />
        </>
      );
    case "blocked":
      return (
        <>
          {ring}
          <path d="M4 7 H10" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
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
          <circle cx="7" cy="7" r="7" fill={ink} mask={`url(#${maskId})`} />
        </>
      );
  }
}

export interface StatusIconProps extends Omit<SVGAttributes<SVGSVGElement>, "color"> {
  ref?: Ref<SVGSVGElement>;
  /** Status category; sets the glyph and its colour. */
  category: StatusCategory;
  /** Any CSS colour or `var(--token)`. Defaults to the category's token colour. */
  color?: string;
  /** Filled fraction (0–1) within an active category, in workflow position order.
   * May also be inherited from --status-progress on a containing board lane. */
  progress?: number;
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
 * (or with `label`). Pass `color` for a workflow hue and `progress` for its position within a category. For a
 * labelled status use StatusLabel; for non-status chips use Badge.
 */
export function StatusIcon({ category, color, progress, size = 14, label, className, style, ref, ...props }: StatusIconProps) {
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
      className={cn("shrink-0", color ? "text-(--status-color)" : DEFAULT_COLOR[category], className)}
      style={{ ...(color ? { "--status-color": color } : {}), ...(progress !== undefined ? { "--status-progress": Math.max(0, Math.min(1, progress)) } : {}), ...style } as CSSProperties}
      {...props}
    >
      <Glyph category={category} maskId={maskId} customColor={Boolean(color)} />
    </svg>
  );
}

export interface StatusLabelProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
  /** Status category; sets the glyph and its colour. */
  category: StatusCategory;
  /** Icon colour (any CSS colour or `var(--token)`); the text stays neutral. */
  color?: string;
  /** Filled fraction (0–1) within an active category. */
  progress?: number;
  /** The status name, e.g. "In review". */
  children: ReactNode;
}

/**
 * Status icon + status name — the standard way to show a work item's status.
 * Colour is never the only cue: the text carries the meaning.
 */
export function StatusLabel({ category, color, progress, children, className, ref, ...props }: StatusLabelProps) {
  return (
    <span
      ref={ref}
      data-slot="status-label"
      data-category={category}
      className={cn("inline-flex min-w-0 items-center gap-1.5 text-body text-foreground", className)}
      {...props}
    >
      {/* The label sits in a line of text by its first part. An empty character gives the glyph the baseline of the text. */}
      <span className="inline-flex shrink-0 items-center before:w-0 before:content-['\200b']">
        <StatusIcon category={category} color={color} progress={progress} />
      </span>
      <span className="truncate">{children}</span>
    </span>
  );
}

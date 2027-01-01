import type { LucideIcon } from "lucide-react";
import type { CSSProperties, HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { Icon, type IconSize, type IconTone } from "./icon";
import { resolveIcon, type IconName } from "./icon-registry";

export type IconTileSize = "sm" | "md" | "lg";
export type IconTileShape = "square" | "circle";
export type IconTileVariant = "soft" | "outline" | "solid" | "ring" | "dot";

const SIZES: Record<IconTileSize, { className: string; radius: string; iconSize: IconSize }> = {
  sm: { className: "size-(--size-step-6)", radius: "rounded-sm", iconSize: "xs" },
  md: { className: "size-(--size-step-8)", radius: "rounded-control", iconSize: "md" },
  lg: { className: "size-(--size-step-10)", radius: "rounded-control", iconSize: "lg" },
};

const SOFT: Record<IconTone, string> = {
  default: "bg-background-sunken",
  secondary: "bg-background-sunken",
  tertiary: "bg-background-sunken",
  primary: "bg-primary-subtle",
  success: "bg-success-subtle",
  warning: "bg-warning-subtle",
  danger: "bg-destructive-subtle",
  info: "bg-info-subtle",
};

/** The halo (the border) and the thin line inside it. Both stay inside the tile, so a ringed tile is as large as its neighbours. */
const RING: Record<IconTone, string> = {
  default: "border-foreground/4 inset-ring-border",
  secondary: "border-foreground/4 inset-ring-border",
  tertiary: "border-foreground/4 inset-ring-border",
  primary: "border-primary/8 inset-ring-primary/25",
  success: "border-success/8 inset-ring-success/25",
  warning: "border-warning/8 inset-ring-warning/25",
  danger: "border-destructive/8 inset-ring-destructive/25",
  info: "border-info/8 inset-ring-info/25",
};

const SOLID: Record<IconTone, { background: string; foreground: string }> = {
  default: { background: "bg-foreground", foreground: "text-background" },
  secondary: { background: "bg-foreground-secondary", foreground: "text-background" },
  tertiary: { background: "bg-foreground-tertiary", foreground: "text-background" },
  primary: { background: "bg-primary", foreground: "text-primary-foreground" },
  success: { background: "bg-success", foreground: "text-success-foreground" },
  warning: { background: "bg-warning", foreground: "text-warning-foreground" },
  danger: { background: "bg-destructive", foreground: "text-destructive-foreground" },
  info: { background: "bg-info", foreground: "text-info-foreground" },
};

export interface IconTileProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children" | "role" | "aria-label" | "aria-hidden"> {
  ref?: Ref<HTMLSpanElement>;
  /** Lucide component to render, e.g. `as={Inbox}`. */
  as?: LucideIcon;
  /** Registered Lucide kebab name for JSON composition. Supply name or as. */
  name?: IconName;
  /** Container: sm 24px, md 32px (default), lg 40px. */
  size?: IconTileSize;
  /** Optional glyph size; otherwise sm/md/lg tiles use xs/md/lg icons. */
  iconSize?: IconSize;
  /** square (control radius) or circle. */
  shape?: IconTileShape;
  /** soft tint (default), outline (a raised tile with a line and a small shadow; the glyph carries the tone), solid with on-colour glyph, ring with a soft halo inside the tile's own size, or an 8px dot without a glyph. */
  variant?: IconTileVariant;
  /** Semantic role; default/secondary/tertiary use neutral surfaces. */
  tone?: IconTone;
  /** Accessible name. Omit when nearby text already names the marker. */
  label?: string;
  /** Stored entity-identification colors, preserved through scoped CSS variables. Standard UI uses tone. */
  colors?: { background: string; foreground?: string };
}

/**
 * A tinted Lucide marker for empty states, settings, notifications and entities.
 * Use Icon for plain inline glyphs and Button for actions; the tile itself is
 * non-interactive. A labelled tile is one image with a decorative child SVG.
 * Semantic fill/foreground pairs work in both light and dark themes.
 * Use colors only for stored entity colors (not feedback intent); the app
 * supplies the existing background/foreground pair. Dot markers need no glyph.
 */
export function IconTile({
  as,
  name,
  size = "md",
  iconSize,
  shape = "square",
  variant = "soft",
  tone = "default",
  label,
  colors,
  className,
  ref,
  style,
  ...props
}: IconTileProps) {
  const Glyph = name === undefined ? as : resolveIcon(name);
  if (!Glyph && variant !== "dot") return null;
  const dimensions = SIZES[size];
  return (
    <span
      {...props}
      ref={ref}
      data-slot="icon-tile"
      data-size={size}
      data-shape={variant === "dot" ? "circle" : shape}
      data-tone={tone}
      data-variant={variant}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      style={{ ...style, ...(colors ? { "--icon-tile-background": colors.background, "--icon-tile-foreground": colors.foreground } : {}) } as CSSProperties}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        variant === "dot" ? "size-(--size-step-2) rounded-pill forced-data" : [dimensions.className, shape === "circle" ? "rounded-pill" : dimensions.radius],
        colors && "bg-(--icon-tile-background)",
        !colors && (variant === "soft" || variant === "ring") && SOFT[tone],
        variant === "outline" && ["border border-border shadow-control", !colors && "bg-background-control"],
        variant === "ring" && ["bg-clip-padding inset-ring-1", size === "sm" ? "border-2" : "border-4", RING[tone]],
        !colors && (variant === "solid" || variant === "dot") && SOLID[tone].background,
        className,
      )}
    >
      {variant !== "dot" ? <Icon as={Glyph} size={iconSize ?? dimensions.iconSize} tone={tone} className={colors?.foreground ? "text-(--icon-tile-foreground)" : variant === "solid" ? SOLID[tone].foreground : undefined} /> : null}
    </span>
  );
}

import type { LucideIcon, LucideProps } from "lucide-react";
import { cn } from "../../lib/cn";
import { iconRegistry, type IconName } from "./icon-registry";

/** Available optical sizes: 12, 14, 16, 20 and 24px. */
export const ICON_SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
export type IconSize = (typeof ICON_SIZES)[number];

/** Semantic colour roles shared by Icon and IconTile. */
export const ICON_TONES = ["default", "secondary", "tertiary", "primary", "success", "warning", "danger", "info"] as const;
export type IconTone = (typeof ICON_TONES)[number];

const SIZES: Record<IconSize, { pixels: number; stroke: number; className: string }> = {
  xs: { pixels: 12, stroke: 1.25, className: "size-(--size-step-3)" },
  sm: { pixels: 14, stroke: 1.25, className: "size-(--size-step-3-5)" },
  md: { pixels: 16, stroke: 1.5, className: "size-(--size-step-4)" },
  lg: { pixels: 20, stroke: 1.5, className: "size-(--size-step-5)" },
  xl: { pixels: 24, stroke: 1.75, className: "size-(--size-step-6)" },
};

const TONES: Record<IconTone | "inherit", string> = {
  inherit: "text-inherit",
  default: "text-foreground",
  secondary: "text-foreground-secondary",
  tertiary: "text-foreground-tertiary",
  primary: "text-primary-text",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  info: "text-info",
};

export interface IconProps extends Omit<LucideProps, "size" | "strokeWidth" | "color" | "absoluteStrokeWidth" | "nonScalingStroke" | "children" | "role" | "aria-label" | "aria-hidden"> {
  /** Lucide component to render, e.g. `as={Inbox}`. */
  as?: LucideIcon;
  /** Registered Lucide kebab name for JSON composition. Supply name or as. */
  name?: IconName;
  /** Optical size; md (16px) by default. Strokes are 1.25 / 1.5 / 1.75px. */
  size?: IconSize;
  /** Semantic text color. The default follows Button and Link labels inside those actions. Use `inherit` elsewhere to match surrounding text. */
  tone?: IconTone | "inherit";
  /** Accessible name for a standalone image. Omit beside visible text. */
  label?: string;
}

/**
 * A Lucide glyph with optical sizing, semantic colour and accessible naming.
 * Use beside labels or in a labelled Button. For a tinted entity marker use
 * IconTile. A label exposes role="img"; otherwise the glyph is decorative.
 * This is a display primitive with no keyboard interaction.
 */
export function Icon({ as, name, size = "md", tone = "default", label, className, ref, ...props }: IconProps) {
  const Glyph = name === undefined ? as : Object.hasOwn(iconRegistry, name) ? iconRegistry[name] : undefined;
  if (!Glyph) return null;
  const optical = SIZES[size];
  return (
    <Glyph
      {...props}
      ref={ref}
      data-slot="icon"
      data-size={size}
      data-tone={tone}
      size={optical.pixels}
      strokeWidth={optical.stroke}
      nonScalingStroke
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn("inline-block shrink-0", optical.className, TONES[tone], className)}
    />
  );
}

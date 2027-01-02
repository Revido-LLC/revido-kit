import type { HTMLAttributes, Ref } from "react";
import { Badge, type BadgeSize } from "../badge/badge";
import { StatusIcon, StatusLabel } from "../status-icon/status-icon";
import type { StatusSet } from "./define-statuses";

export interface StatusProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  ref?: Ref<HTMLSpanElement>;
  /** The statuses, from `defineStatuses`. */
  of: StatusSet;
  /** The value to show. One the definition does not have reads as its own words, in gray. */
  value: string;
  /**
   * `badge` is a tinted chip, `label` a glyph or dot with plain text for dense lists.
   * @default "label" for a workflow (a status with a `category`), otherwise "badge"
   */
  variant?: "badge" | "label";
  /** Height of the badge. @default "md", and for a label "sm", the height of a line of text */
  size?: BadgeSize;
}

/**
 * The status of something, looking the same wherever it shows. The words and colors live in one `defineStatuses`, so a
 * screen never picks a color by itself. For a kind instead of a state (a tag, a type) use Badge with a category tone.
 */
export function Status({ of, value, variant, size, ...props }: StatusProps) {
  const { label, tone, category, color, progress } = of.get(value);
  const look = variant ?? (category ? "label" : "badge");
  if (look === "label" && category) return <StatusLabel {...props} data-status={value} category={category} color={color} progress={progress}>{label}</StatusLabel>;
  return (
    <Badge {...props} data-status={value} tone={tone} size={size ?? (look === "label" ? "sm" : undefined)} variant={look === "label" ? "plain" : undefined} icon={category ? <StatusIcon category={category} color={color} progress={progress} /> : undefined}>
      {label}
    </Badge>
  );
}

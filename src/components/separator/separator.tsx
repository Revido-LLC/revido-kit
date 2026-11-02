"use client";

import type { Ref } from "react";
import { Separator as AriaSeparator, type SeparatorProps as AriaSeparatorProps } from "react-aria-components";
import { cn } from "../../lib/cn";

export interface SeparatorProps extends AriaSeparatorProps {
  ref?: Ref<HTMLElement>;
}

/**
 * A 1px quiet-but-legible rule (`border-strong`) between groups of content (React Aria Separator:
 * `<hr>` horizontally, `role="separator"` vertically).
 *
 * Use it inside a surface (between card sections, toolbar groups, menu
 * sections). Don't use it for page structure or to box content — spacing and
 * surfaces do that.
 */
export function Separator({ orientation = "horizontal", className, ...props }: SeparatorProps) {
  return (
    <AriaSeparator
      orientation={orientation}
      data-slot="separator"
      data-orientation={orientation}
      className={cn(
        "shrink-0 border-0 border-border-strong",
        orientation === "vertical" ? "h-auto w-0 self-stretch border-l" : "h-0 w-full border-t",
        className,
      )}
      {...props}
    />
  );
}

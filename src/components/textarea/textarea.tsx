import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { inputStyles } from "../input/input";

export type TextareaProps = ComponentProps<"textarea">;

/**
 * Multi-line text input: a native `<textarea>` (every textarea prop and
 * `ref`) styled like Input, at least 80px tall and growing with its content
 * where `field-sizing` is supported.
 *
 * For new forms with a label and validation, use `<TextField multiline>`.
 */
export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(inputStyles, "flex field-sizing-content min-h-20 py-1.5", className)}
      {...props}
    />
  );
}

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { inputStyles } from "../input/input";

export type TextareaProps = ComponentProps<"textarea">;

/**
 * Multi-line text input: a native `<textarea>` (every textarea prop and
 * `ref`) styled like Input, with four rows by default and growing with its content
 * where `field-sizing` is supported.
 *
 * For new forms with a label and validation, use `<TextField multiline>`.
 */
export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(inputStyles, "flex field-sizing-content py-1.5", className)}
      rows={rows}
      {...props}
    />
  );
}

import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { controlMultilineVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";

export type TextareaProps = ComponentProps<"textarea"> & {
  /** Control size for the textarea; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the textarea; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
};

/**
 * Multi-line text input: a native `<textarea>` (every textarea prop and
 * `ref`) styled like Input, with four rows by default and growing with its content
 * where `field-sizing` is supported.
 *
 * For new forms with a label and validation, use `<TextField multiline>`.
 */
export function Textarea({ className, rows = 4, size = "md", variant = "default", ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(controlMultilineVariants({ size, variant }), "flex field-sizing-content py-1.5", className)}
      rows={rows}
      {...props}
    />
  );
}

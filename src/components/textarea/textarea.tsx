import type { ComponentProps, CSSProperties, ReactElement } from "react";
import type { Complete, NeedsHandler } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { controlMultilineVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";

export type TextareaProps = ComponentProps<"textarea"> & {
  /** Lines the empty field has room for; longer text makes it grow. Without it the field starts at one line, or at four in a browser that cannot grow it. The room is measured with the Kit's own padding: a class with more padding, such as `py-4`, takes it from the lines. */
  rows?: number;
  /** Control size for the textarea; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the textarea; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
};

/**
 * Multi-line text input: a native `<textarea>` (every textarea prop and
 * `ref`) styled like Input. It starts at `rows` lines, or at one without `rows`, and
 * grows with its content. A browser without `field-sizing` keeps it at `rows` lines, or four.
 *
 * For new forms with a label and validation, use `<TextField multiline>`.
 */
export function Textarea<P extends TextareaProps>(props: Complete<P, TextareaProps, NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement | null;
export function Textarea({ className, rows, size = "md", variant = "default", style, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        controlMultilineVariants({ size, variant }),
        "flex field-sizing-content py-1.5",
        // size-exception: the caller asks for this height with `rows`, which a field sized by its content ignores. It is
        // the smallest height for that many lines: text, padding and border.
        rows !== undefined && "min-h-[calc(var(--textarea-rows)*1lh+var(--size-step-3)+2px)]",
        className,
      )}
      style={rows === undefined ? style : { "--textarea-rows": rows, ...style } as CSSProperties}
      rows={rows ?? 4}
      {...props}
    />
  );
}

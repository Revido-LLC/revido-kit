import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { controlInputVariants, type ControlShape, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import type { FieldSize } from "../field/field";

/**
 * Shared field-surface classes for every text-like control (Input, Textarea,
 * Select/ComboBox triggers, NumberField, DatePicker). Covers native
 * `aria-invalid` and React Aria's `data-invalid` / `data-disabled`.
 */
export const inputStyles = controlInputVariants();

/** Single-line sizing on top of `inputStyles` (also styles `type="file"`). */
export const singleLineStyles = cn(
  "py-1",
  "file:pe-2 file:inline-flex file:h-(--size-step-6) file:border-0 file:bg-transparent file:text-body file:font-medium file:text-foreground",
);

export type InputProps = Omit<ComponentProps<"input">, "size"> & {
  /**
   * `"sm"`, `"md"` (default), or `"lg"`, matching Button, Select and SearchField.
   * Deprecated: a number is the native `size` attribute (width in characters); pass `size` as
   * `"md" | "compact"`. Numeric `size` is forwarded to the native attribute for compatibility and keeps md.
   */
  size?: FieldSize | number;
  /** Visual treatment for the input; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar. */
  shape?: ControlShape;
};

/**
 * Single-line text input: a native `<input>` with every input prop and `ref`,
 * so it works with react-hook-form `register`, `name`/form posts and Radix
 * wrappers. 32px tall (`size="compact"`: 28px), 6px radius, cobalt focus halo; set `aria-invalid` for
 * the error border.
 *
 * Pair it with Label (`htmlFor`) in existing forms. New forms should prefer
 * TextField (label, description and validation wired by React Aria).
 */
export function Input({ className, type, size = "md", variant = "default", shape = "control", ...props }: InputProps) {
  const fieldSize: ControlSize = typeof size === "number" ? "md" : size;
  return (
    <input
      type={type}
      size={typeof size === "number" ? size : undefined}
      data-slot="input"
      data-size={fieldSize}
      className={cn(controlInputVariants({ size: fieldSize, variant, shape }), singleLineStyles, className)}
      {...props}
    />
  );
}

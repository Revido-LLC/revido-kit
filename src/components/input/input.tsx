import type { ComponentProps, ReactElement } from "react";
import type { Complete, NeedsInputHandler } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { controlInputVariants, type ControlShape, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { FieldTouchArea } from "../../lib/field-touch-area";
import { inputHints } from "../../lib/input-hints";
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
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. */
  shape?: ControlShape;
  /**
   * Makes the input 44px high to press on touch screens, as in `TextField`; it looks the same. It puts an element around
   * the input, which then fills that element: set a width on the parent, not with `className`.
   * @default false
   */
  hasTouchArea?: boolean;
};

/**
 * Single-line text input: a native `<input>` with every input prop and `ref`,
 * so it works with react-hook-form `register`, `name`/form posts and Radix
 * wrappers. 32px tall (`size="compact"`: 28px), 6px radius, cobalt focus halo; set `aria-invalid` for
 * the error border. On touch screens it is 32px to press too, unless you set `hasTouchArea`.
 *
 * Pair it with Label (`htmlFor`) in existing forms. New forms should prefer
 * TextField (label, description and validation wired by React Aria).
 */
export function Input<P extends InputProps>(props: Complete<P, InputProps, NeedsInputHandler<P>>): ReactElement | null;
export function Input({ className, type, size = "md", variant = "default", shape = "control", hasTouchArea = false, ...props }: InputProps) {
  const fieldSize: ControlSize = typeof size === "number" ? "md" : size;
  const input = (
    <input
      type={type}
      size={typeof size === "number" ? size : undefined}
      data-slot="input"
      data-size={fieldSize}
      className={cn(controlInputVariants({ size: fieldSize, variant, shape }), singleLineStyles, className)}
      {...inputHints(type)}
      {...props}
    />
  );
  return hasTouchArea ? <FieldTouchArea>{input}</FieldTouchArea> : input;
}

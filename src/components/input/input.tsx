import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";
import type { FieldSize } from "../field/field";

/**
 * Shared field-surface classes for every text-like control (Input, Textarea,
 * Select/ComboBox triggers, NumberField, DatePicker). Covers native
 * `aria-invalid` and React Aria's `data-invalid` / `data-disabled`.
 */
export const inputStyles = cn(
  "w-full min-w-0 rounded-control border border-input bg-background-raised px-2.5 text-body text-foreground",
  "placeholder:text-foreground-quaternary selection:bg-primary selection:text-primary-foreground",
  "transition-[border-color,box-shadow,background-color] duration-(--duration-fast) ease-standard",
  "outline-none hover:border-border-strong focus:border-ring focus:ring-3 focus:ring-ring/35",
  "aria-invalid:border-destructive aria-invalid:focus:ring-destructive/25",
  "data-invalid:border-destructive data-invalid:focus:ring-destructive/25",
  "disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50",
);

/** Single-line sizing on top of `inputStyles` (also styles `type="file"`). */
export const singleLineStyles = cn(
  "h-control py-1",
  "file:pe-2 file:inline-flex file:h-(--size-step-6) file:border-0 file:bg-transparent file:text-body file:font-medium file:text-foreground",
);

export type InputProps = Omit<ComponentProps<"input">, "size"> & {
  /**
   * `"md"` (32px, default) or `"compact"` (28px, `text-xs`), matching Select and SearchField.
   * Deprecated: a number is the native `size` attribute (width in characters); pass `size` as
   * `"md" | "compact"`. Numeric `size` is forwarded to the native attribute for compatibility and keeps md.
   */
  size?: FieldSize | number;
};

/** Mirrors `fieldControlVariants.compact`; tailwind-merge swaps the md height, padding and text. */
const compactStyles = "h-control-compact px-2 text-xs";

/**
 * Single-line text input: a native `<input>` with every input prop and `ref`,
 * so it works with react-hook-form `register`, `name`/form posts and Radix
 * wrappers. 32px tall (`size="compact"`: 28px), 6px radius, cobalt focus halo; set `aria-invalid` for
 * the error border.
 *
 * Pair it with Label (`htmlFor`) in existing forms. New forms should prefer
 * TextField (label, description and validation wired by React Aria).
 */
export function Input({ className, type, size = "md", ...props }: InputProps) {
  const fieldSize: FieldSize = size === "compact" ? "compact" : "md";
  return (
    <input
      type={type}
      size={typeof size === "number" ? size : undefined}
      data-slot="input"
      data-size={fieldSize}
      className={cn(inputStyles, singleLineStyles, fieldSize === "compact" && compactStyles, className)}
      {...props}
    />
  );
}

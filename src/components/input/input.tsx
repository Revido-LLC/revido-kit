import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

/**
 * Shared field-surface classes for every text-like control (Input, Textarea,
 * Select/ComboBox triggers, NumberField, DatePicker). Covers native
 * `aria-invalid` and React Aria's `data-invalid` / `data-disabled`.
 */
export const inputStyles = cn(
  "w-full min-w-0 rounded-control border border-input bg-background-raised px-2.5 text-body text-foreground",
  "placeholder:text-foreground-quaternary selection:bg-primary selection:text-primary-foreground",
  "transition-[border-color,box-shadow,background-color] duration-(--duration-fast) ease-standard",
  "outline-none hover:border-border-strong focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35",
  "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/25",
  "data-invalid:border-destructive data-invalid:focus-visible:ring-destructive/25",
  "disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50",
);

/** Single-line sizing on top of `inputStyles` (also styles `type="file"`). */
export const singleLineStyles = cn(
  "h-control py-1",
  "file:mr-2 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-body file:font-medium file:text-foreground",
);

export type InputProps = ComponentProps<"input">;

/**
 * Single-line text input: a native `<input>` with every input prop and `ref`,
 * so it works with react-hook-form `register`, `name`/form posts and Radix
 * wrappers. 32px tall, 6px radius, cobalt focus halo; set `aria-invalid` for
 * the error border.
 *
 * Pair it with Label (`htmlFor`) in existing forms. New forms should prefer
 * TextField (label, description and validation wired by React Aria).
 */
export function Input({ className, type, ...props }: InputProps) {
  return <input type={type} data-slot="input" className={cn(inputStyles, singleLineStyles, className)} {...props} />;
}

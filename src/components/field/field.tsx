"use client";

import { controlVariants, touchText, type ControlShape, type ControlSize } from "../../lib/control-styles";
import type { ReactNode } from "react";
import {
  FieldError as AriaFieldError,
  Label as AriaLabel,
  Text,
  type FieldErrorProps as AriaFieldErrorProps,
  type LabelProps as AriaLabelProps,
  type TextProps,
  type ValidationResult,
} from "react-aria-components";
import { cn } from "../../lib/cn";

/**
 * Shared class strings for form fields. Every Kit form control (TextField,
 * Select, ComboBox, NumberField, SearchField, DatePicker, CheckboxGroup,
 * RadioGroup) builds its label / help / error rows from these, so a field looks
 * the same whatever control sits inside it.
 */
export const fieldStyles = {
  /** Vertical stack: label, control, description, error. */
  root: "group/field relative flex min-w-0 flex-col gap-1.5",
  // Required marker (last line): React Aria sets data-required on the field root when `isRequired`.
  label: [
    "w-fit max-w-full cursor-default text-xs font-medium text-foreground-secondary group-data-[disabled]/field:opacity-50",
    "group-data-[required]/field:after:ps-0.5 group-data-[required]/field:after:text-destructive group-data-[required]/field:after:content-['*']",
  ].join(" "),
  description: "text-xs text-foreground-tertiary",
  error: "text-xs text-destructive",
} as const;

/**
 * The input-like frame shared by text-entry controls (NumberField, SearchField,
 * ComboBox, DateField/DatePicker) and the Select trigger: 32px tall (28 compact),
 * 6px radius (`shape="button"` for the corners of the theme's buttons), `border-input` on `background-control`, cobalt focus-visible halo.
 * On touch screens its text is 16px at every size, also in a Select, so fields beside each other match.
 */
export const fieldControlVariants = ({ size, variant, shape }: { size?: ControlSize; variant?: "default" | "subtle" | "ghost"; shape?: ControlShape } = {}) =>
  `flex w-full items-center gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 ${controlVariants({ size, variant, shape })} ${touchText}`;

/** Classes for the bare `<input>` inside a field frame. */
export const fieldInputClassName =
  "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-foreground-tertiary disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden";

export type FieldSize = ControlSize;

export interface FieldAdornmentProps {
  /** Short, quiet content: a currency symbol or code, a unit, an icon. */
  children: ReactNode;
  className?: string;
}

/**
 * A quiet unit inside the edge of a field frame (`€`, `EUR`, `%`, `kg`, an icon), before or after the value.
 * Pressing it focuses the field's input, so the whole frame reads as one control. Interactive children (a unit
 * button) keep their own press. The one adornment mechanism: TextField and NumberField render it through their
 * `startAdornment` / `endAdornment` props inside the shared field frame. Not exported from the package. @internal
 */
export function FieldAdornment({ children, className }: FieldAdornmentProps) {
  return (
    <span
      data-slot="field-adornment"
      className={cn("flex shrink-0 select-none items-center gap-1 text-foreground-tertiary tabular-nums", className)}
      onMouseDown={(event) => {
        if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [role=button]")) return;
        const input = event.currentTarget.parentElement?.querySelector("input");
        if (!input) return;
        event.preventDefault();
        input.focus();
      }}
    >
      {children}
    </span>
  );
}

export interface FieldLabelProps extends AriaLabelProps {}

/**
 * The visible label of a Kit form field (12px, medium). Inside a React Aria
 * field (TextField, Select, …) it is wired to the control automatically.
 * Standalone, pass `htmlFor`. Not for headings or section titles.
 */
export function FieldLabel({ className, ...props }: FieldLabelProps) {
  return <AriaLabel data-slot="field-label" {...props} className={cn(fieldStyles.label, className)} />;
}

export interface FieldDescriptionProps extends Omit<TextProps, "slot"> {}

/**
 * Help text under a field (12px, tertiary). Linked via `aria-describedby`
 * when rendered inside a React Aria field. Keep it to one short sentence.
 */
export function FieldDescription({ className, ...props }: FieldDescriptionProps) {
  return (
    <Text
      data-slot="field-description"
      slot="description"
      {...props}
      className={cn(fieldStyles.description, className)}
    />
  );
}

export interface FieldErrorProps extends AriaFieldErrorProps {}

/**
 * Validation message for a field (12px, destructive). Only renders while the
 * field is invalid; the text comes from `children` or native/`validate` errors.
 */
export function FieldError({ className, ...props }: FieldErrorProps) {
  return (
    <AriaFieldError
      data-slot="field-error"
      {...props}
      className={cn(fieldStyles.error, typeof className === "string" ? className : undefined)}
    />
  );
}

/** Props every Kit field accepts for its label / help / error rows. */
export interface FieldChromeProps {
  /** Visible label. Omit only when an `aria-label` names the field. */
  label?: ReactNode;
  /** One short sentence of help under the control. */
  description?: ReactNode;
  /** Error text shown while the field is invalid (or a function of the validation result). */
  errorMessage?: string | ((validation: ValidationResult) => string);
}

/** Description + error rows; used inside every Kit field component. */
export function FieldHelp({ description, errorMessage }: Pick<FieldChromeProps, "description" | "errorMessage">) {
  return (
    <>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </>
  );
}

/**
 * Splits `data-*` attributes off a props object. Kit toggles render a React Aria
 * `*Field` wrapper around a `*Button`; consumer `data-*` (test ids, state hooks)
 * belong on the visible button, the rest on the field.
 */
export function splitDataAttributes<P extends object>(props: P) {
  const data: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) (key.startsWith("data-") ? data : rest)[key] = value;
  return { data, rest: rest as P };
}

"use client";

import { cva } from "class-variance-authority";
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
    "w-fit cursor-default text-xs font-medium text-foreground-secondary group-data-[disabled]/field:opacity-50",
    "group-data-[required]/field:after:ps-0.5 group-data-[required]/field:after:text-destructive group-data-[required]/field:after:content-['*']",
  ].join(" "),
  description: "text-xs text-foreground-tertiary",
  error: "text-xs text-destructive",
} as const;

/**
 * The input-like frame shared by text-entry controls (NumberField, SearchField,
 * ComboBox, DateField/DatePicker) and the Select trigger: 32px tall (28 compact),
 * 6px radius, `border-input` on `background-raised`, cobalt focus halo.
 */
export const fieldControlVariants = cva(
  [
    "flex w-full min-w-0 items-center gap-1.5 rounded-control border border-input bg-background-raised text-foreground",
    "transition-[border-color,box-shadow] duration-(--duration-fast) ease-standard",
    "hover:border-border-strong outline-none focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/35",
    "invalid:border-destructive invalid:focus-within:ring-destructive/25",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--size-step-4)",
  ],
  {
    variants: {
      size: {
        md: "h-control px-2.5 text-body",
        compact: "h-control-compact px-2 text-xs",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/** Classes for the bare `<input>` inside a field frame. */
export const fieldInputClassName =
  "h-full min-w-0 flex-1 bg-transparent text-inherit outline-none placeholder:text-foreground-tertiary disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden";

export type FieldSize = "md" | "compact";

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

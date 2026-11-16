"use client";

import type { ReactNode } from "react";
import {
  FieldError,
  Input as AriaInput,
  Text,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
  type ValidationResult,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlInputVariants, controlMultilineVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { Label } from "../label/label";
import { singleLineStyles } from "./input";

export interface TextFieldProps extends Omit<AriaTextFieldProps, "children"> {
  /** Visible label. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Helper text under the field (linked via aria-describedby). */
  description?: ReactNode;
  /** Shown when the field is invalid; defaults to the browser/validator message. */
  errorMessage?: ReactNode | ((validation: ValidationResult) => ReactNode);
  /** Hint shown before a value is entered; use it to suggest the expected text field input. */
  placeholder?: string;
  /** Render a multi-line TextArea instead of an input. */
  multiline?: boolean;
  /** Classes for the input/textarea element (className styles the wrapper). */
  inputClassName?: string;
  /** Control size for the text field; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the text field; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
}

/**
 * A complete text field: Label + Input (or TextArea) + description +
 * FieldError, wired for accessibility and validation by React Aria.
 *
 * Use it for new forms. Use the bare Input only when an existing form library
 * owns the label and error rendering.
 */
export function TextField({
  label,
  description,
  errorMessage,
  placeholder,
  multiline = false,
  className,
  inputClassName,
  size = "md",
  variant = "default",
  ...props
}: TextFieldProps) {
  return (
    <AriaTextField data-slot="text-field" className={cn("flex flex-col gap-1.5", className)} {...props}>
      {label != null && <Label isRequired={props.isRequired}>{label}</Label>}
      {multiline ? (
        <AriaTextArea
          data-slot="textarea"
          placeholder={placeholder}
          className={cn(controlMultilineVariants({ size, variant }), "min-h-(--size-step-20) py-1.5", inputClassName)}
        />
      ) : (
        <AriaInput data-slot="input" placeholder={placeholder} className={cn(controlInputVariants({ size, variant }), singleLineStyles, inputClassName)} />
      )}
      {description != null && (
        <Text slot="description" className="text-xs text-foreground-tertiary">
          {description}
        </Text>
      )}
      <FieldError className="text-xs text-destructive">{errorMessage}</FieldError>
    </AriaTextField>
  );
}

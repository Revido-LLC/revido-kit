"use client";

import type { ReactNode } from "react";
import {
  FieldError,
  Group,
  Input as AriaInput,
  Text,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
  type ValidationResult,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlInputVariants, controlMultilineVariants, type ControlShape, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { FieldAdornment, fieldControlVariants, fieldInputClassName } from "../field/field";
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
  /** Corner radius of the frame, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` (single-line only; multiline stays `control`) matches SegmentedControl, FilterButton and Button in a toolbar. */
  shape?: ControlShape;
  /** Quiet unit inside the start edge of the field, such as a currency symbol (`€`) or an icon. Single-line only. */
  startAdornment?: ReactNode;
  /** Quiet unit inside the end edge of the field, such as a currency code (`EUR`) or `%`. Single-line only. */
  endAdornment?: ReactNode;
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
  shape = "control",
  startAdornment,
  endAdornment,
  ...props
}: TextFieldProps) {
  const adorned = !multiline && (startAdornment != null || endAdornment != null);
  return (
    <AriaTextField data-slot="text-field" className={cn("flex flex-col gap-1.5", className)} {...props}>
      {({ isInvalid, isDisabled }) => <>
      {label != null && <Label isRequired={props.isRequired}>{label}</Label>}
      {adorned ? (
        // The frame (border, focus ring, invalid state) moves from the input to a Group so the unit sits inside it.
        <Group data-slot="input-group" isInvalid={isInvalid} isDisabled={isDisabled} className={cn(fieldControlVariants({ size, variant, shape }), "cursor-text")}>
          {startAdornment != null ? <FieldAdornment>{startAdornment}</FieldAdornment> : null}
          <AriaInput data-slot="input" placeholder={placeholder} className={cn(fieldInputClassName, inputClassName)} />
          {endAdornment != null ? <FieldAdornment>{endAdornment}</FieldAdornment> : null}
        </Group>
      ) : multiline ? (
        <AriaTextArea
          data-slot="textarea"
          placeholder={placeholder}
          className={cn(controlMultilineVariants({ size, variant }), "min-h-(--size-step-20) py-1.5", inputClassName)}
        />
      ) : (
        <AriaInput data-slot="input" placeholder={placeholder} className={cn(controlInputVariants({ size, variant, shape }), singleLineStyles, inputClassName)} />
      )}
      {description != null && (
        <Text slot="description" className="text-xs text-foreground-tertiary">
          {description}
        </Text>
      )}
      <FieldError className="text-xs text-destructive">{errorMessage}</FieldError>
      </>}
    </AriaTextField>
  );
}

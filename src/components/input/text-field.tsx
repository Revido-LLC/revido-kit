"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type ReactElement } from "react";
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
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { FieldTouchArea } from "../../lib/field-touch-area";
import { controlInputVariants, controlMultilineVariants, fieldInputTouch, type ControlShape, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { inputHints, type AutoCapitalizeProps } from "../../lib/input-hints";
import { useClipboard } from "../../lib/use-clipboard";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { FieldAdornment, fieldControlVariants, fieldInputClassName, type FieldChromeProps } from "../field/field";
import { Icon } from "../icon/icon";
import { Label } from "../label/label";
import { singleLineStyles } from "./input";

export interface TextFieldProps extends Omit<AriaTextFieldProps, "children">, AutoCapitalizeProps, Pick<FieldChromeProps, "hideRequiredMark"> {
  /** Visible label. Without one, pass `aria-label`. */
  label?: ReactNode;
  /** Optional inline action rendered at the end of the label row (e.g. a `<Link size="label">` for "Forgot password?"), or `Optional` in a form that marks its optional fields and has `hideRequiredMark` on the others. */
  labelAction?: ReactNode;
  /** Helper text under the field (linked via aria-describedby). */
  description?: ReactNode;
  /** Shown when the field is invalid; defaults to the browser/validator message. */
  errorMessage?: ReactNode | ((validation: ValidationResult) => ReactNode);
  /** Hint shown while the field is empty. */
  placeholder?: string;
  /** Render a multi-line TextArea instead of an input. */
  multiline?: boolean;
  /** Classes for the input/textarea element (className styles the wrapper). */
  inputClassName?: string;
  /** Control size for the text field; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the text field; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. Multiline stays `control`. */
  shape?: ControlShape;
  /** Quiet unit inside the start edge of the field, such as a currency symbol (`€`) or an icon. Single-line only. */
  startAdornment?: ReactNode;
  /** Quiet unit inside the end edge of the field, such as a currency code (`EUR`) or `%`. Single-line only. */
  endAdornment?: ReactNode;
  /** Flush leading segment separated by a divider inside the field frame, such as `"https://"`. Single-line only; JSON-composable. */
  prefix?: string;
  /** Flush trailing segment separated by a divider inside the field frame, such as `".revido.co"`. Single-line only; JSON-composable. */
  suffix?: string;
  /** Appends a localized copy button inside the end edge of a single-line field. Copies `${prefix ?? ""}${value}${suffix ?? ""}` from the live input; disabled when empty or disabled. @default false */
  copyable?: boolean;
}

function focusSiblingInput(event: MouseEvent<HTMLElement>) {
  const input = event.currentTarget.parentElement?.querySelector("input");
  if (!input) return;
  event.preventDefault();
  input.focus();
}

/**
 * A complete text field: Label + Input (or TextArea) + description +
 * FieldError, wired for accessibility and validation by React Aria.
 *
 * Use it for new forms. Use the bare Input only when an existing form library
 * owns the label and error rendering.
 */
export function TextField<P extends TextFieldProps>(props: Complete<P, TextFieldProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function TextField({
  label,
  hideRequiredMark = false,
  labelAction,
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
  prefix,
  suffix,
  copyable = false,
  onChange,
  ...props
}: TextFieldProps) {
  const t = useKitMessages();
  const { copied, copy } = useClipboard();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uncontrolledValue, setUncontrolledValue] = useState(props.defaultValue ?? "");
  const currentValue = props.value ?? uncontrolledValue;
  const hasValue = currentValue.length > 0;
  useEffect(() => {
    if (props.value === undefined && inputRef.current) setUncontrolledValue(inputRef.current.value);
  }, [props.value]);

  const adorned = !multiline && (prefix != null || suffix != null || copyable || startAdornment != null || endAdornment != null);
  const copyLabel = copied
    ? t("Copied")
    : typeof label === "string" && label.trim()
      ? t("Copy {label}", { label })
      : t("Copy value");

  function handleCopy() {
    const raw = inputRef.current?.value ?? currentValue;
    if (!raw) return;
    void copy(`${prefix ?? ""}${raw}${suffix ?? ""}`);
  }

  return (
    <AriaTextField
      data-slot="text-field"
      className={cn("flex flex-col gap-1.5", className)}
      {...inputHints(props.type)}
      {...props}
      onChange={(nextValue) => {
        if (props.value === undefined) setUncontrolledValue(nextValue);
        onChange?.(nextValue);
      }}
    >
      {({ isInvalid, isDisabled }) => <>
      {label != null && labelAction != null ? (
        <div className="flex items-center justify-between gap-2">
          <Label isRequired={props.isRequired && !hideRequiredMark}>{label}</Label>
          {labelAction}
        </div>
      ) : label != null ? (
        <Label isRequired={props.isRequired && !hideRequiredMark}>{label}</Label>
      ) : labelAction != null ? (
        <div className="flex items-center justify-end">{labelAction}</div>
      ) : null}
      {adorned ? (
        // The frame (border, focus ring, invalid state) moves from the input to a Group so units/addons sit inside it.
        <Group
          data-slot="input-group"
          isInvalid={isInvalid}
          isDisabled={isDisabled}
          className={cn(
            fieldControlVariants({ size, variant, shape }),
            "cursor-text overflow-hidden pointer-coarse:overflow-visible",
            prefix != null && "ps-0",
            suffix != null && "pe-0",
          )}
        >
          {prefix != null ? (
            <span
              data-slot="field-prefix"
              className="flex h-full shrink-0 select-none items-center rounded-s-[inherit] border-e border-input bg-background-sunken px-2.5 text-foreground-tertiary"
              onMouseDown={focusSiblingInput}
            >
              {prefix}
            </span>
          ) : null}
          {startAdornment != null ? <FieldAdornment>{startAdornment}</FieldAdornment> : null}
          <AriaInput ref={inputRef} data-slot="input" placeholder={placeholder} className={cn(fieldInputClassName, fieldInputTouch, inputClassName)} />
          {endAdornment != null ? <FieldAdornment>{endAdornment}</FieldAdornment> : null}
          {copyable ? (
            <>
              <Button
                type="button"
                variant="quiet"
                size="icon-xs"
                data-slot="field-copy"
                aria-label={copyLabel}
                disabled={isDisabled || !hasValue}
                onPress={handleCopy}
              >
                <Icon as={copied ? Check : Copy} size="sm" tone={copied ? "success" : "tertiary"} />
              </Button>
              <span role="status" aria-live="polite" className="sr-only">
                {copied ? t("Copied") : ""}
              </span>
            </>
          ) : null}
          {suffix != null ? (
            <span
              data-slot="field-suffix"
              className="flex h-full shrink-0 select-none items-center rounded-e-[inherit] border-s border-input bg-background-sunken px-2.5 text-foreground-tertiary"
              onMouseDown={focusSiblingInput}
            >
              {suffix}
            </span>
          ) : null}
        </Group>
      ) : multiline ? (
        <AriaTextArea
          data-slot="textarea"
          placeholder={placeholder}
          className={cn(controlMultilineVariants({ size, variant }), "min-h-(--size-step-20) py-1.5", inputClassName)}
        />
      ) : (
        <FieldTouchArea>
          <AriaInput data-slot="input" placeholder={placeholder} className={cn(controlInputVariants({ size, variant, shape }), singleLineStyles, inputClassName)} />
        </FieldTouchArea>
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

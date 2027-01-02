"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useId, useMemo, useRef, type ChangeEvent, type HTMLAttributes, type ReactNode, type Ref, type ReactElement } from "react";
import { filterDOMProps } from "react-aria/filterDOMProps";
import { useNumberField } from "react-aria/useNumberField";
import {
  Button as AriaButton,
  ButtonContext,
  FieldErrorContext,
  FormContext,
  Group,
  GroupContext,
  Input,
  InputContext,
  LabelContext,
  NumberFieldContext,
  NumberFieldStateContext,
  Provider,
  TextContext,
  type NumberFieldProps as AriaNumberFieldProps,
  useContextProps,
  useLocale,
  useSlottedContext,
} from "react-aria-components";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { controlAffordanceVariants, controlLargeAffordance, fieldTouchRoom, fieldInputTouch, type ControlShape, type ControlVariant } from "../../lib/control-styles";
import { cachedNumberFormat } from "../../lib/intl-formatters";
import type { NumberSeparators } from "../../lib/number-text";
import { useKitTranslation } from "../../providers/kit-messages";
import {
  FieldAdornment,
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldInputClassName,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";
import { useNumberState } from "./use-number-state";

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, "className" | "children" | "style" | "render">, FieldChromeProps {
  /**
   * The characters numbers are written with, such as `{ decimal: ",", group: "." }`. Default: the locale's. Set them
   * for a language the browser has no number data for (Chromium then quietly uses English), such as Albanian.
   */
  separators?: NumberSeparators;
  /**
   * Software keyboard on touch devices. Default: `decimal` when the format allows
   * fractions, else `numeric` — chosen from the format, never the device, so the
   * server and the browser render the same attribute (React Aria's device-based
   * choice breaks hydration on phones and then sticks).
   */
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + control + help). */
  className?: string;
  /** Classes for the bordered control. */
  controlClassName?: string;
  /** `md` 32px (default), `sm`/`compact` 28px for tables and toolbars, or `lg` 40px for touch, with 44px − / + buttons at the sides. */
  size?: FieldSize;
  /** Visual treatment for the number field; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. */
  shape?: ControlShape;
  /**
   * Show − / + buttons. Off by default; arrow keys and the wheel still step. On touch screens they stand further apart
   * where the field has room, so each has 44px to press. Their names follow React Aria's
   * languages; translate `Decrease {label}` and `Increase {label}` in the Kit's messages for any other.
   */
  showStepper?: boolean;
  /** Placeholder shown while empty. */
  placeholder?: string;
  /** Right-align the number (amount columns). */
  align?: "start" | "end";
  /** Quiet unit inside the start edge of the field, such as `€` or `EUR`. The number stays aligned by `align`. */
  startAdornment?: ReactNode;
  /** Quiet unit inside the end edge of the field, such as `EUR`, `%` or `kg`. Sits before the stepper. */
  endAdornment?: ReactNode;
}

/**
 * A localized number input for money, quantities, hours and percentages.
 * Formats with `Intl.NumberFormat` options (`formatOptions`), parses what the
 * user types in their locale (`1.234,50` in nl-NL), clamps to `minValue` /
 * `maxValue`, and steps with ↑/↓ and `step`, counted from `minValue`. Only the arrows
 * and buttons follow the step: a typed 15 stays 15. Tabular numerals.
 *
 * `3,80` is read as 3.8 in every language, never as 380. Decimals a format does not
 * allow are rounded when the field loses focus.
 *
 * Use for any numeric value a person types: `{ style: "currency", currency: "EUR" }`
 * for money, `{ style: "percent" }` for rates. Not for IDs, phone numbers or
 * codes (use a text input) and not for rough values (use Slider).
 */
export function NumberField<P extends NumberFieldProps>(props: Complete<P, NumberFieldProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function NumberField({
  ref,
  className,
  controlClassName,
  size = "md",
  variant = "default",
  shape = "control",
  showStepper = false,
  placeholder,
  align = "start",
  startAdornment,
  endAdornment,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  inputMode,
  ...props
}: NumberFieldProps) {
  const { locale } = useLocale();
  const translate = useKitTranslation();
  [props, ref] = useContextProps(props, ref as never, NumberFieldContext as never) as [typeof props, typeof ref];
  const { separators, isDisabled, isReadOnly, isRequired, name, form } = props;
  const formBehavior = useSlottedContext(FormContext)?.validationBehavior;
  const validationBehavior = props.validationBehavior ?? formBehavior ?? "native";
  const inputRef = useRef<HTMLInputElement>(null);
  const state = useNumberState({ ...props, locale, validationBehavior }, separators);
  const nameForButtons = { label: props["aria-label"] ?? (typeof label === "string" ? label : "") };
  const decrease = translate("Decrease {label}", nameForButtons)?.trim();
  const increase = translate("Increase {label}", nameForButtons)?.trim();
  const field = useNumberField({
    ...withoutData(props),
    label,
    validationBehavior,
    decrementAriaLabel: props.decrementAriaLabel ?? decrease,
    incrementAriaLabel: props.incrementAriaLabel ?? increase,
  }, state, inputRef);
  // React Aria links a button to a label that is not a string only while it names the button itself.
  const buttonId = useId();
  const labelId = nameForButtons.label ? undefined : label != null ? field.labelProps.id : props["aria-labelledby"];
  const linked = (slot: string, isTranslated: boolean) => isTranslated && labelId ? { id: `${buttonId}-${slot}`, "aria-labelledby": `${buttonId}-${slot} ${labelId}` } : {};
  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const onBeforeInput = (event: InputEvent) => {
      const { selectionStart, selectionEnd, value } = input;
      const { decimalAt } = state;
      state.noteEdit(event, (selectionStart ?? 0) + (event.data?.length ?? 0));
      // React Aria cancels a deletion it cannot work out in advance, such as Ctrl+Backspace: `onChange` judges its result.
      if (/^delete(Word|EntireSoftLine|SoftLineForward|HardLineForward)/.test(event.inputType)) event.stopImmediatePropagation();
      const isBackward = event.inputType === "deleteContentBackward";
      if (selectionStart !== selectionEnd || (!isBackward && event.inputType !== "deleteContentForward")) return;
      if (decimalAt === -1 || selectionStart !== (isBackward ? decimalAt + 1 : decimalAt) || !/\p{Nd}/u.test(value.charAt(decimalAt + 1))) return;
      // Deleting the decimal separator would turn 3.80 into 380: step over it.
      event.preventDefault();
      const caret = isBackward ? decimalAt : decimalAt + 1;
      input.setSelectionRange(caret, caret);
    };
    // Capture: React Aria judges the edit in its own listener, which has to know the event by then.
    input.addEventListener("beforeinput", onBeforeInput, true);
    return () => input.removeEventListener("beforeinput", onBeforeInput, true);
  });
  const { isInvalid, validationErrors, validationDetails } = field;
  const keyboard = useMemo(
    () => inputMode ?? defaultInputMode(locale, props.formatOptions, props.minValue),
    [inputMode, locale, props.formatOptions, props.minValue],
  );
  const domProps = filterDOMProps(props, { global: true });
  delete domProps.id;
  // `lg` is the touch size: a real 44px box on each side of the number, like a stepper on a phone.
  const atSides = showStepper && size === "lg";
  const stepButtonClassName = cn(controlAffordanceVariants({ shape }), "pressed:bg-background-active", atSides && controlLargeAffordance);
  const decrement = <AriaButton slot="decrement" className={cn(stepButtonClassName, !atSides && fieldTouchRoom.first)}><Minus aria-hidden /></AriaButton>;
  const increment = <AriaButton slot="increment" className={cn(stepButtonClassName, !atSides && fieldTouchRoom.last)}><Plus aria-hidden /></AriaButton>;
  return (
    <Provider
      values={[
        [NumberFieldStateContext, state],
        [GroupContext, field.groupProps],
        [InputContext, {
          ...field.inputProps,
          ref: inputRef,
          onChange: (event: ChangeEvent<HTMLInputElement>) => {
            state.noteEdit(event.nativeEvent, event.currentTarget.selectionEnd ?? 0);
            field.inputProps.onChange?.(event);
          },
        }],
        [LabelContext, field.labelProps],
        [ButtonContext, { slots: {
          increment: { ...field.incrementButtonProps, ...linked("increment", props.incrementAriaLabel === undefined && increase !== undefined) },
          decrement: { ...field.decrementButtonProps, ...linked("decrement", props.decrementAriaLabel === undefined && decrease !== undefined) },
        } }],
        [TextContext, { slots: { description: field.descriptionProps, errorMessage: field.errorMessageProps } }],
        [FieldErrorContext, { isInvalid, validationErrors, validationDetails }],
      ]}
    >
      <div
        {...domProps}
        ref={ref}
        slot={props.slot || undefined}
        data-rac=""
        data-slot="number-field"
        data-disabled={isDisabled || undefined}
        data-readonly={isReadOnly || undefined}
        data-required={isRequired || undefined}
        data-invalid={isInvalid || undefined}
        className={cn(fieldStyles.root, className)}
      >
        {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
        <Group className={cn(fieldControlVariants({ size, variant, shape }), showStepper && (atSides ? "px-0" : "pe-1"), controlClassName)}>
          {atSides ? decrement : null}
          {startAdornment != null ? <FieldAdornment>{startAdornment}</FieldAdornment> : null}
          <Input
            placeholder={placeholder}
            inputMode={keyboard}
            className={cn(fieldInputClassName, fieldInputTouch, "tabular-nums", showStepper && !atSides && fieldTouchRoom.input, align === "end" && "text-end")}
          />
          {endAdornment != null ? <FieldAdornment>{endAdornment}</FieldAdornment> : null}
          {atSides ? increment : showStepper ? (
            <span className={cn("flex shrink-0 items-center gap-0.5 pointer-coarse:max-w-(--size-step-20)", fieldTouchRoom.row)}>
              <span className={cn(fieldTouchRoom.cell, "justify-center")}>{decrement}</span>
              <span className={cn(fieldTouchRoom.cell, "justify-center")}>{increment}</span>
            </span>
          ) : null}
        </Group>
        <FieldHelp description={description} errorMessage={errorMessage} />
        {name ? <input type="hidden" name={name} form={form} value={Number.isNaN(state.numberValue) ? "" : state.numberValue} disabled={isDisabled || undefined} /> : null}
      </div>
    </Provider>
  );
}

/** Test ids and state hooks belong on the root only. */
function withoutData<P extends object>(props: P): P {
  return Object.fromEntries(Object.entries(props).filter(([key]) => !key.startsWith("data-"))) as P;
}

/** `decimal` when the number format allows fractions, else `numeric`. */
function defaultInputMode(locale: string, formatOptions?: Intl.NumberFormatOptions, minValue?: number): "decimal" | "numeric" | "text" {
  // Phone decimal/numeric keypads have no minus key: a field that explicitly allows
  // negatives gets the full keyboard. Fields without a minValue keep the keypad.
  if (minValue !== undefined && minValue < 0) return "text";
  const fractions = cachedNumberFormat(locale, formatOptions).resolvedOptions().maximumFractionDigits ?? 0;
  return fractions > 0 ? "decimal" : "numeric";
}

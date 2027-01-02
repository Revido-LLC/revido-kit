"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  type ReactElement,
} from "react";
import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { cn } from "../../lib/cn";
import { controlInputVariants, type ControlVariant } from "../../lib/control-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { FieldLabel, fieldStyles, type FieldChromeProps } from "../field/field";

/** Box size on the shared control-height scale. */
export type OneTimeCodeFieldSize = "sm" | "md" | "lg";

export interface OneTimeCodeFieldProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "defaultValue" | "onChange" | "onPaste" | "role">, Pick<FieldChromeProps, "hideRequiredMark"> {
  ref?: Ref<HTMLDivElement>;
  /** Number of boxes. Default 6. */
  length?: number;
  /** Boxes per visual group (3: `123 456`). */
  groupSize?: number;
  /** Controlled code. */
  value?: string;
  /** Initial code. */
  defaultValue?: string;
  /** Called with the code on every edit. */
  onChange?: (code: string) => void;
  /** Fires when the last box fills. */
  onComplete?: (code: string) => void;
  /** Group label. */
  label?: ReactNode;
  /** Help text. */
  description?: ReactNode;
  /** Shown while invalid. */
  errorMessage?: ReactNode;
  /** Error state. */
  isInvalid?: boolean;
  /** Disable every box. */
  isDisabled?: boolean;
  /** Mark as required. */
  isRequired?: boolean;
  /** Focus the first empty box on mount. */
  autoFocus?: boolean;
  /** Hidden input with the whole code. */
  name?: string;
  /** Box size. */
  size?: OneTimeCodeFieldSize;
  /** Box surface. */
  variant?: ControlVariant;
}

const boxSize = {
  sm: "w-(--control-height-sm) text-sm",
  md: "w-(--control-height-md) text-base",
  lg: "w-(--control-height-lg) text-xl pointer-coarse:text-xl",
} as const;

/**
 * A segmented one-time-code input: one box per digit for 2FA / TOTP,
 * email or SMS verification codes. Typing advances, Backspace on an empty box
 * goes back, ← / → move, and pasting or autofilling a full code anywhere fills
 * every box. `onComplete` fires when the last box is filled, so a sign-in step
 * can submit without a button press.
 *
 * Use for short fixed-length numeric codes (4–8 digits). Not for passwords,
 * PINs that must stay hidden, or variable-length references (use TextField).
 */
export function OneTimeCodeField<P extends OneTimeCodeFieldProps>(props: Complete<P, OneTimeCodeFieldProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function OneTimeCodeField({
  ref,
  length = 6,
  groupSize,
  value: controlledValue,
  defaultValue = "",
  onChange,
  onComplete,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  isInvalid = false,
  isDisabled = false,
  isRequired = false,
  autoFocus = false,
  name,
  size = "md",
  variant = "default",
  className,
  "aria-label": ariaLabel,
  ...props
}: OneTimeCodeFieldProps) {
  const t = useKitMessages();
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const clean = (text: string) => text.replace(/\D/g, "").slice(0, length);
  const [uncontrolled, setUncontrolled] = useState(() => clean(defaultValue));
  const code = clean(controlledValue ?? uncontrolled);
  const showError = isInvalid && errorMessage != null;

  const focusBox = (index: number) => {
    const box = inputs.current[Math.max(0, Math.min(index, length - 1))];
    box?.focus();
    box?.select();
  };

  // Focus moves after the new code renders, so the box it lands on sees the new value.
  const pendingFocus = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (pendingFocus.current === null) return;
    const index = pendingFocus.current;
    pendingFocus.current = null;
    focusBox(index);
  });

  const commit = (next: string, focusIndex: number) => {
    const cleaned = clean(next);
    if (cleaned === code) return focusBox(focusIndex);
    pendingFocus.current = focusIndex;
    if (controlledValue === undefined) setUncontrolled(cleaned);
    onChange?.(cleaned);
    if (cleaned.length === length) onComplete?.(cleaned);
  };

  /** Writes `text` from box `index` onwards; a full-length code replaces everything. */
  const enter = (index: number, text: string) => {
    const typed = clean(text);
    if (!typed) return;
    if (typed.length === length) return commit(typed, length - 1);
    const start = Math.min(index, code.length);
    const next = (code.slice(0, start) + typed + code.slice(start + typed.length)).slice(0, length);
    commit(next, start + typed.length);
  };

  const remove = (index: number, focusIndex: number) => {
    commit(code.slice(0, index) + code.slice(index + 1), focusIndex);
  };

  useEffect(() => {
    if (autoFocus && !isDisabled) focusBox(code.length);
  }, []); // Mount only: autoFocus is an initial-render prop.

  const onKeyDown = (index: number) => (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const { key } = event;
    if (key === "Backspace") {
      event.preventDefault();
      if (index < code.length) remove(index, index);
      else if (index > 0) remove(index - 1, index - 1);
    } else if (key === "Delete") {
      event.preventDefault();
      if (index < code.length) remove(index, index);
    } else if (key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
    } else if (key === "ArrowRight") {
      event.preventDefault();
      focusBox(Math.min(index + 1, code.length));
    } else if (key === "Home") {
      event.preventDefault();
      focusBox(0);
    } else if (key === "End") {
      event.preventDefault();
      focusBox(code.length);
    } else if (key.length === 1) {
      // Desktop keys are handled here so retyping the same character still advances;
      // touch keyboards that report "Unidentified" fall through to onChange.
      event.preventDefault();
      enter(index, key);
    }
  };

  const onFocus = (index: number) => (event: FocusEvent<HTMLInputElement>) => {
    // Boxes fill left to right: focusing past the first empty box lands on it.
    if (index > code.length) focusBox(code.length);
    else event.currentTarget.select();
  };

  const onPaste = (index: number) => (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    enter(index, event.clipboardData.getData("text"));
  };

  const groups = groupSize && groupSize > 0 && groupSize < length
    ? Array.from({ length: Math.ceil(length / groupSize) }, (_, group) =>
      Array.from({ length: Math.min(groupSize, length - group * groupSize) }, (_, offset) => group * groupSize + offset))
    : [Array.from({ length }, (_, index) => index)];

  const describedBy = [description != null ? descriptionId : null, showError ? errorId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div
      {...props}
      ref={ref}
      data-slot="one-time-code-field"
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
      data-required={isRequired || undefined}
      className={cn(fieldStyles.root, className)}
    >
      {label != null ? (
        <FieldLabel hideRequiredMark={hideRequiredMark} elementType="span" id={labelId} onClick={() => !isDisabled && focusBox(code.length)}>
          {label}
        </FieldLabel>
      ) : null}
      <div
        role="group"
        aria-labelledby={label != null ? labelId : undefined}
        aria-label={label == null ? ariaLabel : undefined}
        aria-describedby={describedBy}
        dir="ltr"
        className="flex items-center gap-3"
      >
        {groups.map((group) => (
          <div key={group[0]} className="flex min-w-0 items-center gap-1.5">
            {group.map((index) => (
              <input
                key={index}
                ref={(element) => {
                  inputs.current[index] = element;
                }}
                data-slot="one-time-code-box"
                type="text"
                value={code[index] ?? ""}
                aria-label={t("Digit {index} of {count}", { index: index + 1, count: length })}
                aria-invalid={isInvalid || undefined}
                aria-required={isRequired || undefined}
                aria-describedby={describedBy}
                inputMode="numeric"
                autoComplete={index === 0 ? "one-time-code" : "off"}
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint={index === length - 1 ? "done" : "next"}
                disabled={isDisabled}
                onKeyDown={onKeyDown(index)}
                onFocus={onFocus(index)}
                onPaste={onPaste(index)}
                onChange={(event) => {
                  const text = event.target.value;
                  if (text === "") remove(index, index);
                  else enter(index, text.startsWith(code[index] ?? "\0") && text.length > 1 ? text.slice(1) : text);
                }}
                className={cn(
                  controlInputVariants({ size, variant }),
                  boxSize[size],
                  "min-w-0 px-0 text-center font-mono tabular-nums caret-primary",
                )}
              />
            ))}
          </div>
        ))}
      </div>
      {name ? <input type="hidden" name={name} value={code} disabled={isDisabled} /> : null}
      {description != null ? <span id={descriptionId} className={fieldStyles.description}>{description}</span> : null}
      {showError ? <span id={errorId} role="alert" className={fieldStyles.error}>{errorMessage}</span> : null}
    </div>
  );
}

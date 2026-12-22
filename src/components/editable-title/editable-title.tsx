"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { cn } from "../../lib/cn";
import { controlInputVariants } from "../../lib/control-styles";
import type { ControlVariant } from "../../lib/control-styles";

export type EditableTitleMode = "input" | "clickToEdit";
const alignment = { start: "text-start", center: "text-center", end: "text-end" } as const;

export interface EditableTitleProps {
  /** Always-visible input, or click-to-edit (shows a button until activated). */
  mode?: EditableTitleMode;
  /** Keep this alignment in both the displayed title and the editable field. @default "start" */
  align?: keyof typeof alignment;
  /** \`compact\` matches a one-row record header (no breadcrumb), where the title shares the toolbar row. @default "default" */
  size?: "sm" | "md" | "lg" | "default" | "compact";
  /** Visual treatment for the editable title; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Maximum visible lines while a focused input grows; longer text scrolls. Input mode only. @default 1 */
  maxRows?: number;
  /** Show a one-line ellipsis while blurred; focus reveals the full editable value. @default false */
  truncate?: boolean;
  /** Controlled value displayed by the editable title; provide it when the application owns the current value. */
  value: string;
  /** Receive changes from the editable title; use it to update controlled application state. */
  onChange: (value: string) => void;
  /** In click-to-edit, emit changes on Enter or blur instead of on each keystroke. @default "change" */
  commitMode?: "change" | "blur";
  /** Handle blur from the editable title; provide it when the application needs to respond to that interaction. */
  onBlur?: () => void;
  /** Handle key Down from the editable title; provide it when the application needs to respond to that interaction. */
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  /** Hint shown before a value is entered; use it to suggest the expected editable title input. */
  placeholder?: string;
  /** Disable interaction with the editable title; use it when the action is unavailable. */
  disabled?: boolean;
  /** Focus editable title when it mounts; use it when editing should begin immediately. */
  autoFocus?: boolean;
  /** Optional external ref to the textarea. */
  inputRef?: Ref<HTMLTextAreaElement | null>;
  className?: string;
  /** Accessible name when the visible value is empty. */
  "aria-label"?: string;
}

/**
 * Inline record title editor for peek headers and create forms.
 *
 * `mode="input"` keeps the field always editable (create / expanded).
 * `mode="clickToEdit"` shows the title as text until clicked (compact peek).
 * Enter commits and restores trigger focus. Escape restores the starting
 * title and trigger focus. Use commitMode="blur" to keep drafts local until
 * committed. The default reports each change, including an Escape rollback.
 */
export function EditableTitle({
  mode = "clickToEdit",
  align = "start",
  size = "md",
  variant = "ghost",
  maxRows = 1,
  truncate = false,
  value,
  onChange,
  commitMode = "change",
  onBlur,
  onKeyDown,
  placeholder: placeholderMessageOverride,
  disabled,
  autoFocus,
  inputRef: externalRef,
  className,
  "aria-label": ariaLabel,
}: EditableTitleProps) {
  const t = useKitMessages();
  const placeholder = placeholderMessageOverride === undefined ? t("Name…") : placeholderMessageOverride;
  const [editing, setEditing] = useState(mode === "input");
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(value);
  const startingValue = useRef(value);
  const lastChange = useRef(value);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const deferred = mode === "clickToEdit" && commitMode === "blur";
  const inputValue = deferred ? draft : value;
  useLayoutEffect(() => {
    if (editing || mode !== "clickToEdit" || !restoreFocus.current) return;
    restoreFocus.current = false;
    triggerRef.current?.focus();
  }, [editing, mode]);
  const internalRef = useRef<HTMLTextAreaElement>(null);

  const setRefs = useCallback(
    (node: HTMLTextAreaElement | null) => {
      internalRef.current = node;
      if (typeof externalRef === "function") externalRef(node);
      else if (externalRef && typeof externalRef === "object") {
        (externalRef as { current: HTMLTextAreaElement | null }).current = node;
      }
    },
    [externalRef],
  );

  useEffect(() => {
    if (mode === "input") setEditing(true);
  }, [mode]);

  useEffect(() => {
    if (editing && mode === "clickToEdit") {
      internalRef.current?.focus();
      internalRef.current?.select();
    }
  }, [editing, mode]);

  useLayoutEffect(() => {
    const input = internalRef.current;
    const rowLimit = Number.isFinite(maxRows) ? Math.max(1, Math.floor(maxRows)) : 1;
    if (!input || mode !== "input" || !focused || rowLimit <= 1) return;

    const styles = window.getComputedStyle(input);
    const fontSize = Number.parseFloat(styles.fontSize) || 24;
    const lineHeight = styles.lineHeight.endsWith("px")
      ? Number.parseFloat(styles.lineHeight)
      : (Number.parseFloat(styles.lineHeight) || 1.25) * fontSize;
    const padding = (Number.parseFloat(styles.paddingTop) || 0) + (Number.parseFloat(styles.paddingBottom) || 0);
    const borders = (Number.parseFloat(styles.borderTopWidth) || 0) + (Number.parseFloat(styles.borderBottomWidth) || 0);
    const maxContentHeight = lineHeight * rowLimit + padding;

    input.style.height = "auto";
    const contentHeight = input.scrollHeight;
    input.style.height = `${Math.min(contentHeight, maxContentHeight) + borders}px`;
    input.style.overflowY = contentHeight > maxContentHeight ? "auto" : "hidden";
  }, [focused, maxRows, mode, inputValue]);

  const handleBlur = () => {
    setFocused(false);
    if (truncate && mode === "input" && internalRef.current) {
      internalRef.current.style.height = "";
      internalRef.current.style.overflowY = "";
    }
    if (mode === "clickToEdit") {
      if (deferred && draft !== startingValue.current && draft !== value) onChange(draft);
      setEditing(false);
    }
    onBlur?.();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mode === "clickToEdit" && !event.nativeEvent.isComposing) {
      if (event.key === "Enter") {
        event.preventDefault();
        restoreFocus.current = true;
        event.currentTarget.blur();
      } else if (event.key === "Escape") {
        event.preventDefault();
        restoreFocus.current = true;
        setFocused(false);
        if (!deferred && value === lastChange.current && value !== startingValue.current) onChange(startingValue.current);
        setEditing(false);
      }
    }
    onKeyDown?.(event);
  };

  if (mode === "input" || editing) {
    const showEllipsis = mode === "input" && truncate && !focused && Boolean(value);
    const input = (
      <textarea
        ref={setRefs}
        data-slot="editable-title"
        data-mode={mode}
        rows={1}
        value={inputValue}
        title={truncate && value ? value : undefined}
        disabled={disabled}
        autoFocus={autoFocus || mode === "clickToEdit"}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        onChange={(event) => {
          const next = event.target.value;
          if (deferred) setDraft(next);
          else {
            lastChange.current = next;
            onChange(next);
          }
        }}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          controlInputVariants({ size: null, variant }),
          "min-h-0 resize-none px-0 py-0 font-semibold leading-tight shadow-none",
          "hover:border-border-subtle hover:bg-background-hover/60",
          alignment[align],
          size === "compact" || size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl",
          showEllipsis && "text-transparent whitespace-nowrap overflow-hidden",
          !truncate && className,
        )}
      />
    );
    if (!truncate || mode !== "input") return input;

    return (
      <span className={cn("relative block w-full min-w-0", className)}>
        {input}
        {showEllipsis && (
          <span
            data-slot="editable-title-ellipsis"
            aria-hidden="true"
            className={cn(

              // position-exception: truncated display text overlays the editable input
              "pointer-events-none absolute inset-x-0 top-0 block truncate font-semibold leading-tight text-foreground",
              alignment[align],
              size === "compact" || size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl",
              disabled && "opacity-50",
            )}
          >
            {value}
          </span>
        )}
      </span>
    );
  }

  return (
    <button
      ref={triggerRef}
      type="button"
      data-slot="editable-title"
      data-mode={mode}
      disabled={disabled}
      title={truncate && value ? value : undefined}
      aria-label={ariaLabel ?? (value ? t("Edit {label}", { label: value }) : placeholder)}
      onClick={() => {
        if (disabled) return;
        startingValue.current = value;
        lastChange.current = value;
        setDraft(value);
        setEditing(true);
      }}
      className={cn(
        "min-w-0 cursor-text rounded-control border border-transparent font-semibold leading-tight text-foreground outline-none",
        alignment[align],
        size === "compact" || size === "sm" ? "text-lg" : size === "lg" ? "text-3xl" : "text-2xl",
        truncate ? "truncate" : "line-clamp-2 break-words",
        "transition-colors duration-(--duration-fast) ease-standard",
        "hover:border-border-subtle hover:bg-background-hover/60 focus-visible:ring-2 focus-visible:ring-ring",
        "disabled:cursor-not-allowed disabled:hover:border-transparent disabled:hover:bg-transparent",
        className,
      )}
    >
      {value || <span className="text-foreground-tertiary">{placeholder}</span>}
    </button>
  );
}

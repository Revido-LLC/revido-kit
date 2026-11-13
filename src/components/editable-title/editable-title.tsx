"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { cn } from "../../lib/cn";
import { inputStyles } from "../input/input";

export type EditableTitleMode = "input" | "clickToEdit";

export interface EditableTitleProps {
  /** Always-visible input, or click-to-edit (shows a button until activated). */
  mode?: EditableTitleMode;
  /** \`compact\` matches a one-row record header (no breadcrumb), where the title shares the toolbar row. @default "default" */
  size?: "default" | "compact";
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  disabled?: boolean;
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
 * Enter commits (blurs); Escape cancels edit mode in click-to-edit.
 */
export function EditableTitle({
  mode = "clickToEdit",
  size = "default",
  value,
  onChange,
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

  const handleBlur = () => {
    if (mode === "clickToEdit") setEditing(false);
    onBlur?.();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mode === "clickToEdit") {
      if (event.key === "Enter") {
        event.preventDefault();
        event.currentTarget.blur();
      } else if (event.key === "Escape") {
        event.preventDefault();
        setEditing(false);
      }
    }
    onKeyDown?.(event);
  };

  if (mode === "input" || editing) {
    return (
      <textarea
        ref={setRefs}
        data-slot="editable-title"
        data-mode={mode}
        rows={1}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus || mode === "clickToEdit"}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        onChange={(event) => onChange(event.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className={cn(
          inputStyles,
          "min-h-0 resize-none border-transparent bg-transparent px-0 py-0 font-semibold leading-tight shadow-none",
          size === "compact" ? "text-lg" : "text-2xl",
          "focus-visible:border-transparent focus-visible:ring-3 focus-visible:ring-ring/35",
          className,
        )}
      />
    );
  }

  return (
    <button
      type="button"
      data-slot="editable-title"
      data-mode={mode}
      disabled={disabled}
      aria-label={ariaLabel ?? (value ? `Edit ${value}` : placeholder)}
      onClick={() => {
        if (!disabled) setEditing(true);
      }}
      className={cn(
        "w-full min-w-0 cursor-text rounded-control text-left font-semibold leading-tight text-foreground outline-none",
        size === "compact" ? "text-lg" : "text-2xl",
        "line-clamp-2 break-words transition-colors duration-(--duration-fast) ease-standard",
        "hover:text-primary-text focus-visible:ring-3 focus-visible:ring-ring/35",
        "disabled:cursor-not-allowed disabled:hover:text-foreground",
        className,
      )}
    >
      {value || <span className="text-foreground-tertiary">{placeholder}</span>}
    </button>
  );
}

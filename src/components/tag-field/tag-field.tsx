"use client";

import { X } from "lucide-react";
import { useId, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { controlMultilineVariants } from "../../lib/control-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Badge } from "../badge/badge";
import { fieldStyles, type FieldSize } from "../field/field";

export interface TagFieldProps {
  /** Ref to the text input. */
  ref?: Ref<HTMLInputElement>;
  /** The tags, in order. */
  value: string[];
  /** Called with the next list whenever a tag is added or removed. */
  onChange: (value: string[]) => void;
  /** Visible label. Omit only with an `aria-label`. */
  label?: ReactNode;
  /** One short sentence of help under the field. */
  description?: ReactNode;
  /** Error from the form. Shown instead of the description, and wins over a `validate` message. */
  errorMessage?: string;
  /** Control size, like TextField. */
  size?: FieldSize;
  /** No more than this many tags; further ones are ignored. */
  maxTags?: number;
  /** Checks one trimmed tag before it is added. Return the message to show under the field, or `null` when it is fine. */
  validate?: (tag: string) => string | null;
  /** Hint shown in the empty input while there are no tags. */
  placeholder?: string;
  /** Disables typing and hides the remove buttons. */
  isDisabled?: boolean;
  /** Marks the label as required with the Kit asterisk. */
  isRequired?: boolean;
  /** Name of the text input, for forms that read it. */
  name?: string;
  /** Id of the text input; the label points at it. */
  id?: string;
  /** Accessible name when there is no visible `label`. */
  "aria-label"?: string;
  /** Classes for the field root. */
  className?: string;
}

/** Splits free text on commas and new lines into trimmed, non-empty tags. */
export function splitTags(text: string): string[] {
  return text
    .split(/[,\n\r]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Free-text list of short values shown as removable chips. Type a value and
 * press Enter, comma or Tab (or leave the field) to turn it into a tag; paste
 * text with commas or new lines to add several at once; Backspace in the empty
 * input removes the last tag. Tags are trimmed, duplicates are ignored without
 * looking at case, `maxTags` caps the list and `validate` can refuse a tag with
 * a message. The value is a plain `string[]`.
 *
 * Use for open-ended keywords, labels or e-mail recipients. When the choices
 * come from a fixed list use MultiComboBox; for one value use TextField.
 */
export function TagField({
  ref,
  value,
  onChange,
  label,
  description,
  errorMessage,
  size = "md",
  maxTags,
  validate,
  placeholder,
  isDisabled,
  isRequired,
  name,
  id,
  "aria-label": ariaLabel,
  className,
}: TagFieldProps) {
  const t = useKitMessages();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helpId = `${inputId}-help`;
  const [draft, setDraft] = useState("");
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const error = errorMessage ?? validationMessage ?? undefined;

  function commit(text: string) {
    const next = [...value];
    let message: string | null = null;
    for (const tag of splitTags(text)) {
      if (maxTags !== undefined && next.length >= maxTags) break;
      if (next.some((existing) => existing.toLowerCase() === tag.toLowerCase())) continue;
      const problem = validate?.(tag) ?? null;
      if (problem) {
        message = problem;
        continue;
      }
      next.push(tag);
    }
    setValidationMessage(message);
    if (next.length !== value.length) onChange(next);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const pressed = event["key"];
    if (pressed === "Enter" || pressed === ",") {
      event.preventDefault();
      if (draft.trim()) commit(draft);
    } else if (pressed === "Tab") {
      if (draft.trim()) {
        event.preventDefault();
        commit(draft);
      }
    } else if (pressed === "Backspace" && draft === "" && value.length > 0) {
      onChange(value.slice(0, -1));
      setValidationMessage(null);
    }
  }

  function onPaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    if (!/[,\n\r]/.test(text)) return;
    event.preventDefault();
    commit(draft + text);
  }

  function remove(tag: string) {
    onChange(value.filter((existing) => existing !== tag));
    setValidationMessage(null);
  }

  return (
    <div data-slot="tag-field" data-invalid={error ? "" : undefined} className={cn(fieldStyles.root, className)}>
      {label ? (
        <label htmlFor={inputId} className={cn(fieldStyles.label, isRequired && "after:ps-0.5 after:text-destructive after:content-['*']")}>
          {label}
        </label>
      ) : null}
      <div
        data-slot="tag-field-control"
        data-disabled={isDisabled ? "" : undefined}
        className={cn(controlMultilineVariants({ size }), "flex flex-wrap items-center gap-1.5 py-1", error && "border-destructive")}
      >
        {value.map((tag) => (
          <Badge key={tag.toLowerCase()} size="sm" data-slot="tag-field-tag" className="max-w-full">
            <span className="min-w-0 truncate">{tag}</span>
            {isDisabled ? null : (
              <button
                type="button"
                aria-label={t("Remove {tag}", { tag })}
                onClick={() => remove(tag)}
                className="inline-flex cursor-pointer items-center justify-center rounded-sm p-0.5 outline-none transition-[background-color,color] duration-(--duration-fast) ease-standard hover:bg-background-hover hover:text-foreground active:bg-background-active focus-visible:ring-3 focus-visible:ring-ring/35 motion-reduce:transition-none"
              >
                <X aria-hidden />
              </button>
            )}
          </Badge>
        ))}
        <input
          ref={ref}
          id={inputId}
          name={name}
          type="text"
          value={draft}
          disabled={isDisabled}
          placeholder={value.length === 0 ? placeholder : undefined}
          aria-label={label ? undefined : ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || description ? helpId : undefined}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => {
            if (draft.trim()) commit(draft);
          }}
          className="h-(--size-step-6) min-w-(--size-step-24) flex-1 bg-transparent text-inherit outline-none placeholder:text-foreground-quaternary disabled:cursor-not-allowed"
        />
      </div>
      {error ? (
        <p id={helpId} role="alert" data-slot="tag-field-error" className={fieldStyles.error}>
          {error}
        </p>
      ) : description ? (
        <p id={helpId} data-slot="tag-field-description" className={fieldStyles.description}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import { useId, useState, type ReactNode, type Ref, type ReactElement } from "react";
import type { Complete, NeedsName } from "../../lib/complete-props";
import { useTokenDraft } from "../../hooks/use-token-draft";
import { cn } from "../../lib/cn";
import { controlMultilineVariants } from "../../lib/control-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Chip } from "../chip/chip";
import { fieldStyles, type FieldSize, type FieldChromeProps } from "../field/field";

export interface TagFieldProps extends Pick<FieldChromeProps, "hideRequiredMark"> {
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

const SEPARATOR = /[,\n\r]/;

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
 * Use for open-ended keywords or labels. For people with an e-mail address use
 * RecipientField, for choices from a fixed list MultiComboBox, for one value TextField.
 */
export function TagField<P extends TagFieldProps>(props: Complete<P, TagFieldProps, NeedsName<P>>): ReactElement | null;
export function TagField({
  ref,
  value,
  onChange,
  label,
  hideRequiredMark,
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
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const error = errorMessage ?? validationMessage ?? undefined;

  function commit(text: string): string {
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
    return "";
  }

  const { draft, onTextChange, onKeyDown, onPaste, onBlur } = useTokenDraft({
    onCommit: commit,
    isFinished: (text) => SEPARATOR.test(text),
    readPaste: (before, text, after) => (SEPARATOR.test(text) ? before + text + after : null),
    onBackspace: () => {
      if (!value.length) return;
      onChange(value.slice(0, -1));
      setValidationMessage(null);
    },
  });

  function remove(tag: string) {
    onChange(value.filter((existing) => existing !== tag));
    setValidationMessage(null);
  }

  return (
    <div data-slot="tag-field" data-invalid={error ? "" : undefined} className={cn(fieldStyles.root, className)}>
      {label ? (
        <label htmlFor={inputId} className={cn(fieldStyles.label, isRequired && !hideRequiredMark && "after:ps-0.5 after:text-destructive after:content-['*']")}>
          {label}
        </label>
      ) : null}
      <div
        data-slot="tag-field-control"
        data-disabled={isDisabled ? "" : undefined}
        className={cn(controlMultilineVariants({ size }), "flex flex-wrap items-center gap-1.5 py-0.5 has-[[data-slot=tag-field-tag]]:ps-0.75", error && "border-destructive")}
      >
        {value.map((tag) => (
          <Chip
            key={tag.toLowerCase()}
            data-slot="tag-field-tag"
            onRemove={isDisabled ? undefined : () => remove(tag)}
            removeLabel={t("Remove {tag}", { tag })}
          >
            {tag}
          </Chip>
        ))}
        <input
          ref={ref}
          id={inputId}
          name={name}
          type="text"
          // Without it Android offers "Next", which leaves the field instead of adding the tag.
          enterKeyHint="enter"
          value={draft}
          disabled={isDisabled}
          placeholder={value.length === 0 ? placeholder : undefined}
          aria-label={label ? undefined : ariaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || description ? helpId : undefined}
          onChange={(event) => onTextChange(event.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={onBlur}
          className="h-(--size-step-7) min-w-(--size-step-24) flex-1 bg-transparent text-inherit outline-none placeholder:text-foreground-tertiary disabled:cursor-not-allowed"
        />
      </div>
      {error ? (
        <p id={helpId} role="alert" data-slot="tag-field-error" className={cn("m-0", fieldStyles.error)}>
          {error}
        </p>
      ) : description ? (
        <p id={helpId} data-slot="tag-field-description" className={cn("m-0", fieldStyles.description)}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

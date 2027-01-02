"use client";

import type { Complete, NeedsHandler, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { useKitMessages } from "../../providers/kit-messages";

import { Search, X } from "lucide-react";
import type { Ref, ReactElement } from "react";
import {
  Button as AriaButton,
  Group,
  Input,
  SearchField as AriaSearchField,
  type SearchFieldProps as AriaSearchFieldProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlAffordanceVariants, fieldTouchRoom, fieldInputTouch, type ControlShape, type ControlVariant } from "../../lib/control-styles";
import { inputHints, type AutoCapitalizeProps } from "../../lib/input-hints";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldInputClassName,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";

export interface SearchFieldProps extends Omit<AriaSearchFieldProps, "className" | "children" | "style">, FieldChromeProps, AutoCapitalizeProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + control + help). */
  className?: string;
  /** Classes for the bordered control. */
  controlClassName?: string;
  /** `md` 32px (default) or `compact` 28px for toolbars. */
  size?: FieldSize;
  /** Visual treatment for the search field; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. */
  shape?: ControlShape;
  /** @default "Search" */
  /** Hint shown while the field is empty. */
  placeholder?: string;
}

/**
 * A search input: leading magnifier, clear (×) button once there is text,
 * Escape clears, Enter fires `onSubmit`. 32px tall, 6px radius.
 *
 * Use to filter a list or table in place, or to search a module. Not for
 * picking one record from a known set (use ComboBox) and not for the global
 * ⌘K palette (use the command menu).
 */
export function SearchField<P extends SearchFieldProps>(props: Complete<P, SearchFieldProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue"> & NeedsInvalid<P>>): ReactElement | null;
export function SearchField({
  ref,
  className,
  controlClassName,
  size = "md",
  variant = "default",
  shape = "control",
  placeholder: placeholderMessageOverride,
  label,
  hideRequiredMark,
  description,
  errorMessage,
  isDisabled,
  isInvalid,
  ...props
}: SearchFieldProps) {
  const t = useKitMessages();
  const placeholder = placeholderMessageOverride === undefined ? t("Search") : placeholderMessageOverride;
  return (
    <AriaSearchField
      {...inputHints("search")}
      {...props}
      ref={ref}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      data-slot="search-field"
      className={cn("group/search", fieldStyles.root, className)}
    >
      {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      <Group
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        className={cn(fieldControlVariants({ size, variant, shape }), "pe-1", controlClassName)}
      >
        <Search aria-hidden className="text-foreground-tertiary" />
        <Input placeholder={placeholder} className={cn(fieldInputClassName, fieldInputTouch, fieldTouchRoom.input)} />
        {/* Empty, there is nothing to clear: the text has the room. */}
        <span className={cn("flex shrink-0 pointer-coarse:max-w-(--size-step-9) pointer-coarse:group-data-[empty]/search:grow-0", fieldTouchRoom.row)}>
          <span className={cn(fieldTouchRoom.cell, "justify-end")}>
            <AriaButton
              className={cn(controlAffordanceVariants({ size, shape }), fieldTouchRoom.button, "group-data-[empty]/search:invisible")}
            >
              <X aria-hidden />
            </AriaButton>
          </span>
        </span>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
    </AriaSearchField>
  );
}

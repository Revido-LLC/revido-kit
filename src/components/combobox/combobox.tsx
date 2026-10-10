"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode, Ref } from "react";
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  Group,
  Input,
  ListBox,
  Popover,
  useFilter,
  type ComboBoxProps as AriaComboBoxProps,
  type Key,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { kitLayerStyle } from "../../lib/overlay";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldInputClassName,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";
import {
  listBoxClassName,
  listBoxPopoverClassName,
  renderSelectItems,
  type SelectItems,
  type SelectOption,
  type SelectOptionSection,
} from "../select/select";

type Entry = SelectOption | SelectOptionSection;
import { Spinner } from "../spinner/spinner";

export interface ComboBoxProps
  extends Omit<
      AriaComboBoxProps<Entry, "single">,
      | "className"
      | "children"
      | "style"
      | "items"
      | "defaultItems"
      | "value"
      | "defaultValue"
      | "onChange"
      | "selectionMode"
      | "defaultFilter"
    >,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + input + help). */
  className?: string;
  /** Classes for the bordered control. */
  controlClassName?: string;
  /** Options and/or sections (same shape as Select). */
  items: SelectItems;
  /**
   * `"contains"` (default) / `"startsWith"` filter `items` as the user types.
   * `"none"` shows `items` as given — filter them yourself (e.g. server-side
   * from `onInputChange`) for async search.
   */
  filter?: "contains" | "startsWith" | "none";
  /** The selected option id (controlled). */
  selectedKey?: Key | null;
  /** The initially selected option id (uncontrolled). */
  defaultSelectedKey?: Key | null;
  /** Called with the newly selected id (`null` when cleared). */
  onSelectionChange?: (key: Key | null) => void;
  /** Shows a spinner in the input while async results load. */
  isLoading?: boolean;
  /** Shown in the popover when nothing matches. @default "No results" */
  emptyState?: ReactNode;
  placeholder?: string;
  /** `md` 32px (default) or `compact` 28px. */
  size?: FieldSize;
}

/**
 * A text input with a filtered option list: type to narrow, arrows to move,
 * Enter to pick. Same option rows as Select (check, dot/icon, description,
 * sections) plus an empty state, and an async mode (`filter="none"` +
 * `onInputChange` + `isLoading`) for server-side search.
 *
 * Use to pick one record from a long or searchable list (clients, people,
 * projects). For short fixed lists use Select; for free text use TextField.
 */
export function ComboBox({
  ref,
  className,
  controlClassName,
  items,
  filter = "contains",
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  isLoading = false,
  emptyState = "No results",
  placeholder,
  size = "md",
  label,
  description,
  errorMessage,
  isDisabled,
  isInvalid,
  ...props
}: ComboBoxProps) {
  const { contains, startsWith } = useFilter({ sensitivity: "base" });
  const filtering = filter !== "none";
  return (
    <AriaComboBox<Entry, "single">
      {...props}
      ref={ref}
      {...(filtering ? { defaultItems: items } : { items })}
      {...(filtering ? { defaultFilter: filter === "startsWith" ? startsWith : contains } : {})}
      {...(selectedKey !== undefined ? { value: selectedKey } : {})}
      {...(defaultSelectedKey !== undefined ? { defaultValue: defaultSelectedKey } : {})}
      onChange={(key) => onSelectionChange?.(key)}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      allowsEmptyCollection
      data-slot="combobox"
      className={cn(fieldStyles.root, className)}
    >
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <Group
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        className={cn(fieldControlVariants({ size }), "pr-1", controlClassName)}
      >
        <Input placeholder={placeholder} className={fieldInputClassName} />
        {isLoading ? <Spinner size="sm" label="Loading" className="text-foreground-tertiary" /> : null}
        <AriaButton
          className={cn(
            "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-foreground-tertiary outline-none",
            "hover:bg-background-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/35 disabled:cursor-not-allowed",
          )}
        >
          <ChevronDown aria-hidden />
        </AriaButton>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover offset={4} style={kitLayerStyle} className={listBoxPopoverClassName}>
        <ListBox<Entry>
          className={listBoxClassName}
          renderEmptyState={() => (
            <div data-slot="combobox-empty" className="px-2 py-1.5 text-body text-foreground-tertiary">
              {isLoading ? "Loading…" : emptyState}
            </div>
          )}
        >
          {renderSelectItems}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}

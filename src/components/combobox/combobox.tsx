"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, Search } from "lucide-react";
import { useContext, useState, type ReactNode, type Ref } from "react";
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  Group,
  Input,
  ListBox,
  Popover,
  useFilter,
  type ComboBoxProps as AriaComboBoxProps,
  type Key,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import type { ControlVariant } from "../../lib/control-styles";
import { controlAffordanceVariants } from "../../lib/control-styles";
import { optionMatches } from "../option/option-filter";
import { OptionLeadingContent } from "../option/option-item-content";
import type { OptionSection } from "../option/option";
import { kitLayerStyle, useModalPortalContainer } from "../../lib/overlay";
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

type Entry = SelectOption | SelectOptionSection | OptionSection;
import { Spinner } from "../spinner/spinner";

function SelectedLeading() {
  const state = useContext(ComboBoxStateContext);
  const item = state?.selectedItems[0];
  const option = item?.value as SelectOption | undefined;
  // A typed query is not the selected value; hide its adornment until it matches.
  return option && state?.inputValue === option.label ? <OptionLeadingContent leading={option.leading} /> : null;
}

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
  /** Hint shown before a value is entered; use it to suggest the expected combo box input. */
  placeholder?: string;
  /** `md` 32px (default) or `compact` 28px. */
  size?: FieldSize;
  /** Visual treatment for the combo box; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /**
   * `"select"` (default): a picker with a chevron that opens the full list.
   * `"search"`: a lookup (address, record search) with a leading search icon
   * and no chevron; the list opens as the person types. Pair with
   * `filter="none"` + `onInputChange` + `isLoading` for server-side results.
   */
  appearance?: "select" | "search";
}

/**
 * A text input with a filtered option list: type to narrow, arrows to move,
 * Enter to pick. Same option rows as Select (check, semantic leading, description,
 * sections) plus an empty state, and an async mode (`filter="none"` +
 * `onInputChange` + `isLoading`) for server-side search.
 *
 * Use to pick one record from a long or searchable list (clients, people,
 * projects). For short fixed lists use Select; for free text use TextField.
 * `appearance="search"` turns it into a lookup (address or record search):
 * search icon, no chevron. For a query that filters a page, use SearchField.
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
  emptyState: emptyStateMessageOverride,
  placeholder,
  size = "md",
  variant = "default",
  appearance = "select",
  label,
  description,
  errorMessage,
  isDisabled,
  isInvalid,
  inputValue,
  defaultInputValue,
  onInputChange,
  onOpenChange,
  ...props
}: ComboBoxProps) {
  const portalContainer = useModalPortalContainer();
  const t = useKitMessages();
  const emptyState = emptyStateMessageOverride === undefined ? t("No results") : emptyStateMessageOverride;
  const { contains, startsWith } = useFilter({ sensitivity: "base" });
  const filtering = filter !== "none";
  const options = items.flatMap((entry) => "items" in entry ? entry.items : "options" in entry ? entry.options : [entry]);
  const match = filter === "startsWith" ? startsWith : contains;
  const [query, setQuery] = useState(defaultInputValue ?? "");
  const [showAll, setShowAll] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const hasKeywords = options.some((option) => option.keywords?.length || option.meta);
  // React Aria's defaultFilter only receives text, so aliases on two records
  // with the same label need filtering by the data object's identity instead.
  // Outside the list, React Aria still needs every item to resolve a controlled selection and its text.
  const filteredItems = !isOpen || showAll ? items : items.reduce<SelectItems>((result, entry) => {
    const matches = (option: SelectOption) => optionMatches(option, inputValue ?? query, match);
    if ("items" in entry) {
      const children = entry.items.filter(matches);
      if (children.length) result.push({ ...entry, items: children });
    } else if ("options" in entry) {
      const children = entry.options.filter(matches);
      if (children.length) result.push({ ...entry, options: children });
    } else if (matches(entry)) result.push(entry);
    return result;
  }, []);
  return (
    <AriaComboBox<Entry, "single">
      {...props}
      ref={ref}
      {...(filtering && !hasKeywords ? { defaultItems: items, defaultFilter: match } : { items: filtering ? filteredItems : items })}
      inputValue={inputValue}
      defaultInputValue={defaultInputValue}
      onInputChange={(value) => {
        setQuery(value);
        setShowAll(false);
        onInputChange?.(value);
      }}
      onOpenChange={(open, trigger) => {
        setIsOpen(open);
        setShowAll(open && (trigger === "manual" || (trigger === "focus" && props.menuTrigger === "focus")));
        onOpenChange?.(open, trigger);
      }}
      {...(selectedKey !== undefined ? { value: selectedKey } : {})}
      {...(defaultSelectedKey !== undefined ? { defaultValue: defaultSelectedKey } : {})}
      onChange={(key) => onSelectionChange?.(key)}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      allowsEmptyCollection
      data-slot="combobox"
      data-appearance={appearance}
      className={cn(fieldStyles.root, className)}
    >
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <Group
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        className={cn(fieldControlVariants({ size, variant }), appearance === "select" && "pe-1", controlClassName)}
      >
        {appearance === "search" ? <Search aria-hidden data-slot="combobox-search-icon" className="text-foreground-tertiary" /> : null}
        <SelectedLeading />
        <Input placeholder={placeholder} className={fieldInputClassName} />
        {isLoading ? <Spinner size="sm" label={t("Loading")} className="text-foreground-tertiary" /> : null}
        {appearance === "select" ? (
          <AriaButton
            className={controlAffordanceVariants({ size })}
          >
            <ChevronDown aria-hidden />
          </AriaButton>
        ) : null}
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <Popover UNSTABLE_portalContainer={portalContainer} offset={4} style={kitLayerStyle} className={listBoxPopoverClassName}>
        <ListBox<Entry>
          className={listBoxClassName}
          renderEmptyState={() => (
            <div data-slot="combobox-empty" className="px-2 py-1.5 text-body text-foreground-tertiary">
              {isLoading ? t("Loading…") : emptyState}
            </div>
          )}
        >
          {renderSelectItems}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}

"use client";

import type { Complete, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown } from "lucide-react";
import { useContext, useEffect, useRef, useState, type ContextType, type KeyboardEvent, type ReactNode, type Ref, type ReactElement } from "react";
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  Group,
  Input,
  ListBox,
  useFilter,
  type ComboBoxProps as AriaComboBoxProps,
  type Key,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import type { ControlShape, ControlVariant } from "../../lib/control-styles";
import { controlAffordanceVariants, fieldInputTouch } from "../../lib/control-styles";
import { optionMatches, optionRank } from "../../lib/option-filter";
import { OptionLeadingContent } from "../option/option-item-content";
import type { OptionSection } from "../option/option";
import { ComboBoxPopover } from "../../lib/combobox-popover";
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
  renderSelectItems,
  type SelectItems,
  type SelectOption,
  type SelectOptionSection,
} from "../select/select";
import { listBoxClassName, listBoxPopoverClassName } from "../../lib/list-box-styles";

type Entry = SelectOption | SelectOptionSection | OptionSection;
import { Spinner } from "../spinner/spinner";

/**
 * The input. With a typed search open and no option highlighted, Enter picks the first enabled option, the best
 * match for what was typed, in place of reverting the text: "usa" then Enter picks United States.
 */
function ComboBoxInput({ placeholder, picksFirst }: { placeholder: string | undefined; picksFirst: boolean }) {
  const state = useContext(ComboBoxStateContext);
  useSelectedNameAfterClose(state);
  const pickFirst = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    // Enter that confirms IME text (Japanese, Chinese) belongs to the text. Safari sends it after the composition, as 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return event.stopPropagation();
    if (!picksFirst || !state?.isOpen || state.selectionManager.focusedKey != null || !state.inputValue.trim()) return;
    const first = firstOptionKey(state.collection, (key) => state.selectionManager.canSelectItem(key));
    if (first == null) return;
    // Before React Aria's own Enter, which would put back the old text.
    event.preventDefault();
    event.stopPropagation();
    // Not setSelectedKey: for the option that is already selected that changes nothing and leaves the list open.
    state.selectionManager.select(first);
  };
  // Without the hint Android offers "Next", which leaves the field instead of picking the option.
  return <Input placeholder={placeholder} enterKeyHint="done" className={cn(fieldInputClassName, fieldInputTouch)} onKeyDownCapture={pickFirst} />;
}

/**
 * Closing the list without a pick puts back the selected option's name. React Aria looks that name up in the filtered
 * list, so text that hid the selected option left the field empty while its value stayed selected. Once the closed list
 * holds every option again, reverting finds the name, whatever closed it (Escape, Enter, Tab, scrolling, Dismiss).
 */
function useSelectedNameAfterClose(state: ContextType<typeof ComboBoxStateContext>) {
  const typed = useRef("");
  useEffect(() => {
    if (!state) return;
    if (state.isOpen) typed.current = state.inputValue;
    else if (state.inputValue !== "" || state.value == null) typed.current = "";
    // Text the user cleared stays empty; the full list can arrive one render after the list closes.
    else if (typed.current && state.selectedItems.length) {
      typed.current = "";
      state.revert();
    }
  });
}

interface OptionCollection {
  getFirstKey(): Key | null;
  getKeyAfter(key: Key): Key | null;
  getItem(key: Key): { type: string } | null;
}

/** The key of the first option that can be picked, inside sections too. Selecting a disabled one would clear the value. */
function firstOptionKey(collection: OptionCollection, canSelect: (key: Key) => boolean): Key | null {
  for (let key = collection.getFirstKey(); key != null; key = collection.getKeyAfter(key)) {
    if (collection.getItem(key)?.type === "item" && canSelect(key)) return key;
  }
  return null;
}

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
      // React Aria deprecates its key props for `value`; the Kit keeps them, as in Select, so they are declared below without that mark.
      | "selectedKey" | "defaultSelectedKey" | "onSelectionChange"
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
   * `"contains"` (default) / `"startsWith"` filter `items` as the user types. Options whose label or
   * keyword is what was typed come first, then those that start with it ("usa" puts United States
   * first), and Enter picks the first.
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
  /** Hint shown while the field is empty. */
  placeholder?: string;
  /** `md` 32px (default) or `compact` 28px. */
  size?: FieldSize;
  /** Visual treatment for the combo box; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. */
  shape?: ControlShape;
}

/**
 * A text input with a filtered option list: type to narrow, arrows to move,
 * Enter to pick. Same option rows as Select (check, semantic leading, description,
 * sections) plus an empty state, and an async mode (`filter="none"` +
 * `onInputChange` + `isLoading`) for server-side search.
 *
 * Use to pick one record from a long or searchable list (clients, people,
 * projects). For short fixed lists use Select; for free text use TextField.
 */
export function ComboBox<P extends ComboBoxProps>(props: Complete<P, ComboBoxProps, NeedsName<P> & NeedsInvalid<P>>): ReactElement | null;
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
  shape = "control",
  label,
  hideRequiredMark,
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
  const typed = inputValue ?? query;
  const matches = (option: SelectOption) => optionMatches(option, typed, match);
  // The best match first: an exact label or keyword, then one that starts with the text.
  const ranked = <T extends SelectOption>(list: readonly T[]): T[] => list
    .filter(matches)
    .map((option, index) => ({ option, index, rank: optionRank(option, typed, startsWith) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ option }) => option);
  const isOption = (entry: Entry): entry is SelectOption => !("items" in entry) && !("options" in entry);
  // A flat list is ranked as a whole; a list with sections is ranked inside each section.
  const filteredItems: SelectItems = !isOpen || showAll ? items : items.every(isOption) ? ranked(items.filter(isOption)) : items.reduce<SelectItems>((result, entry) => {
    if ("items" in entry) {
      const children = ranked(entry.items);
      if (children.length) result.push({ ...entry, items: children });
    } else if ("options" in entry) {
      const children = ranked(entry.options);
      if (children.length) result.push({ ...entry, options: children });
    } else if (matches(entry)) result.push(entry);
    return result;
  }, []);
  return (
    <AriaComboBox<Entry, "single">
      {...props}
      ref={ref}
      {...(filtering && !hasKeywords && filter === "startsWith" ? { defaultItems: items, defaultFilter: match } : { items: filtering ? filteredItems : items })}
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
      className={cn(fieldStyles.root, className)}
    >
      {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      <Group
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        className={cn(fieldControlVariants({ size, variant, shape }), "pe-1", controlClassName)}
      >
        <SelectedLeading />
        <ComboBoxInput placeholder={placeholder} picksFirst={filtering && !showAll} />
        {isLoading ? <Spinner size="sm" label={t("Loading")} className="text-foreground-tertiary" /> : null}
        <AriaButton
          className={controlAffordanceVariants({ size, shape })}
        >
          <ChevronDown aria-hidden />
        </AriaButton>
      </Group>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <ComboBoxPopover offset={4} className={listBoxPopoverClassName}>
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
      </ComboBoxPopover>
    </AriaComboBox>
  );
}

"use client";

import type { Complete, NeedsInvalid, NeedsName } from "../../lib/complete-props";
import { useKitMessages } from "../../providers/kit-messages";

import { ChevronDown } from "lucide-react";
import { useContext, useId, type ReactNode, type Ref, type ReactElement } from "react";
import {
  Button as AriaButton,
  Collection,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Select as AriaSelect,
  SelectStateContext,
  SelectValue,
  type Key,
  type ListBoxItemProps,
  type SelectProps as AriaSelectProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { touchTarget, type ControlShape, type ControlVariant } from "../../lib/control-styles";
import { listBoxClassName, listBoxPopoverClassName } from "../../lib/list-box-styles";
import { OptionItemContent } from "../option/option-item-content";
import type { Option, OptionLeading, OptionSection } from "../option/option";
import { LayerPopover } from "../../lib/layer-popover";
import { useReopenFocus } from "../../lib/use-reopen-focus";
import {
  FieldHelp,
  FieldLabel,
  fieldControlVariants,
  fieldStyles,
  type FieldChromeProps,
  type FieldSize,
} from "../field/field";

/* ------------------------------------------------------------------------- */
/* Shared option model + listbox pieces (also used by ComboBox).               */
/* ------------------------------------------------------------------------- */

/** Shared option content with React Aria's numeric or string identity. */
export interface SelectOption extends Omit<Option, "id"> {
  id: Key;
}

/** A titled group of options, using the Select collection API. */
export interface SelectOptionSection {
  id: Key;
  title: string;
  items: SelectOption[];
}

export type SelectItems = Array<SelectOption | SelectOptionSection | OptionSection>;

const isSection = (entry: SelectOption | SelectOptionSection | OptionSection): entry is SelectOptionSection | OptionSection =>
  "items" in entry || "options" in entry;

export interface SelectItemProps extends Omit<ListBoxItemProps<object>, "className" | "children" | "style"> {
  className?: string;
  /** Text of the option. */
  children?: ReactNode;
  /** Supporting line below the text. */
  description?: ReactNode;
  /** Compact neutral metadata, rendered only in the option list. */
  meta?: string;
  /** Icon, avatar, status or other visual before the text. */
  leading?: OptionLeading;
  /** Shows a keyboard shortcut; the app registers the shortcut itself. */
  shortcut?: string;
  /** With `isDisabled`, why the option cannot be chosen. */
  disabledReason?: string;
  /** Colour by intent: `danger` for a destructive choice. */
  tone?: "default" | "danger";
}

/** One shared option row in a Select, ComboBox or custom ListBox. */
export function SelectItem({ className, children, description, meta, leading, shortcut, disabledReason, tone, textValue, ...props }: SelectItemProps) {
  const metadataDescriptionId = useId();
  return (
    <ListBoxItem
      {...props}
      // Keep metadata linked even when a searchable collection remounts its Text slots.
      render={meta && !props.render ? (domProps) => "href" in domProps
        ? <a {...domProps} aria-describedby={metadataDescriptionId} />
        : <div {...domProps} aria-describedby={metadataDescriptionId} />
        : props.render}
      value={props.value ?? { leading }}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      data-slot="select-item"
      className={cn(
        "relative flex min-h-control-compact cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1 text-body text-foreground outline-none",
        "focus:bg-background-hover pressed:bg-background-active disabled:cursor-not-allowed disabled:opacity-50",
        tone === "danger" && "text-destructive focus:bg-destructive-subtle",
        className,
      )}
    >
      {({ isSelected, selectionMode, isDisabled }) => <OptionItemContent label={children} description={description} meta={meta} leading={leading} shortcut={shortcut} disabledReason={isDisabled ? disabledReason : undefined} tone={tone} selectionMode={selectionMode} isSelected={isSelected} descriptionId={meta ? metadataDescriptionId : undefined} textSlots />}
    </ListBoxItem>
  );
}

export interface SelectSectionProps {
  /** Stable key of the section. */
  id?: Key;
  /** Small heading above the group. */
  title?: ReactNode;
  /** The section's `SelectItem`s. */
  children: ReactNode;
  className?: string;
}

/** A titled group of SelectItems. */
export function SelectSection({ id, title, children, className }: SelectSectionProps) {
  return (
    <ListBoxSection id={id} className={cn("not-first:border-t not-first:border-border-subtle not-first:pt-1", className)}>
      {title ? <Header className="px-2 pt-1.5 pb-1 text-2xs font-medium text-foreground-tertiary">{title}</Header> : null}
      {children}
    </ListBoxSection>
  );
}

function renderOption(option: SelectOption) {
  return (
    <SelectItem
      key={option.id}
      id={option.id}
      textValue={option.label}
      description={option.description}
      meta={option.meta}
      leading={option.leading}
      shortcut={option.shortcut}
      tone={option.tone}
      disabledReason={option.disabledReason}
      isDisabled={option.isDisabled}
    >
      {option.label}
    </SelectItem>
  );
}

/** Renders `items` (options and sections) as listbox children. */
export function renderSelectItems(entry: SelectOption | SelectOptionSection | OptionSection) {
  if (isSection(entry)) {
    return (
      <SelectSection key={entry.id} id={entry.id} title={"items" in entry ? entry.title : entry.label}>
        <Collection items={"items" in entry ? entry.items : entry.options}>{renderOption}</Collection>
      </SelectSection>
    );
  }
  return renderOption(entry);
}

function SelectedValue({ placeholder }: { placeholder: string }) {
  const state = useContext(SelectStateContext);
  return <SelectValue<SelectOption> className="flex min-w-0 flex-1 items-center gap-2 truncate">
    {({ isPlaceholder, selectedItems, selectedText }) => {
      if (isPlaceholder) return <span className="truncate text-foreground-tertiary">{placeholder}</span>;
      const option = selectedItems[0];
      const node = state?.selectedItems[0];
      return <OptionItemContent presentation="value" label={option?.label ?? selectedText} leading={option?.leading ?? node?.props.leading} />;
    }}
  </SelectValue>;
}

function SelectList({ items, children }: Pick<SelectProps, "items" | "children">) {
  const ref = useReopenFocus<HTMLDivElement>();
  return items
    ? <ListBox ref={ref} items={items} className={listBoxClassName}>{renderSelectItems}</ListBox>
    : <ListBox ref={ref} className={listBoxClassName}>{children}</ListBox>;
}

/* ------------------------------------------------------------------------- */
/* Select                                                                     */
/* ------------------------------------------------------------------------- */

export interface SelectProps
  extends Omit<
      AriaSelectProps<SelectOption, "single">,
      // React Aria deprecates its key props for `value`; the Kit keeps them, as in Tabs, so they are declared below without that mark.
      | "selectedKey" | "defaultSelectedKey" | "onSelectionChange"
      | "className" | "children" | "style" | "value" | "defaultValue" | "onChange" | "selectionMode" | "placeholder"
    >,
    FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  /** Classes for the root (label + trigger + help). */
  className?: string;
  /** Classes for the trigger button. */
  triggerClassName?: string;
  /** Options and/or sections. Omit to pass `SelectItem` children instead. */
  items?: SelectItems;
  /** Hand-written `SelectItem` / `SelectSection` children (when not using `items`). */
  children?: ReactNode;
  /** The selected option id (controlled). `null` = nothing selected. */
  selectedKey?: Key | null;
  /** The initially selected option id (uncontrolled). */
  defaultSelectedKey?: Key | null;
  /** Called with the newly selected id. */
  onSelectionChange?: (key: Key | null) => void;
  /** Text shown while nothing is selected. @default "Select…" */
  placeholder?: string;
  /** `md` 32px (default) or `compact` 28px for tables, filters and toolbars. */
  size?: FieldSize;
  /** Visual treatment for the select; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. */
  shape?: ControlShape;
}

/**
 * Pick one option from a list in a popover. Trigger is 32px (28 compact),
 * 6px radius, raised surface; options are 28px rows with a check mark,
 * shared leading visuals and description, and can be grouped in sections.
 * Typeahead, arrow keys, Home/End, Escape.
 *
 * Use when there are more than ~5 options or space is tight. Not for 2–5
 * always-visible choices (RadioGroup / segmented Tabs), not for long or
 * searchable lists (ComboBox), and not for actions (Menu).
 */
export function Select<P extends SelectProps>(props: Complete<P, SelectProps, NeedsName<P> & NeedsInvalid<P>>): ReactElement | null;
export function Select({
  ref,
  className,
  triggerClassName,
  items,
  children,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  placeholder: placeholderMessageOverride,
  size = "md",
  variant = "default",
  shape = "control",
  label,
  hideRequiredMark,
  description,
  errorMessage,
  ...props
}: SelectProps) {
  const t = useKitMessages();
  const placeholder = placeholderMessageOverride === undefined ? t("Select…") : placeholderMessageOverride;
  return (
    <AriaSelect<SelectOption, "single">
      {...props}
      ref={ref}
      {...(selectedKey !== undefined ? { value: selectedKey } : {})}
      {...(defaultSelectedKey !== undefined ? { defaultValue: defaultSelectedKey } : {})}
      onChange={(key) => onSelectionChange?.(key)}
      placeholder={placeholder}
      data-slot="select"
      className={cn("group/select", fieldStyles.root, className)}
    >
      {label ? <FieldLabel hideRequiredMark={hideRequiredMark}>{label}</FieldLabel> : null}
      <AriaButton
        data-slot="select-trigger"
        className={cn(
          fieldControlVariants({ size, variant, shape }),
          touchTarget,
          "relative cursor-pointer justify-between text-start duration-(--duration-fast) motion-reduce:transition-none",
          "pressed:bg-background-active",
          // Open and invalid are separate states: the open frame gets its own surface cue
          // and border, and the compound rule keeps the destructive border when both hold.
          "group-data-[open]/select:border-ring group-data-[open]/select:bg-background-hover",
          "group-data-[invalid]/select:border-destructive group-data-[invalid]/select:group-data-[open]/select:border-destructive",
          triggerClassName,
        )}
      >
        <SelectedValue placeholder={placeholder} />
        <ChevronDown aria-hidden className="text-foreground-tertiary" />
      </AriaButton>
      <FieldHelp description={description} errorMessage={errorMessage} />
      <LayerPopover offset={4} className={listBoxPopoverClassName}>
        <SelectList items={items}>{children}</SelectList>
      </LayerPopover>
    </AriaSelect>
  );
}

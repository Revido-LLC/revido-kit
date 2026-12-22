"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { ChevronDown } from "lucide-react";
import { useContext, useEffect, useId, useRef, type ComponentProps, type ReactNode, type Ref } from "react";
import { useInteractOutside } from "react-aria";
import {
  Button as AriaButton,
  Collection,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  PopoverContext,
  Select as AriaSelect,
  SelectValue,
  SelectStateContext,
  type Key,
  type ListBoxItemProps,
  type SelectProps as AriaSelectProps,
  useSlottedContext,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import type { ControlShape, ControlVariant } from "../../lib/control-styles";
import { surfaceTier } from "../../lib/surface-styles";
import { OptionItemContent } from "../option/option-item-content";
import type { Option, OptionLeading, OptionSection } from "../option/option";
import { kitLayerStyle, useOverlayPlacement } from "../../lib/overlay";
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

/** Popover surface for listbox overlays (Select, ComboBox). */
export const listBoxPopoverClassName = cn(
  `z-popover min-w-(--trigger-width) overflow-hidden rounded-control border border-border-subtle ${surfaceTier.popover} text-popover-foreground shadow-popover outline-none`,
  "entering:animate-in entering:fade-in-0 entering:zoom-in-95 exiting:animate-out exiting:fade-out-0 exiting:zoom-out-95 duration-(--duration-base)",
);

export const listBoxClassName = "max-h-(--size-step-72) overflow-auto p-1 outline-none";

export interface SelectItemProps extends Omit<ListBoxItemProps<object>, "className" | "children" | "style"> {
  className?: string;
  /** Content rendered inside the select item; provide it when composing its body or slots. */
  children?: ReactNode;
  /** Supporting description below the select item title; provide it when the title needs context. */
  description?: ReactNode;
  /** Compact neutral metadata, rendered only in the option list. */
  meta?: string;
  /** Content placed before the main label in select item; use it for an icon, avatar or other identifier. */
  leading?: OptionLeading;
  /** Keyboard shortcut displayed by select item; set it when the same action also has a registered shortcut. */
  shortcut?: string;
  /** Explain why the select item cannot be used; provide it when disabling an available-looking action. */
  disabledReason?: string;
  /** Semantic colour treatment for the select item; choose it to convey status or action intent. */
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
  /** Stable identifier for select section; provide it when selection, linking or accessibility needs a persistent key. */
  id?: Key;
  /** Small heading above the group. */
  title?: ReactNode;
  /** Content rendered inside the select section; provide it when composing its body or slots. */
  children: ReactNode;
  className?: string;
}

/** A titled group of SelectItems. */
export function SelectSection({ id, title, children, className }: SelectSectionProps) {
  return (
    <ListBoxSection id={id} className={cn("not-first:border-t not-first:border-border-subtle not-first:pt-1 not-first:border-t not-first:border-border-subtle not-first:pt-1", className)}>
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

/* ------------------------------------------------------------------------- */
/* Select                                                                     */
/* ------------------------------------------------------------------------- */

export interface SelectProps
  extends Omit<
      AriaSelectProps<SelectOption, "single">,
      "className" | "children" | "style" | "value" | "defaultValue" | "onChange" | "selectionMode" | "placeholder"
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
  /** Corner radius of the trigger, same names as Button `shape`. `control` (default, 6px) suits forms; `pill` matches SegmentedControl, FilterButton and Button in a toolbar. */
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
  description,
  errorMessage,
  ...props
}: SelectProps) {
  const placementProps = useOverlayPlacement();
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
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <AriaButton
        data-slot="select-trigger"
        className={cn(
          fieldControlVariants({ size, variant, shape }),
          "cursor-pointer justify-between text-start duration-(--duration-fast) motion-reduce:transition-none",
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
      <SelectPopover {...placementProps}>
        {items ? (
          <ListBox items={items} className={listBoxClassName}>
            {renderSelectItems}
          </ListBox>
        ) : (
          <ListBox className={listBoxClassName}>{children}</ListBox>
        )}
      </SelectPopover>
    </AriaSelect>
  );
}

/**
 * Non-modal, so a Select nested in a Sheet or Dialog mounts no underlay that fights the parent modal (ComboBox sets
 * this through context). React Aria never dismisses a non-modal popover on an outside press, and as the topmost
 * overlay it also keeps a parent Popover open, so the list closes itself.
 */
function SelectPopover(props: ComponentProps<typeof Popover>) {
  const state = useContext(SelectStateContext);
  const triggerRef = useSlottedContext(PopoverContext)?.triggerRef;
  const ref = useRef<HTMLElement>(null);
  const isOpen = state?.isOpen ?? false;
  // Whether the press in progress began outside this open list. The hook reports a press on its click, which can come
  // late or never (a drag), so without this a press that already closed the list would close it again once reopened.
  const dismisses = useRef(false);
  useEffect(() => { if (!isOpen) dismisses.current = false; }, [isOpen]);
  useInteractOutside({
    ref,
    // A tap on the trigger toggles the list by itself; closing it here first would make that tap open it again.
    onInteractOutsideStart: (event) => { dismisses.current = isOpen && !(event.pointerType === "touch" && triggerRef?.current?.contains(event.target as Node)); },
    onInteractOutside: () => { if (dismisses.current) state?.close(); },
  });
  return <Popover {...props} ref={ref} isNonModal offset={4} style={kitLayerStyle} className={listBoxPopoverClassName} />;
}

"use client";

import { Check, ChevronDown } from "lucide-react";
import type { CSSProperties, ReactNode, Ref } from "react";
import {
  Button as AriaButton,
  Collection,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  Select as AriaSelect,
  SelectValue,
  Text,
  type Key,
  type ListBoxItemProps,
  type SelectProps as AriaSelectProps,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { kitLayerStyle } from "../../lib/overlay";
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

/** One option in a Select or ComboBox. */
export interface SelectOption {
  id: Key;
  /** Visible text; also used for typeahead and filtering. */
  label: string;
  /** Second line in the list (not shown in the trigger). */
  description?: string;
  /** Leading icon (16px lucide icon). */
  icon?: ReactNode;
  /** Leading status dot: any CSS colour, normally a token — `"var(--success)"`. */
  dot?: string;
  isDisabled?: boolean;
}

/** A titled group of options. */
export interface SelectOptionSection {
  id: Key;
  title: string;
  items: SelectOption[];
}

export type SelectItems = Array<SelectOption | SelectOptionSection>;

const isSection = (entry: SelectOption | SelectOptionSection): entry is SelectOptionSection =>
  "items" in entry && Array.isArray(entry.items);

/** Popover surface for listbox overlays (Select, ComboBox). */
export const listBoxPopoverClassName = cn(
  "z-popover min-w-(--trigger-width) overflow-hidden rounded-control border border-border-subtle bg-popover text-popover-foreground shadow-popover outline-none",
  "entering:animate-in entering:fade-in-0 entering:zoom-in-95 exiting:animate-out exiting:fade-out-0 exiting:zoom-out-95 duration-(--duration-base)",
);

export const listBoxClassName = "max-h-72 overflow-auto p-1 outline-none";

function OptionLead({ icon, dot }: Pick<SelectOption, "icon" | "dot">) {
  if (dot) {
    return (
      <span
        aria-hidden
        data-slot="select-dot"
        className="size-2 shrink-0 rounded-pill"
        style={{ backgroundColor: dot } as CSSProperties}
      />
    );
  }
  if (icon) return <span className="flex shrink-0 text-foreground-tertiary [&_svg]:size-4">{icon}</span>;
  return null;
}

export interface SelectItemProps extends Omit<ListBoxItemProps<object>, "className" | "children" | "style"> {
  className?: string;
  children?: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
  /** Leading icon. */
  icon?: ReactNode;
  /** Leading status dot colour (`"var(--warning)"`). */
  dot?: string;
}

/**
 * One option row in a Select or ComboBox list: 28px, check mark when
 * selected, optional leading dot/icon and a description line. Use it as a
 * child for hand-written lists; with `items` the Select renders these for you.
 */
export function SelectItem({ className, children, description, icon, dot, textValue, ...props }: SelectItemProps) {
  return (
    <ListBoxItem
      {...props}
      textValue={textValue ?? (typeof children === "string" ? children : undefined)}
      data-slot="select-item"
      className={cn(
        "relative flex min-h-control-compact cursor-pointer select-none items-center gap-2 rounded-sm py-1 pr-7 pl-2 text-body text-foreground outline-none",
        "focus:bg-background-hover pressed:bg-background-active disabled:cursor-not-allowed disabled:text-foreground-quaternary",
        className,
      )}
    >
      {({ isSelected }) => (
        <>
          <OptionLead icon={icon} dot={dot} />
          <span className="flex min-w-0 flex-1 flex-col">
            <Text slot="label" className="truncate">
              {children}
            </Text>
            {description ? (
              <Text slot="description" className="truncate text-xs text-foreground-tertiary">
                {description}
              </Text>
            ) : null}
          </span>
          {isSelected ? <Check aria-hidden className="absolute right-2 size-4 text-primary-text" /> : null}
        </>
      )}
    </ListBoxItem>
  );
}

export interface SelectSectionProps {
  id?: Key;
  /** Small heading above the group. */
  title: ReactNode;
  children: ReactNode;
  className?: string;
}

/** A titled group of SelectItems. */
export function SelectSection({ id, title, children, className }: SelectSectionProps) {
  return (
    <ListBoxSection id={id} className={cn("not-first:mt-1 not-first:border-t not-first:border-border-subtle not-first:pt-1", className)}>
      <Header className="px-2 pt-1.5 pb-1 text-2xs font-medium text-foreground-tertiary">{title}</Header>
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
      icon={option.icon}
      dot={option.dot}
      isDisabled={option.isDisabled}
    >
      {option.label}
    </SelectItem>
  );
}

/** Renders `items` (options and sections) as listbox children. */
export function renderSelectItems(entry: SelectOption | SelectOptionSection) {
  if (isSection(entry)) {
    return (
      <SelectSection key={entry.id} id={entry.id} title={entry.title}>
        <Collection items={entry.items}>{renderOption}</Collection>
      </SelectSection>
    );
  }
  return renderOption(entry);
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
}

/**
 * Pick one option from a list in a popover. Trigger is 32px (28 compact),
 * 6px radius, raised surface; options are 28px rows with a check mark,
 * optional status dot/icon and description, and can be grouped in sections.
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
  placeholder = "Select…",
  size = "md",
  label,
  description,
  errorMessage,
  ...props
}: SelectProps) {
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
          fieldControlVariants({ size }),
          "cursor-pointer justify-between text-left",
          "focus:border-ring focus:ring-3 focus:ring-ring/35 pressed:bg-background-hover",
          "group-data-[open]/select:border-ring group-data-[invalid]/select:border-destructive",
          triggerClassName,
        )}
      >
        <SelectValue<SelectOption> className="flex min-w-0 flex-1 items-center gap-2 truncate">
          {({ isPlaceholder, selectedItems, selectedText }) => {
            if (isPlaceholder) return <span className="truncate text-foreground-tertiary">{placeholder}</span>;
            const option = selectedItems[0];
            return (
              <>
                {option ? <OptionLead icon={option.icon} dot={option.dot} /> : null}
                <span className="truncate">{option?.label ?? selectedText}</span>
              </>
            );
          }}
        </SelectValue>
        <ChevronDown aria-hidden className="text-foreground-tertiary" />
      </AriaButton>
      <FieldHelp description={description} errorMessage={errorMessage} />
      {/* Non-modal so selects nested in Sheet/Dialog don't mount a full underlay
          that fights the parent modal (ComboBox already sets this via context). */}
      <Popover isNonModal offset={4} style={kitLayerStyle} className={listBoxPopoverClassName}>
        {items ? (
          <ListBox items={items} className={listBoxClassName}>
            {renderSelectItems}
          </ListBox>
        ) : (
          <ListBox className={listBoxClassName}>{children}</ListBox>
        )}
      </Popover>
    </AriaSelect>
  );
}

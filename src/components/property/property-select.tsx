"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, Minus } from "lucide-react";
import { useContext, useId, useRef, useState, type ReactNode } from "react";
import { Autocomplete, Collection, ListBox, useFilter } from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { railValueControl } from "../../lib/rail-value";
import { optionMatches } from "../../lib/option-filter";
import { OptionItemContent, OptionLeadingContent } from "../option/option-item-content";
import type { Option, OptionLeading, OptionSection } from "../option/option";
import { Icon } from "../icon/icon";
import { Avatar } from "../avatar/avatar";
import { StatusIcon } from "../status-icon/status-icon";
import { Button } from "../button/button";
import { Popover } from "../popover/popover";
import { SearchField } from "../search-field/search-field";
import { SelectItem, SelectSection } from "../select/select";
import { Tooltip } from "../tooltip/tooltip";
import { PropertyControlContext, PropertyGridContext, PropertyRailContext } from "../../lib/property-context";

/** A record property uses the same option model as every other picker. */
export type PropertyOption = Option;

interface PropertySelectBaseProps {
  /** Accessible name and tooltip. */
  label: string;
  /** Property icon: empty chip fallback and field label. A selected option uses only its own leading. */
  icon?: ReactNode;
  /** Each option's leading is its value visual, shared by the closed chip and list. */
  options: Array<PropertyOption | OptionSection>;
  /** Offer a neutral None choice. Clearing returns null (single) or [] (multiple). @default false */
  allowNone?: boolean;
  /** Text of the empty choice. @default "None" */
  noneLabel?: string;
  /** Empty text when allowNone is off. @default "Select…" */
  placeholder?: string;
  /** Block changes while keeping the explanation focusable. @default false */
  isDisabled?: boolean;
  /** Tooltip and accessible explanation while disabled. */
  disabledReason?: string;
  /** A bordered bar chip or ghost rail row; defaults to field inside PropertyField, chip otherwise. */
  layout?: "chip" | "field";
  /** Icon-only quick control for compact work rows; the value stays in its accessible name and tooltip. @default "value" */
  presentation?: "value" | "icon";
  /** xs is 24px; sm is the existing 28px chip. @default "sm" */
  size?: ControlSize | "xs";
  /** Visual treatment for the property select; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Show search when the option count exceeds this value. @default 7 */
  searchThreshold?: number;
  /** Always show search, including small people lists. Filters labels, email keywords and role metadata. */
  searchable?: boolean;
  className?: string;
}

/** Controlled single choice or multiple labels; multiple selection stays open until dismissed. */
export type PropertySelectProps = PropertySelectBaseProps & (
  | {
    /** single picks one value; multiple toggles values and keeps the popover open. @default "single" */
    selectionMode?: "single";
    /** Selected id or null in single mode; string[] in multiple mode. */
    value: string | null;
    /** Receives an id or null in single mode; selected ids as string[] in multiple mode. */
    onChange: (id: string | null) => void;
  }
  | {
    selectionMode: "multiple";
    /** Selected ids in display order; the chip shows the first value and +N overflow. */
    value: string[];
    onChange: (ids: string[]) => void;
  }
);

/**
 * Bordered, optically centred 28px property chip for a record's status, priority or assignee.
 * Opens a selectable list, searchable past seven options. Use field layout in
 * a property rail; use Select for a conventional labelled form field.
 * Disabled chips remain focusable so their reason can be read.
 * icon names the property; options[].leading names the selected value and wins
 * in a chip. Plain selected values have no leading. Empty chips use icon, or a
 * neutral minus when allowNone has no icon. Give a status, a person and a priority
 * their own leading (statusOption, an avatar, priorityOptions), never bare text. Field labels always retain the property icon.
 * Use selectionMode="multiple" for labels: value/onChange become string arrays,
 * the first selected value keeps its leading, and +N counts the remaining values.
 * Compact work rows use presentation="icon" size="xs": 14px glyphs or 20px
 * people avatars, with no text or chevron. The full value is named by aria-label
 * and tooltip; open options keep their usual labels and selection behavior.
 */
// A generic constraint lets the docs see both modes while retaining their correlated value/callback types.
export function PropertySelect<T extends PropertySelectProps>(props: T) {
  const t = useKitMessages();
  const {
    label,
    icon,
    options,
    value,
    allowNone = false,
    noneLabel = t("None"),
    placeholder = t("Select…"),
    isDisabled = false,
    disabledReason,
    layout: layoutProp,
    presentation = "value",
    size = "sm",
    variant,
    searchThreshold = 7,
    searchable = false,
    className,
  } = props;
  const [isOpen, setOpen] = useState(false);
  const inheritedControlId = useContext(PropertyControlContext);
  const inRail = useContext(PropertyRailContext);
  const inGrid = useContext(PropertyGridContext);
  const layout = layoutProp ?? (inheritedControlId ? "field" : "chip");
  /** A chip of the filter family: its corners follow the buttons, its text is the value in ink. */
  const chip = layout === "chip" && presentation !== "icon";
  const controlSize = inRail && layout === "field" ? "sm" : size;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const controlId = inheritedControlId ?? `${id}-control`;
  const reasonId = `${id}-reason`;
  const listId = `${id}-options`;
  const { contains } = useFilter({ sensitivity: "base" });
  const flatOptions = options.flatMap((option) => "options" in option ? option.options : [option]);
  const showSearch = searchable || flatOptions.length > searchThreshold;
  const selectedIds = Array.isArray(value) ? value : value === null ? [] : [value];
  // Ids may arrive as numbers (database ids) while options use strings; match by value, not type.
  const selected = selectedIds.flatMap((key) => flatOptions.filter((option) => String(option.id) === String(key)));
  const current = selected[0];
  const display = current?.label ?? (selectedIds.length === 0 && allowNone ? noneLabel : placeholder);
  const accessibleName = `${label}: ${selected.length > 0 ? selected.map((option) => option.label).join(", ") : display}`;
  const tooltip = presentation === "icon"
    ? `${accessibleName}${isDisabled && disabledReason ? ` — ${disabledReason}` : ""}`
    : isDisabled ? `${accessibleName} — ${disabledReason ?? label}` : accessibleName;
  const noneLeading: OptionLeading = { kind: "icon", icon: <Icon as={Minus} tone="tertiary" /> };
  const leading = current ? current.leading : icon && (chip || !allowNone || selectedIds.length > 0) ? { kind: "icon" as const, icon } : selectedIds.length === 0 && allowNone ? noneLeading : undefined;
  const iconLeading = current?.leading ?? (icon ? { kind: "icon" as const, icon } : leading ?? noneLeading);
  // Namespace keys so a consumer's "none" id cannot collide with the null option.
  const toEntry = (option: PropertyOption) => ({ ...option, key: `option:${option.id}`, value: option.id as string | null });
  const noneEntry: ReturnType<typeof toEntry> = { key: "none", id: "none", label: noneLabel, leading: noneLeading, value: null };
  const flatEntries = [
    ...(allowNone ? [noneEntry] : []),
    ...flatOptions.map(toEntry),
  ];
  const entries = [
    ...(allowNone ? [noneEntry] : []),
    ...options.map((option) => "options" in option ? { ...option, key: `section:${option.id}`, options: option.options.map(toEntry) } : toEntry(option)),
  ];
  const commit = (key: unknown) => {
    if (key === undefined || isDisabled || props.selectionMode === "multiple") return;
    const entry = flatEntries.find((option) => option.key === key);
    if (!entry || ("isDisabled" in entry && entry.isDisabled)) return;
    // Re-picking the current value dismisses the picker without repeating a write.
    const currentKey = selectedIds.length === 0 ? (allowNone ? "none" : undefined) : `option:${selectedIds[0]}`;
    if (key !== currentKey) props.onChange(entry.value as never);
    setOpen(false);
  };
  // Item press covers mouse, touch and keyboard (including Autocomplete's
  // virtual focus), even when activating the already-selected option.
  const renderOption = (option: (typeof flatEntries)[number]) => <SelectItem id={option.key} textValue={option.label} value={option} leading={option.leading} description={option.description} meta={option.meta} shortcut={option.shortcut} tone={option.tone} isDisabled={option.isDisabled} disabledReason={option.disabledReason} onPress={props.selectionMode !== "multiple" ? () => commit(option.key) : undefined}>{option.label}</SelectItem>;

  const list = (
    <ListBox
      disabledKeys={flatOptions.filter((option) => option.isDisabled).map((option) => `option:${option.id}`)}
      id={listId}
      aria-label={label}
      items={entries}
      selectionMode={props.selectionMode ?? "single"}
      // Toggle separates focus navigation from activation. Replace follows focus
      // and makes onAction require a double mouse click in a selectable list.
      selectionBehavior="toggle"
      disallowEmptySelection={props.selectionMode !== "multiple"}
      selectedKeys={selectedIds.length === 0 ? (allowNone ? ["none"] : []) : selectedIds.map((key) => `option:${key}`)}
      autoFocus={showSearch ? undefined : "first"}
      onSelectionChange={props.selectionMode === "multiple" ? (keys) => {
        if (isDisabled || keys === "all") return;
        // None is a clear action, not a value that can coexist with selected labels.
        const next = keys.has("none") && selectedIds.length > 0 ? [] : [...keys].flatMap((key) => {
          const entry = flatEntries.find((option) => option.key === key);
          return entry?.value == null ? [] : [entry.value];
        });
        props.onChange(next);
      } : undefined}
      renderEmptyState={() => <p className="m-0 px-2 py-3 text-xs text-foreground-tertiary">{t("No options found.")}</p>}
      className="max-h-(--size-step-72) min-w-(--size-step-45) overflow-auto p-1 outline-none"
    >
      {(option) => "options" in option ? <SelectSection id={option.key} title={option.label}><Collection items={option.options}>{renderOption}</Collection></SelectSection> : renderOption(option)}
    </ListBox>
  );

  return (
    <span data-slot="property-select" data-layout={layout} data-presentation={presentation} data-empty={selected.length === 0 || undefined} style={layout === "field" && inRail && !inheritedControlId && !inGrid ? { gridTemplateColumns: "var(--record-label-width, var(--size-step-28)) minmax(0, 1fr)" } : undefined} className={layout === "field" && presentation !== "icon" ? cn("min-w-0 items-center gap-2", inRail && !inheritedControlId ? cn("col-span-full grid", inGrid && "grid-cols-subgrid") : "flex") : "contents"}>
      {layout === "field" && presentation !== "icon" && !inheritedControlId ? <label htmlFor={controlId} title={label} data-slot="property-label" className={cn("flex h-control-height-sm min-w-0 shrink-0 items-center gap-1.5 text-xs leading-4 text-foreground-tertiary record-phone:h-control-height-md record-phone:gap-2.5 record-phone:text-body", inRail ? "max-w-(--size-step-28)" : "w-(--size-step-32)")}><OptionLeadingContent leading={icon ? { kind: "icon", icon } : undefined} /><span className="truncate">{label}</span></label> : null}
      <Tooltip content={tooltip}>
        <Button
          id={controlId}
          data-empty={selected.length === 0 || undefined}
          ref={triggerRef}
          variant="ghost"
          size={presentation === "icon" ? "icon-sm" : controlSize === "xs" || controlSize === "compact" ? "sm" : controlSize}
          aria-label={accessibleName}
          title={tooltip}
          aria-haspopup="listbox"
          aria-expanded={isOpen && !isDisabled}
          aria-controls={isOpen && !isDisabled ? listId : undefined}
          aria-disabled={isDisabled || undefined}
          aria-describedby={isDisabled && disabledReason ? reasonId : undefined}
          onPress={() => { if (!isDisabled) setOpen((open) => !open); }}
          className={cn(
            controlVariants({ size: controlSize === "xs" ? "sm" : controlSize, variant: variant ?? (chip ? "default" : "ghost"), shape: chip ? "button" : "control" }),
            "max-w-full min-w-0 font-normal tabular-nums leading-4 hover:bg-background-hover pressed:bg-background-active",
            selected.length === 0 ? "text-foreground-tertiary" : "text-foreground-secondary",
            "aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed",
            presentation === "icon" ? "shrink-0 justify-center gap-0 p-0" : "w-fit justify-start gap-1.5 px-2",
            presentation !== "icon" && layout === "field" && "shrink record-phone:h-control-height-md record-phone:text-body",
            presentation !== "icon" && layout === "field" && selected.length > 0 && "record-phone:text-foreground",
            inRail && layout === "field" && presentation !== "icon" && (variant ?? "ghost") === "ghost" && railValueControl,
            // In a narrow record the chips are higher, for the thumb, and leave out the arrow, so that three fit on a line.
            chip && ["px-2.5 font-medium record-phone:h-control-height-md", selected.length > 0 && "text-foreground"],
            isOpen && "bg-background-active",
            isDisabled && "opacity-50",
            className,
          )}
        >
          {presentation === "icon" ? <PropertyIconValue leading={iconLeading} /> : <span className="flex min-w-0 items-center gap-1.5">
            <OptionItemContent presentation="value" label={display} leading={leading} labelClassName={cn("leading-4", !current && "text-foreground-tertiary")} />
            {selected.length > 1 ? <span aria-hidden data-slot="property-overflow" className="text-2xs text-foreground-tertiary">+{selected.length - 1}</span> : null}
            <ChevronDown aria-hidden className={cn("shrink-0 text-foreground-quaternary", chip && "record-phone:hidden", inRail && layout === "field" ? "size-(--size-step-3-5)" : controlSize === "lg" ? "size-(--size-step-5)" : controlSize === "md" ? "size-(--size-step-4)" : "size-(--size-step-3)")} />
          </span>}
        </Button>
      </Tooltip>
      {isDisabled && disabledReason ? <span id={reasonId} className="sr-only">{disabledReason}</span> : null}
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen && !isDisabled}
        onOpenChange={setOpen}
        aria-label={t("Choose {label}", { label: label.toLowerCase() })}
        className="p-0"
      >
        <div onKeyDownCapture={(event) => {
          // Capture on a DOM wrapper: ListBox filters capture props and consumes Escape to clear multiple values.
          if (event.key === "Escape") {
            event.stopPropagation();
            setOpen(false);
          }
        }}>
          {showSearch ? (
            <Autocomplete<(typeof flatEntries)[number]> filter={(text, query, node) => optionMatches(node.value ?? { label: text }, query, contains)}>
              <SearchField aria-label={t("Search {label}", { label: label.toLowerCase() })} placeholder={t("Search…")} size="compact" autoFocus className="" />
              {list}
            </Autocomplete>
          ) : list}
        </div>
      </Popover>
    </span>
  );
}

/** Closed compact visuals; open lists keep OptionLeadingContent's normal metrics. */
function PropertyIconValue({ leading }: { leading: OptionLeading }) {
  if (leading.kind === "avatar") return <Avatar size="sm" name={leading.name} src={leading.src} shape={leading.shape} aria-hidden />;
  return <span aria-hidden data-slot="property-icon-value" data-kind={leading.kind} className="flex size-(--size-step-3-5) shrink-0 items-center justify-center [&_svg]:size-(--size-step-3-5) [&_[data-slot=option-leading]]:size-(--size-step-3-5) [&_[data-slot=priority-icon]]:size-(--size-step-3-5)">
    {leading.kind === "status"
      ? <StatusIcon category={leading.category} color={leading.color} progress={leading.progress} size={14} className="size-(--size-step-3-5)" />
      : <OptionLeadingContent leading={leading} />}
  </span>;
}

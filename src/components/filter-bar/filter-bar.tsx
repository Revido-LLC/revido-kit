"use client";

import { type KitMessageFormatter } from "../../lib/messages";
import { useKitMessages } from "../../providers/kit-messages";
import { ArrowLeft, ChevronRight, ListFilter, X } from "lucide-react";
import { useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { chipRemoveButton, interactiveMotion } from "../../lib/surface-styles";
import { OptionLeadingContent } from "../option/option-item-content";
import type { Option } from "../option/option";
import { viewControlClass } from "../../lib/view-control";
import { Button, type ButtonProps } from "../button/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../command/command";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Popover, PopoverTrigger } from "../popover/popover";

/* ------------------------------------------------------------------------- */
/* Model                                                                      */
/* ------------------------------------------------------------------------- */

export interface FilterOption extends Omit<Option, "id"> {
  value: string;
  /** How many records match — shown right-aligned. */
  count?: number;
  /** Extra search terms. */
  keywords?: string[];
}

export interface FilterField {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Section in the field list ("Properties", "People"…). Default "Filters". */
  group?: string;
  options: readonly FilterOption[];
  /** Pick several values (OR within the field). Default true. */
  multiple?: boolean;
  /** Offer "is not" in the chip's operator menu. Default true. */
  negatable?: boolean;
  /** Shown when no option matches the search. */
  emptyMessage?: string;
  /**
   * Remote search (people, companies…): the Kit stops filtering `options`
   * locally and reports the query; pass the results back as `options`.
   */
  onSearchChange?: (query: string) => void;
  /** The remote search query, when the app owns it (kept across reopening). */
  searchValue?: string;
  /** Results for a remote search are loading. */
  loading?: boolean;
  /** A remote search failed — shown above the results. */
  searchError?: string;
  /** Remote results come in pages. */
  pagination?: { hasNext: boolean; hasPrevious: boolean; onNext: () => void; onPrevious: () => void };
  /**
   * A free value instead of an option list (a number, a date): renders this
   * control in the picker and the chip. One value per field.
   */
  renderValueControl?: (props: { value: string; onValueChange: (value: string) => void; isDisabled: boolean }) => ReactNode;
  /** Label for a value that isn't one of `options` (free values, remote ids). */
  formatValue?: (value: string) => string;
  /** The view's baseline: these values don't count as an active filter (no chip, no count). */
  defaultValues?: readonly string[];
}

export type FilterOperator = "is" | "is-not";

export interface FilterClause {
  values: string[];
  /** Default "is". */
  operator?: FilterOperator;
}

/** Active filters by field id. A field with no values is inactive. */
export type FilterValue = Record<string, FilterClause | undefined>;

/** True when a clause filters anything. */
export function isFilterActive(clause: FilterClause | undefined): clause is FilterClause {
  return Boolean(clause && clause.values.length > 0);
}

/** True when a field's clause differs from nothing and from the field's `defaultValues`. */
export function isFieldActive(field: FilterField, clause: FilterClause | undefined): clause is FilterClause {
  if (!isFilterActive(clause)) return false;
  const defaults = field.defaultValues;
  if (!defaults || (clause.operator ?? "is") !== "is") return true;
  return defaults.length !== clause.values.length || !clause.values.every((v) => defaults.includes(v));
}

function summary(field: FilterField, values: string[]) {
  const labels = values.map((v) => field.options.find((o) => o.value === v)?.label ?? field.formatValue?.(v) ?? v);
  if (labels.length <= 2) return labels.join(", ");
  return `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`;
}

function operatorLabel(operator: FilterOperator, count: number, t: KitMessageFormatter) {
  if (operator === "is-not") return count > 1 ? t("is none of") : t("is not");
  return count > 1 ? t("is any of") : t("is");
}

function toggle(field: FilterField, clause: FilterClause | undefined, value: string): FilterClause {
  const current = clause?.values ?? [];
  const has = current.includes(value);
  const values =
    field.multiple === false ? (has ? [] : [value]) : has ? current.filter((v) => v !== value) : [...current, value];
  return { operator: clause?.operator ?? "is", values };
}

/* ------------------------------------------------------------------------- */
/* Option list (right pane of the picker, and the chip's value popover)       */
/* ------------------------------------------------------------------------- */

function OptionList({
  field,
  clause,
  onToggle,
  onSetValues,
  onClear,
  onBack,
  inputRef,
  autoFocus = true,
  fill = false,
  isDisabled = false,
}: {
  field: FilterField;
  clause: FilterClause | undefined;
  onToggle: (value: string) => void;
  /** Replace the field's values (free-value controls). */
  onSetValues: (values: string[]) => void;
  onClear?: () => void;
  /** ArrowLeft / Backspace in an empty search hands focus back (two-pane picker). */
  onBack?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  autoFocus?: boolean;
  /** Stretch to the parent's height (picker pane) instead of a 288px list. */
  fill?: boolean;
  isDisabled?: boolean;
}) {
  const t = useKitMessages();
  const [localQuery, setQuery] = useState("");
  const query = field.searchValue ?? localQuery;
  const selected = clause?.values ?? [];
  const multiple = field.multiple !== false;
  if (field.renderValueControl) {
    return (
      <fieldset disabled={isDisabled} data-slot="filter-value-control" className={cn("flex min-w-0 flex-col gap-2 border-0 p-3 shadow-none outline-none", fill && "h-full min-h-0")}>
        <span className="text-xs font-medium text-foreground-tertiary">{field.label}</span>
        {field.renderValueControl({
          value: selected[0] ?? "",
          onValueChange: (next) => { if (!isDisabled) onSetValues(next ? [next] : []); },
          isDisabled,
        })}
      </fieldset>
    );
  }
  return (
    <Command shouldFilter={!field.onSearchChange} className={cn("bg-transparent", fill && "h-full min-h-0")}>
      <CommandInput
        disabled={isDisabled}
        ref={inputRef}
        autoFocus={autoFocus}
        placeholder={t("Search {label}…", { label: field.label.toLowerCase() })}
        value={query}
        onValueChange={(next) => {
          if (isDisabled) return;
          setQuery(next);
          field.onSearchChange?.(next);
        }}
        onKeyDown={(event) => {
          if ((event.key === "Backspace" || event.key === "ArrowLeft") && query === "" && onBack) {
            event.preventDefault();
            onBack();
          }
        }}
      />
      {field.searchError ? (
        <p role="alert" className="border-b border-border-subtle px-3 py-2 text-xs text-destructive">
          {field.searchError}
        </p>
      ) : null}
      <CommandList className={cn(fill ? "max-h-none min-h-0 flex-1" : "max-h-(--size-step-72)")}>
        <CommandEmpty>{field.loading ? t("Loading options…") : (field.emptyMessage ?? t("No matching options."))}</CommandEmpty>
        <CommandGroup heading={multiple ? t("{label} · any of", { label: field.label }) : field.label}>
          {field.options.map((option) => {
            const isSelected = selected.includes(option.value);
            return (
              <CommandItem
                key={option.value}
                value={`${option.label} ${(option.keywords ?? []).join(" ")}`}
                onSelect={() => onToggle(option.value)}
                aria-checked={isSelected}
                leading={option.leading}
                description={option.description}
                shortcut={option.shortcut}
                disabled={isDisabled || option.isDisabled}
                disabledReason={option.disabledReason}
                tone={option.tone}
                selectionMode={multiple ? "multiple" : "single"}
                isSelected={isSelected}
                trailing={option.count !== undefined ? <span className="text-xs text-foreground-tertiary tabular-nums">{option.count}</span> : undefined}
              >
                {option.label}
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
      {field.pagination ? (
        <div className="flex h-(--size-step-9) shrink-0 items-center justify-end gap-1 border-t border-border-subtle px-2">
          <Button variant="ghost" size="xs" disabled={isDisabled || !field.pagination.hasPrevious || field.loading} onPress={field.pagination.onPrevious} aria-label={t("Previous results")}>
            {t("Previous")}
          </Button>
          <Button variant="ghost" size="xs" disabled={isDisabled || !field.pagination.hasNext || field.loading} onPress={field.pagination.onNext} aria-label={t("Next results")}>
            {t("Next")}
          </Button>
        </div>
      ) : null}
      {selected.length > 0 && onClear ? (
        <div className="flex h-(--size-step-9) shrink-0 items-center justify-between border-t border-border-subtle px-3 text-xs text-foreground-tertiary">
          <span className="tabular-nums">{t("{count} selected", { count: selected.length })}</span>
          <Button variant="ghost" size="xs" disabled={isDisabled} onPress={onClear}>
            {t("Clear")}
          </Button>
        </div>
      ) : null}
    </Command>
  );
}

/* ------------------------------------------------------------------------- */
/* Picker: fields (left) · values of the highlighted field (right)            */
/* ------------------------------------------------------------------------- */

const fieldKey = (id: string) => `field:${id}`;

function FieldPicker({
  fields,
  value,
  onChange,
  isDisabled = false,
}: {
  fields: readonly FilterField[];
  value: FilterValue;
  onChange: (next: FilterValue) => void;
  isDisabled?: boolean;
}) {
  const t = useKitMessages();
  // The right pane previews the field highlighted on the left (hover, arrows).
  const [activeId, setActiveId] = useState<string | undefined>(
    () => fields.find((f) => isFieldActive(f, value[f.id]))?.id ?? fields[0]?.id,
  );
  const [highlighted, setHighlighted] = useState(activeId ? fieldKey(activeId) : "");
  const [query, setQuery] = useState("");
  // Phones show one pane at a time: fields → (pick one) → its values → back.
  const [drilled, setDrilled] = useState(false);
  const fieldsInput = useRef<HTMLInputElement>(null);
  const valuesInput = useRef<HTMLInputElement>(null);
  const active = fields.find((f) => f.id === activeId);
  const groups = useMemo(() => {
    const map = new Map<string, FilterField[]>();
    for (const f of fields) map.set(f.group ?? t("Filters"), [...(map.get(f.group ?? t("Filters")) ?? []), f]);
    return [...map.entries()];
  }, [fields, t]);

  const activeCount = fields.filter((f) => isFieldActive(f, value[f.id])).length;
  const set = (field: FilterField, optionValue: string) =>
    onChange({ ...value, [field.id]: toggle(field, value[field.id], optionValue) });
  const setValues = (field: FilterField, values: string[]) => {
    const next = { ...value };
    if (values.length) next[field.id] = { operator: value[field.id]?.operator ?? "is", values };
    else delete next[field.id];
    onChange(next);
  };
  const clear = (field: FilterField) => {
    const next = { ...value };
    delete next[field.id];
    onChange(next);
  };

  return (
    <div className="flex h-(--size-step-96) min-w-0 flex-col">
      <div className="flex min-h-0 flex-1">
      <Command
        value={highlighted}
        onValueChange={(v) => {
          setHighlighted(v);
          if (v.startsWith("field:")) setActiveId(v.slice("field:".length));
        }}
        className={cn("w-(--size-step-56) shrink-0 border-e border-border-subtle bg-transparent max-sm:w-full max-sm:border-e-0", drilled && "max-sm:hidden")}
      >
        <CommandInput
          disabled={isDisabled}
          ref={fieldsInput}
          autoFocus
          placeholder={t("Filter…")}
          value={query}
          onValueChange={setQuery}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" && highlighted.startsWith("field:")) {
              event.preventDefault();
              valuesInput.current?.focus();
            }
          }}
        />
        <CommandList className="max-h-none flex-1">
          <CommandEmpty>{t("No matching filters.")}</CommandEmpty>
          {groups.map(([group, groupFields]) => (
            <CommandGroup key={group} heading={group}>
              {groupFields.map((field) => {
                const clause = value[field.id];
                return (
                  <CommandItem
                    disabled={isDisabled}
                    key={field.id}
                    value={fieldKey(field.id)}
                    keywords={[field.label]}
                    leading={field.icon ? { kind: "icon", icon: field.icon } : undefined}
                    onSelect={() => {
                      setActiveId(field.id);
                      setDrilled(true);
                      valuesInput.current?.focus();
                    }}
                    className={cn(field.id === activeId && "bg-background-hover")}
                  >
                    <span className="flex w-full min-w-0 items-center gap-2">
                      <span className="min-w-0 flex-1 truncate" title={field.label}>{field.label}</span>
                      {isFieldActive(field, clause) ? (
                        <span className="rounded-pill bg-primary-subtle px-1.5 text-2xs leading-4 text-primary-text tabular-nums">
                          {clause.values.length}
                        </span>
                      ) : null}
                      <ChevronRight
                        aria-hidden
                        className="size-(--size-step-3-5) shrink-0 text-foreground-tertiary rtl:rotate-180"
                      />
                    </span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
          {/* Typing also matches values across every field, like Linear. */}
          {query
            ? fields.map((field) =>
                field.onSearchChange || field.renderValueControl ? null : (
                  <CommandGroup key={`values-${field.id}`} heading={t("{label} values", { label: field.label })}>
                    {field.options.map((option) => {
                      const isSelected = value[field.id]?.values.includes(option.value) ?? false;
                      return (
                        <CommandItem
                          key={option.value}
                          value={`value:${field.id}:${option.value}`}
                          keywords={[field.label, option.label, ...(option.keywords ?? [])]}
                          leading={option.leading ?? (field.icon ? { kind: "icon", icon: field.icon } : undefined)}
                          onSelect={() => set(field, option.value)}
                          aria-checked={isSelected}
                          selectionMode={field.multiple === false ? "single" : "multiple"}
                          isSelected={isSelected}
                          description={option.description}
                          shortcut={option.shortcut}
                          disabled={isDisabled || option.isDisabled}
                          disabledReason={option.disabledReason}
                        >
                          {option.label}
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                ),
              )
            : null}
        </CommandList>
      </Command>
      <div data-slot="filter-values" className={cn("flex min-w-0 flex-1 flex-col", !drilled && "max-sm:hidden")}>
        <Button
          disabled={isDisabled}
          variant="ghost"
          size="xs"
          onPress={() => {
            setDrilled(false);
            fieldsInput.current?.focus();
          }}
          className="self-start text-foreground-tertiary sm:hidden"
        >
          <ArrowLeft aria-hidden className="rtl:rotate-180" /> {t("All filters")}</Button>
        {active ? (
          <OptionList
            isDisabled={isDisabled}
            key={active.id}
            field={active}
            clause={value[active.id]}
            autoFocus={false}
            fill
            inputRef={valuesInput}
            onToggle={(v) => set(active, v)}
            onSetValues={(values) => setValues(active, values)}
            onBack={() => {
              setDrilled(false);
              fieldsInput.current?.focus();
            }}
          />
        ) : null}
      </div>
      </div>
      {/* One footer under both panes: clear everything (filters only — sort
          and display keep their own reset) · this field's selection. */}
      <div
        data-slot="filter-picker-footer"
        className="flex h-(--size-step-10) shrink-0 items-center gap-2 border-t border-border-subtle px-2 text-xs text-foreground-tertiary"
      >
        <Button variant="ghost" size="xs" className="shrink-0" disabled={isDisabled || activeCount === 0} onPress={() => onChange({})}>
          {t("Clear all filters")}{activeCount > 0 ? ` (${activeCount})` : ""}
        </Button>
        {active && isFieldActive(active, value[active.id]) ? (
          <>
            <span className="flex min-w-0 flex-1 justify-end max-sm:hidden">
              <span className="min-w-0 truncate tabular-nums">
                {t("{count} selected in {label}", { count: value[active.id]!.values.length, label: active.label })}
              </span>
            </span>
            <Button variant="ghost" size="xs" className="shrink-0" disabled={isDisabled} onPress={() => clear(active)}>
              {t("Clear")}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Chips                                                                      */
/* ------------------------------------------------------------------------- */

const segment = cn(
  "inline-flex h-full shrink-0 items-center gap-1.5 px-2 outline-none",
  interactiveMotion,
  "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
);

function FilterChip({
  field,
  clause,
  onChange,
  onRemove,
  isDisabled = false,
}: {
  field: FilterField;
  clause: FilterClause;
  onChange: (next: FilterClause) => void;
  onRemove: () => void;
  isDisabled?: boolean;
}) {
  const t = useKitMessages();
  const operator = clause.operator ?? "is";
  const opText = operatorLabel(operator, clause.values.length, t);
  const firstLeading = field.options.find((o) => o.value === clause.values[0])?.leading;
  return (
    <div
      role="group"
      aria-label={t("{label} {operator} {values}", { label: field.label, operator: opText, values: summary(field, clause.values) })}
      data-slot="filter-chip"
      className="inline-flex h-control-compact max-w-(--size-step-80) items-stretch divide-x divide-border-subtle overflow-hidden rounded-control border border-border bg-background-raised text-xs text-foreground"
    >
      <span className={cn(segment, "text-foreground-secondary [&_svg]:size-(--size-step-3-5)")}>
        {field.icon}
        {field.label}
      </span>
      {field.negatable === false ? (
        <span className={cn(segment, "text-foreground-tertiary")}>{opText}</span>
      ) : (
        <MenuTrigger>
          <Button variant="ghost" size="xs" disabled={isDisabled} className={cn(segment, "rounded-none text-foreground-tertiary")}>
            {opText}
          </Button>
          <Menu
            aria-label={t("{label} operator", { label: field.label })}
            selectionMode="single"
            selectedKeys={[operator]}
            onSelectionChange={(keys) => {
              const next = [...(keys as Set<FilterOperator>)][0];
              if (next) onChange({ ...clause, operator: next });
            }}
          >
            <MenuItem id="is" isDisabled={isDisabled}>{clause.values.length > 1 ? t("is any of") : t("is")}</MenuItem>
            <MenuItem id="is-not" isDisabled={isDisabled}>{clause.values.length > 1 ? t("is none of") : t("is not")}</MenuItem>
          </Menu>
        </MenuTrigger>
      )}
      <PopoverTrigger>
        <Button variant="ghost" size="xs" disabled={isDisabled} className={cn(segment, "min-w-0 shrink rounded-none font-normal")}>
          <OptionLeadingContent leading={firstLeading} />
          <span className="truncate" title={summary(field, clause.values)}>{summary(field, clause.values)}</span>
        </Button>
        <Popover aria-label={t("{label} values", { label: field.label })} size="sm" className="p-0">
          <OptionList
            isDisabled={isDisabled}
            field={field}
            clause={clause}
            onToggle={(v) => onChange(toggle(field, clause, v))}
            onSetValues={(values) => onChange({ ...clause, values })}
            onClear={() => onChange({ ...clause, values: [] })}
          />
        </Popover>
      </PopoverTrigger>
      <button
        type="button"
        disabled={isDisabled}
        aria-label={t("Remove {label} filter", { label: field.label })}
        onClick={onRemove}
        className={cn(chipRemoveButton, "self-center")}
      >
        <X aria-hidden />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* FilterButton · FilterChips · FilterBar                                     */
/* ------------------------------------------------------------------------- */

export interface FilterControlProps {
  /** Fields rendered by the filter bar; provide them when configuring its content. */
  fields: readonly FilterField[];
  /** Active filters (controlled). Keep it in the URL so views are shareable. */
  value: FilterValue;
  /** Receive changes from the filter bar; use it to update controlled application state. */
  onChange: (next: FilterValue) => void;
  /** Disable every trigger, chip and open picker while a query/mutation is pending. */
  isDisabled?: boolean;
  className?: string;
}

/**
 * The **Filter** trigger: opens the field → values picker. Tinted with an
 * active count while any filter applies. Pair with `FilterChips` (e.g. on the
 * row below a toolbar), or use `FilterBar` for both inline.
 */
export function FilterButton({
  fields,
  value,
  onChange,
  isDisabled = false,
  label: labelMessageOverride,
  size = "sm",
  className,
}: FilterControlProps & {
  /** Accessible name for the filter button; provide it when the control needs a clear label. */
  label?: string;
  /** Button height, same values as `Button` `size`. Default `sm`; use `md` beside md fields (Select, SearchField) in a toolbar. The icon and the count follow it. */
  size?: ButtonProps["size"] }) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Filter") : labelMessageOverride;
  const count = fields.filter((f) => isFieldActive(f, value[f.id])).length;
  const change = (next: FilterValue) => { if (!isDisabled) onChange(next); };
  return (
    <PopoverTrigger>
      <Button
        disabled={isDisabled}
        variant="outline"
        size={size}
        data-active={count > 0 || undefined}
        aria-label={count ? t("{label}, {count} active", { label, count }) : label}
        className={cn(viewControlClass(count > 0), className)}
      >
        <ListFilter /> <span className="max-sm:sr-only">{label}</span>
        {count > 0 ? (
          <span aria-hidden className={cn("rounded-pill bg-primary text-primary-foreground tabular-nums", size === "md" || size === "lg" ? "px-2 text-xs leading-5" : "px-1.5 text-2xs leading-4")}>
            {count}
          </span>
        ) : null}
      </Button>
      <Popover aria-label={t("Add filter")} size="xl" className="p-0">
        <FieldPicker fields={fields} value={value} onChange={change} isDisabled={isDisabled} />
      </Popover>
    </PopoverTrigger>
  );
}

/**
 * The active filters as editable chips — field · operator · values · remove —
 * plus **Clear filters**. Renders nothing when no filter applies.
 */
export function FilterChips({ fields, value, onChange: onChangeProp, isDisabled = false, className }: FilterControlProps) {
  const t = useKitMessages();
  const onChange = (next: FilterValue) => { if (!isDisabled) onChangeProp(next); };
  const active = fields.filter((f) => isFieldActive(f, value[f.id]));
  if (active.length === 0) return null;
  const remove = (id: string) => {
    const next = { ...value };
    delete next[id];
    onChange(next);
  };
  return (
    <div
      role="group"
      aria-label={t("Active filters")}
      data-slot="filter-chips"
      className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}
    >
      {active.map((field) => (
        <FilterChip
          isDisabled={isDisabled}
          key={field.id}
          field={field}
          clause={value[field.id]!}
          onChange={(clause) => (clause.values.length ? onChange({ ...value, [field.id]: clause }) : remove(field.id))}
          onRemove={() => remove(field.id)}
        />
      ))}
      <Button variant="ghost" size="xs" disabled={isDisabled} onPress={() => onChange({})} className="text-foreground-tertiary">
        {t("Clear filters")}
      </Button>
    </div>
  );
}

export interface FilterBarProps extends FilterControlProps {
  /** Trigger label. Default "Filter". */
  label?: string;
}

/**
 * Linear-style filtering for lists and boards: **Filter** opens a searchable
 * list of fields → pick values (with counts; several = "is any of"); typing
 * also matches values across fields. Each active field becomes a chip —
 * field · operator (is / is not) · values · remove — and **Clear filters**
 * resets them.
 *
 * Controlled and app-agnostic: you own `value` (store it in the URL) and
 * apply it to your data. `FilterBar` lays the trigger and chips out inline;
 * in a view toolbar use `FilterButton` there and `FilterChips` on the row
 * below. Not for a single on/off toggle (Switch / segmented Tabs) or free-text
 * search (SearchField).
 */
export function FilterBar({ fields, value, onChange, label: labelMessageOverride, isDisabled = false, className }: FilterBarProps) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Filter") : labelMessageOverride;
  return (
    <div data-slot="filter-bar" className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}>
      <FilterButton fields={fields} value={value} onChange={onChange} label={label} isDisabled={isDisabled} />
      <FilterChips fields={fields} value={value} onChange={onChange} className="contents" isDisabled={isDisabled} />
    </div>
  );
}

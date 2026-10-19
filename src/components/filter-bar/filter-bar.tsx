"use client";

import { Check, ChevronRight, ListFilter, X } from "lucide-react";
import { useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { viewControlClass } from "../../lib/view-control";
import { Button } from "../button/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../command/command";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Popover, PopoverTrigger } from "../popover/popover";

/* ------------------------------------------------------------------------- */
/* Model                                                                      */
/* ------------------------------------------------------------------------- */

export interface FilterOption {
  value: string;
  label: string;
  /** 16px icon or status glyph shown before the label (and in the chip). */
  icon?: ReactNode;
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
  /** Results for a remote search are loading. */
  loading?: boolean;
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

function summary(field: FilterField, values: string[]) {
  const labels = values.map((v) => field.options.find((o) => o.value === v)?.label ?? v);
  if (labels.length <= 2) return labels.join(", ");
  return `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`;
}

function operatorLabel(operator: FilterOperator, count: number) {
  if (operator === "is-not") return count > 1 ? "is none of" : "is not";
  return count > 1 ? "is any of" : "is";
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
  onClear,
  onBack,
  inputRef,
  autoFocus = true,
  fill = false,
}: {
  field: FilterField;
  clause: FilterClause | undefined;
  onToggle: (value: string) => void;
  onClear?: () => void;
  /** ArrowLeft / Backspace in an empty search hands focus back (two-pane picker). */
  onBack?: () => void;
  inputRef?: Ref<HTMLInputElement>;
  autoFocus?: boolean;
  /** Stretch to the parent's height (picker pane) instead of a 288px list. */
  fill?: boolean;
}) {
  const [query, setQuery] = useState("");
  const selected = clause?.values ?? [];
  const multiple = field.multiple !== false;
  return (
    <Command shouldFilter={!field.onSearchChange} className={cn("bg-transparent", fill && "h-full min-h-0")}>
      <CommandInput
        ref={inputRef}
        autoFocus={autoFocus}
        placeholder={`Search ${field.label.toLowerCase()}…`}
        value={query}
        onValueChange={(next) => {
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
      <CommandList className={cn(fill ? "max-h-none min-h-0 flex-1" : "max-h-72")}>
        <CommandEmpty>{field.loading ? "Loading…" : (field.emptyMessage ?? "No matching options.")}</CommandEmpty>
        <CommandGroup heading={multiple ? `${field.label} · any of` : field.label}>
          {field.options.map((option) => {
            const isSelected = selected.includes(option.value);
            return (
              <CommandItem
                key={option.value}
                value={`${option.label} ${(option.keywords ?? []).join(" ")}`}
                onSelect={() => onToggle(option.value)}
                aria-checked={isSelected}
                icon={
                  <span
                    className={cn(
                      "flex size-4 items-center justify-center border",
                      multiple ? "rounded-sm" : "rounded-pill",
                      isSelected ? "border-primary bg-primary text-primary-foreground" : "border-input",
                    )}
                  >
                    {isSelected ? <Check className="size-3" strokeWidth={3} /> : null}
                  </span>
                }
              >
                <span className="flex w-full min-w-0 items-center gap-2">
                  {option.icon ? <span className="flex shrink-0 [&_svg]:size-4">{option.icon}</span> : null}
                  <span className="truncate">{option.label}</span>
                  {option.count !== undefined ? (
                    <span className="ml-auto pl-3 text-xs text-foreground-tertiary tabular-nums">{option.count}</span>
                  ) : null}
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
      {selected.length > 0 && onClear ? (
        <div className="flex h-9 shrink-0 items-center justify-between border-t border-border-subtle px-3 text-xs text-foreground-tertiary">
          <span className="tabular-nums">{selected.length} selected</span>
          <Button variant="ghost" size="xs" onPress={onClear}>
            Clear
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
}: {
  fields: readonly FilterField[];
  value: FilterValue;
  onChange: (next: FilterValue) => void;
}) {
  // The right pane previews the field highlighted on the left (hover, arrows).
  const [activeId, setActiveId] = useState<string | undefined>(
    () => fields.find((f) => isFilterActive(value[f.id]))?.id ?? fields[0]?.id,
  );
  const [highlighted, setHighlighted] = useState(activeId ? fieldKey(activeId) : "");
  const [query, setQuery] = useState("");
  const fieldsInput = useRef<HTMLInputElement>(null);
  const valuesInput = useRef<HTMLInputElement>(null);
  const active = fields.find((f) => f.id === activeId);
  const groups = useMemo(() => {
    const map = new Map<string, FilterField[]>();
    for (const f of fields) map.set(f.group ?? "Filters", [...(map.get(f.group ?? "Filters") ?? []), f]);
    return [...map.entries()];
  }, [fields]);

  const activeCount = fields.filter((f) => isFilterActive(value[f.id])).length;
  const set = (field: FilterField, optionValue: string) =>
    onChange({ ...value, [field.id]: toggle(field, value[field.id], optionValue) });
  const clear = (field: FilterField) => {
    const next = { ...value };
    delete next[field.id];
    onChange(next);
  };

  return (
    <div className="flex h-96 min-w-0 flex-col">
      <div className="flex min-h-0 flex-1">
      <Command
        value={highlighted}
        onValueChange={(v) => {
          setHighlighted(v);
          if (v.startsWith("field:")) setActiveId(v.slice("field:".length));
        }}
        className="w-56 shrink-0 border-r border-border-subtle bg-transparent"
      >
        <CommandInput
          ref={fieldsInput}
          autoFocus
          placeholder="Filter…"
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
          <CommandEmpty>No matching filters.</CommandEmpty>
          {groups.map(([group, groupFields]) => (
            <CommandGroup key={group} heading={group}>
              {groupFields.map((field) => {
                const clause = value[field.id];
                return (
                  <CommandItem
                    key={field.id}
                    value={fieldKey(field.id)}
                    keywords={[field.label]}
                    icon={field.icon}
                    onSelect={() => {
                      setActiveId(field.id);
                      valuesInput.current?.focus();
                    }}
                    className={cn(field.id === activeId && "bg-background-hover")}
                  >
                    <span className="flex w-full min-w-0 items-center gap-2">
                      <span className="truncate">{field.label}</span>
                      {isFilterActive(clause) ? (
                        <span className="ml-auto rounded-pill bg-primary-subtle px-1.5 text-2xs leading-4 text-primary-text tabular-nums">
                          {clause.values.length}
                        </span>
                      ) : null}
                      <ChevronRight
                        aria-hidden
                        className={cn("size-3.5 shrink-0 text-foreground-tertiary", !isFilterActive(clause) && "ml-auto")}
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
                field.onSearchChange ? null : (
                  <CommandGroup key={`values-${field.id}`} heading={`${field.label} values`}>
                    {field.options.map((option) => {
                      const isSelected = value[field.id]?.values.includes(option.value) ?? false;
                      return (
                        <CommandItem
                          key={option.value}
                          value={`value:${field.id}:${option.value}`}
                          keywords={[field.label, option.label, ...(option.keywords ?? [])]}
                          icon={option.icon ?? field.icon}
                          onSelect={() => set(field, option.value)}
                          aria-checked={isSelected}
                        >
                          <span className="flex w-full min-w-0 items-center gap-2">
                            <span className="truncate">{option.label}</span>
                            {isSelected ? <Check aria-hidden className="ml-auto size-3.5 shrink-0 text-primary" /> : null}
                          </span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                ),
              )
            : null}
        </CommandList>
      </Command>
      <div data-slot="filter-values" className="flex min-w-0 flex-1 flex-col">
        {active ? (
          <OptionList
            key={active.id}
            field={active}
            clause={value[active.id]}
            autoFocus={false}
            fill
            inputRef={valuesInput}
            onToggle={(v) => set(active, v)}
            onBack={() => fieldsInput.current?.focus()}
          />
        ) : null}
      </div>
      </div>
      {/* One footer under both panes: clear everything (filters only — sort
          and display keep their own reset) · this field's selection. */}
      <div
        data-slot="filter-picker-footer"
        className="flex h-10 shrink-0 items-center gap-2 border-t border-border-subtle px-2 text-xs text-foreground-tertiary"
      >
        <Button variant="ghost" size="xs" disabled={activeCount === 0} onPress={() => onChange({})}>
          Clear all filters{activeCount > 0 ? ` (${activeCount})` : ""}
        </Button>
        {active && isFilterActive(value[active.id]) ? (
          <>
            <span className="ml-auto tabular-nums">
              {value[active.id]!.values.length} selected in {active.label}
            </span>
            <Button variant="ghost" size="xs" onPress={() => clear(active)}>
              Clear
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

const segment =
  "inline-flex h-full shrink-0 items-center gap-1.5 px-2 outline-none transition-colors duration-(--duration-fast) focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/35";

function FilterChip({
  field,
  clause,
  onChange,
  onRemove,
}: {
  field: FilterField;
  clause: FilterClause;
  onChange: (next: FilterClause) => void;
  onRemove: () => void;
}) {
  const operator = clause.operator ?? "is";
  const opText = operatorLabel(operator, clause.values.length);
  const firstIcon = field.options.find((o) => o.value === clause.values[0])?.icon;
  return (
    <div
      role="group"
      aria-label={`${field.label} ${opText} ${summary(field, clause.values)}`}
      data-slot="filter-chip"
      className="inline-flex h-control-compact max-w-80 items-stretch divide-x divide-border-subtle overflow-hidden rounded-control border border-border bg-background-raised text-xs text-foreground"
    >
      <span className={cn(segment, "text-foreground-secondary [&_svg]:size-3.5")}>
        {field.icon}
        {field.label}
      </span>
      {field.negatable === false ? (
        <span className={cn(segment, "text-foreground-tertiary")}>{opText}</span>
      ) : (
        <MenuTrigger>
          <Button variant="ghost" size="xs" className={cn(segment, "rounded-none text-foreground-tertiary")}>
            {opText}
          </Button>
          <Menu
            aria-label={`${field.label} operator`}
            selectionMode="single"
            selectedKeys={[operator]}
            onSelectionChange={(keys) => {
              const next = [...(keys as Set<FilterOperator>)][0];
              if (next) onChange({ ...clause, operator: next });
            }}
          >
            <MenuItem id="is">{clause.values.length > 1 ? "is any of" : "is"}</MenuItem>
            <MenuItem id="is-not">{clause.values.length > 1 ? "is none of" : "is not"}</MenuItem>
          </Menu>
        </MenuTrigger>
      )}
      <PopoverTrigger>
        <Button variant="ghost" size="xs" className={cn(segment, "min-w-0 shrink rounded-none font-normal")}>
          {firstIcon ? <span className="flex shrink-0 [&_svg]:size-3.5">{firstIcon}</span> : null}
          <span className="truncate">{summary(field, clause.values)}</span>
        </Button>
        <Popover aria-label={`${field.label} values`} className="w-72 p-0">
          <OptionList
            field={field}
            clause={clause}
            onToggle={(v) => onChange(toggle(field, clause, v))}
            onClear={() => onChange({ ...clause, values: [] })}
          />
        </Popover>
      </PopoverTrigger>
      <Button
        variant="ghost"
        size="xs"
        aria-label={`Remove ${field.label} filter`}
        onPress={onRemove}
        className={cn(segment, "rounded-none px-1.5 text-foreground-tertiary hover:text-foreground")}
      >
        <X className="size-3" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* FilterButton · FilterChips · FilterBar                                     */
/* ------------------------------------------------------------------------- */

export interface FilterControlProps {
  fields: readonly FilterField[];
  /** Active filters (controlled). Keep it in the URL so views are shareable. */
  value: FilterValue;
  onChange: (next: FilterValue) => void;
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
  label = "Filter",
  className,
}: FilterControlProps & { label?: string }) {
  const count = fields.filter((f) => isFilterActive(value[f.id])).length;
  return (
    <PopoverTrigger>
      <Button
        variant="ghost"
        size="sm"
        data-active={count > 0 || undefined}
        aria-label={count ? `${label}, ${count} active` : label}
        className={cn(viewControlClass(count > 0), className)}
      >
        <ListFilter /> {label}
        {count > 0 ? (
          <span aria-hidden className="rounded-pill bg-primary px-1.5 text-2xs leading-4 text-primary-foreground tabular-nums">
            {count}
          </span>
        ) : null}
      </Button>
      <Popover aria-label="Add filter" className="w-136 max-w-none p-0">
        <FieldPicker fields={fields} value={value} onChange={onChange} />
      </Popover>
    </PopoverTrigger>
  );
}

/**
 * The active filters as editable chips — field · operator · values · remove —
 * plus **Clear filters**. Renders nothing when no filter applies.
 */
export function FilterChips({ fields, value, onChange, className }: FilterControlProps) {
  const active = fields.filter((f) => isFilterActive(value[f.id]));
  if (active.length === 0) return null;
  const remove = (id: string) => {
    const next = { ...value };
    delete next[id];
    onChange(next);
  };
  return (
    <div
      role="group"
      aria-label="Active filters"
      data-slot="filter-chips"
      className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}
    >
      {active.map((field) => (
        <FilterChip
          key={field.id}
          field={field}
          clause={value[field.id]!}
          onChange={(clause) => (clause.values.length ? onChange({ ...value, [field.id]: clause }) : remove(field.id))}
          onRemove={() => remove(field.id)}
        />
      ))}
      <Button variant="ghost" size="xs" onPress={() => onChange({})} className="text-foreground-tertiary">
        Clear filters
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
export function FilterBar({ fields, value, onChange, label = "Filter", className }: FilterBarProps) {
  return (
    <div data-slot="filter-bar" className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}>
      <FilterButton fields={fields} value={value} onChange={onChange} label={label} />
      <FilterChips fields={fields} value={value} onChange={onChange} className="contents" />
    </div>
  );
}

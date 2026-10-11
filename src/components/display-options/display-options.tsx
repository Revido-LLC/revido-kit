"use client";

import { ArrowDownUp, Check, ChevronRight, Eye, Layers, RotateCcw, SlidersHorizontal, ToggleRight } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { sameView, viewControlClass } from "../../lib/view-control";
import { Button } from "../button/button";
import { Command, CommandGroup, CommandItem, CommandList } from "../command/command";
import { Popover, PopoverTrigger } from "../popover/popover";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Switch } from "../switch/switch";

export interface DisplayChoice {
  id: string;
  label: string;
  /** Shown in the layout segment (Board / List icons). */
  icon?: ReactNode;
}

export type DisplayDirection = "asc" | "desc";

export interface DisplayValue {
  /** Current layout id (from `layouts`). */
  layout?: string;
  /** Group rows by this field; omit for no grouping. */
  groupBy?: string;
  /** Show groups that have no rows. */
  showEmptyGroups?: boolean;
  /** Sort field (from `orderings`) and direction. */
  ordering?: { field: string; direction: DisplayDirection };
  /** Property ids shown on each row / card, in display order. */
  properties: string[];
  /** Ids of the view options (`toggles`) that are on, e.g. "archived". */
  options?: string[];
}

export interface DisplayOptionsProps {
  /** Layouts of the same data (Board / List): a segment across the top of the panel. */
  layouts?: readonly DisplayChoice[];
  /** Fields a list can be grouped by ("No grouping" is always offered). */
  groupOptions?: readonly DisplayChoice[];
  /** Fields a list can be ordered by; the direction is chosen under the list. */
  orderings?: readonly DisplayChoice[];
  /** Row / card properties the user can show or hide. */
  properties?: readonly DisplayChoice[];
  /** On/off view options, e.g. "Show archived". */
  toggles?: readonly DisplayChoice[];
  value: DisplayValue;
  onChange: (next: DisplayValue) => void;
  /** The view's defaults: the button shows a dot when customised, and "Reset" returns here. */
  defaultValue: DisplayValue;
  label?: string;
  className?: string;
}

type Section = "grouping" | "ordering" | "properties" | "options";
const NO_GROUPING = "__none";

const indicator = (checked: boolean, round: boolean) => (
  <span
    className={cn(
      "flex size-4 items-center justify-center border",
      round ? "rounded-pill" : "rounded-sm",
      checked ? "border-primary bg-primary text-primary-foreground" : "border-input",
    )}
  >
    {checked ? <Check className="size-3" strokeWidth={3} /> : null}
  </span>
);

/**
 * Everything about how a list looks, in one place (Linear's Display): the
 * **layout** (Board / List) across the top, then sections on the left —
 * Grouping, Ordering, Properties, Options — each with its current setting,
 * and the highlighted section's choices on the right. Pass only what the view
 * supports; missing sections don't show. The **Display** button turns cobalt
 * with a dot once anything differs from the view's defaults; the footer
 * offers **Reset to default**.
 *
 * Controlled — persist `value` per view (URL / cookie / user settings). Put it
 * last in the `ViewToolbar` actions. Filtering is `FilterButton`.
 */
export function DisplayOptions({
  layouts,
  groupOptions,
  orderings,
  properties = [],
  toggles,
  value,
  onChange,
  defaultValue,
  label = "Display",
  className,
}: DisplayOptionsProps) {
  const isCustom = !sameView(normalize(value), normalize(defaultValue));
  const hasGrouping = Boolean(groupOptions && groupOptions.length > 0);
  const hasOrdering = Boolean(orderings && orderings.length > 0);
  const hasProperties = properties.length > 0;
  const hasToggles = Boolean(toggles && toggles.length > 0);
  const firstSection: Section | null = hasGrouping ? "grouping" : hasOrdering ? "ordering" : hasProperties ? "properties" : hasToggles ? "options" : null;
  const [section, setSection] = useState<Section | null>(firstSection);
  const sectionsRef = useRef<HTMLDivElement>(null);
  const choices = useRef<HTMLDivElement>(null);

  const groupLabel = groupOptions?.find((g) => g.id === value.groupBy)?.label ?? "No grouping";
  const orderField = orderings?.find((o) => o.id === value.ordering?.field) ?? orderings?.[0];
  const direction: DisplayDirection = value.ordering?.direction ?? "desc";
  const orderLabel = orderField ? `${orderField.label} ${direction === "asc" ? "↑" : "↓"}` : "";
  const optionsOn = toggles?.filter((t) => value.options?.includes(t.id)) ?? [];
  const toggleOption = (id: string) =>
    onChange({
      ...value,
      options: value.options?.includes(id) ? value.options.filter((o) => o !== id) : [...(value.options ?? []), id],
    });
  const shown = properties.filter((p) => value.properties.includes(p.id));
  const toggleProperty = (id: string) =>
    onChange({
      ...value,
      properties: value.properties.includes(id)
        ? value.properties.filter((p) => p !== id)
        : properties.map((p) => p.id).filter((p) => p === id || value.properties.includes(p)),
    });

  const sections: { id: Section; label: string; icon: ReactNode; summary: string }[] = [
    ...(hasGrouping ? [{ id: "grouping" as const, label: "Grouping", icon: <Layers />, summary: groupLabel }] : []),
    ...(hasOrdering ? [{ id: "ordering" as const, label: "Ordering", icon: <ArrowDownUp />, summary: orderLabel }] : []),
    ...(hasProperties ? [{ id: "properties" as const, label: "Properties", icon: <Eye />, summary: `${shown.length} of ${properties.length}` }] : []),
    ...(hasToggles ? [{ id: "options" as const, label: "Options", icon: <ToggleRight />, summary: `${optionsOn.length} on` }] : []),
  ];
  const summary = [
    layouts?.find((l) => l.id === value.layout)?.label,
    hasGrouping ? groupLabel : null,
    hasOrdering ? orderLabel : null,
    hasProperties ? `${shown.length} of ${properties.length} properties` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <PopoverTrigger>
      <Button
        variant="ghost"
        size="sm"
        data-active={isCustom || undefined}
        aria-label={isCustom ? `${label}, customised` : label}
        className={cn(viewControlClass(isCustom), className)}
      >
        <SlidersHorizontal /> <span className="max-sm:sr-only">{label}</span>
        {isCustom ? <span aria-hidden className="size-1.5 rounded-pill bg-primary" /> : null}
      </Button>
      <Popover aria-label="Display options" className="w-120 max-w-[95vw] p-0">
        <div className={cn("flex min-w-0 flex-col", sections.length > 0 && "h-80")}>
          {layouts && layouts.length > 0 ? (
            <div data-slot="display-layout" className="shrink-0 border-b border-border-subtle p-2">
              <SegmentedControl
                aria-label="Layout"
                size="sm"
                className="w-full [&>*]:flex-1"
                value={value.layout ?? layouts[0]!.id}
                onChange={(layout) => onChange({ ...value, layout })}
                options={layouts.map((l) => ({ value: l.id, label: l.label, icon: l.icon }))}
              />
            </div>
          ) : null}
          {sections.length > 0 && section ? (
          <div className="flex min-h-0 flex-1">
            <Command
              ref={sectionsRef}
              value={section}
              onValueChange={(v) => setSection(v as Section)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  choices.current?.focus();
                }
              }}
              className="w-48 shrink-0 border-r border-border-subtle bg-transparent outline-none"
              tabIndex={0}
            >
              <CommandList className="max-h-none flex-1">
                <CommandGroup heading="Display">
                  {sections.map((s) => (
                    <CommandItem
                      key={s.id}
                      value={s.id}
                      icon={s.icon}
                      onSelect={() => {
                        setSection(s.id);
                        choices.current?.focus();
                      }}
                    >
                      <span className="flex w-full min-w-0 items-center gap-2">
                        <span className="truncate">{s.label}</span>
                        <span className="ml-auto max-w-20 truncate text-xs text-foreground-tertiary">{s.summary}</span>
                        <ChevronRight aria-hidden className="size-3.5 shrink-0 text-foreground-tertiary" />
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
            <div data-slot="display-choices" className="flex min-w-0 flex-1 flex-col">
              <Command
                key={section}
                ref={choices}
                tabIndex={-1}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    sectionsRef.current?.focus();
                  }
                }}
                className="min-h-0 flex-1 bg-transparent outline-none"
              >
                <CommandList className="max-h-none min-h-0 flex-1">
                  {section === "ordering" ? (
                    <CommandGroup heading="Order by">
                      {(orderings ?? []).map((o) => {
                        const checked = orderField?.id === o.id;
                        return (
                          <CommandItem
                            key={o.id}
                            value={o.id}
                            aria-checked={checked}
                            icon={indicator(checked, true)}
                            onSelect={() => onChange({ ...value, ordering: { field: o.id, direction } })}
                          >
                            {o.label}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  ) : section === "options" ? (
                    <CommandGroup heading="Options">
                      {(toggles ?? []).map((t) => {
                        const checked = Boolean(value.options?.includes(t.id));
                        return (
                          <CommandItem
                            key={t.id}
                            value={t.id}
                            aria-checked={checked}
                            icon={indicator(checked, false)}
                            onSelect={() => toggleOption(t.id)}
                          >
                            {t.label}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  ) : section === "grouping" ? (
                    <CommandGroup heading="Group by">
                      {[{ id: NO_GROUPING, label: "No grouping" }, ...(groupOptions ?? [])].map((g) => {
                        const checked = (value.groupBy ?? NO_GROUPING) === g.id;
                        return (
                          <CommandItem
                            key={g.id}
                            value={g.id}
                            aria-checked={checked}
                            icon={indicator(checked, true)}
                            onSelect={() => onChange({ ...value, groupBy: g.id === NO_GROUPING ? undefined : g.id })}
                          >
                            {g.label}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  ) : (
                    <CommandGroup heading="Show on rows">
                      {properties.map((p) => {
                        const checked = value.properties.includes(p.id);
                        return (
                          <CommandItem
                            key={p.id}
                            value={p.id}
                            aria-checked={checked}
                            icon={indicator(checked, false)}
                            onSelect={() => toggleProperty(p.id)}
                          >
                            {p.label}
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  )}
                </CommandList>
                {section === "grouping" && value.groupBy ? (
                  <div className="border-t border-border-subtle px-3 py-2.5">
                    <Switch
                      isSelected={Boolean(value.showEmptyGroups)}
                      onChange={(on) => onChange({ ...value, showEmptyGroups: on })}
                      className="text-xs text-foreground-secondary"
                    >
                      Show empty groups
                    </Switch>
                  </div>
                ) : null}
                {section === "ordering" && orderField ? (
                  <div className="border-t border-border-subtle px-3 py-2">
                    <SegmentedControl
                      aria-label="Direction"
                      size="sm"
                      value={direction}
                      onChange={(next) => onChange({ ...value, ordering: { field: orderField.id, direction: next } })}
                      options={[
                        { value: "asc", label: "Ascending" },
                        { value: "desc", label: "Descending" },
                      ]}
                    />
                  </div>
                ) : null}
              </Command>
            </div>
          </div>
          ) : null}
          <div
            data-slot="display-footer"
            className="flex h-10 shrink-0 items-center gap-2 border-t border-border-subtle px-2 text-xs text-foreground-tertiary"
          >
            <Button variant="ghost" size="xs" disabled={!isCustom} onPress={() => onChange(defaultValue)}>
              <RotateCcw /> Reset to default
            </Button>
            <span className="ml-auto truncate pr-1 tabular-nums">{summary}</span>
          </div>
        </div>
      </Popover>
    </PopoverTrigger>
  );
}

/** Order-insensitive comparison for properties/options; empty-groups only matters when grouped. */
function normalize(v: DisplayValue) {
  return {
    layout: v.layout ?? null,
    groupBy: v.groupBy ?? null,
    showEmptyGroups: v.groupBy ? Boolean(v.showEmptyGroups) : false,
    ordering: v.ordering ?? null,
    properties: [...v.properties].sort(),
    options: [...(v.options ?? [])].sort(),
  };
}

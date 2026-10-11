"use client";

import { ArrowDownUp, ArrowDownWideNarrow, ArrowUpNarrowWide, Layers, LayoutTemplate, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { ToggleButton } from "react-aria-components";
import { cn } from "../../lib/cn";
import { sameView, viewControlClass } from "../../lib/view-control";
import { Button } from "../button/button";
import { Popover, PopoverTrigger } from "../popover/popover";
import { Select } from "../select/select";
import { Switch } from "../switch/switch";
import { Tooltip } from "../tooltip/tooltip";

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
  /** Layouts of the same data (Board / List): the first setting row, with each layout's icon. */
  layouts?: readonly DisplayChoice[];
  /** Fields a list can be grouped by ("No grouping" is always offered). */
  groupOptions?: readonly DisplayChoice[];
  /** Fields a list can be ordered by; a button beside the select flips the direction. */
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

const NO_GROUPING = "__none";

/** One setting: label (and icon) on the left, its control on the right. */
function SettingRow({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div data-slot="display-setting" className="flex min-h-control items-center gap-3 px-3">
      <span className="flex min-w-0 flex-1 items-center gap-2 text-body text-foreground-secondary [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-foreground-tertiary">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      <div className="flex shrink-0 items-center gap-1">{children}</div>
    </div>
  );
}

/**
 * A switch row (label left, switch right) — same rhythm as a setting row.
 * `nested`: a sub-setting of the row above, label aligned with its label.
 */
function SwitchRow({
  label,
  isSelected,
  onChange,
  nested = false,
}: {
  label: string;
  isSelected: boolean;
  onChange: (on: boolean) => void;
  nested?: boolean;
}) {
  return (
    <Switch
      isSelected={isSelected}
      onChange={onChange}
      className={cn(
        "flex min-h-control w-full flex-row-reverse items-center justify-between gap-3 pr-3 text-body text-foreground-secondary",
        nested ? "pl-9" : "pl-3",
      )}
    >
      {label}
    </Switch>
  );
}

const SETTING_SELECT = "w-36";

/**
 * Everything about how a list looks, in one compact panel (Linear's Display):
 * one row per setting, every choice a dropdown — **Layout** (Board / List),
 * **Grouping**, **Ordering** (with a direction button) — then on/off view
 * **options** as switches and row **properties** as toggle chips. Pass
 * only what the view supports; missing settings don't show. The **Display**
 * button turns cobalt with a dot once anything differs from the view's
 * defaults, and the panel then offers **Reset to default**.
 *
 * Controlled — persist `value` per view (URL / cookie / user settings). Put it
 * last in the `ViewToolbar` actions. Filtering is `FilterButton`.
 */
export function DisplayOptions({
  layouts,
  groupOptions,
  orderings,
  properties = [],
  toggles = [],
  value,
  onChange,
  defaultValue,
  label = "Display",
  className,
}: DisplayOptionsProps) {
  const isCustom = !sameView(normalize(value), normalize(defaultValue));
  const hasGrouping = Boolean(groupOptions && groupOptions.length > 0);
  const orderField = orderings?.find((o) => o.id === value.ordering?.field) ?? orderings?.[0];
  const direction: DisplayDirection = value.ordering?.direction ?? "desc";
  const toggleOption = (id: string) =>
    onChange({
      ...value,
      options: value.options?.includes(id) ? value.options.filter((o) => o !== id) : [...(value.options ?? []), id],
    });
  const toggleProperty = (id: string) =>
    onChange({
      ...value,
      properties: value.properties.includes(id)
        ? value.properties.filter((p) => p !== id)
        : properties.map((p) => p.id).filter((p) => p === id || value.properties.includes(p)),
    });
  const hasLayouts = Boolean(layouts && layouts.length > 0);
  const hasSettings = hasLayouts || hasGrouping || Boolean(orderField);

  return (
    <PopoverTrigger>
      <Button
        variant="outline"
        size="sm"
        data-active={isCustom || undefined}
        aria-label={isCustom ? `${label}, customised` : label}
        className={cn(viewControlClass(isCustom), className)}
      >
        <SlidersHorizontal /> <span className="max-sm:sr-only">{label}</span>
        {isCustom ? <span aria-hidden className="size-1.5 rounded-pill bg-primary" /> : null}
      </Button>
      <Popover aria-label="Display options" className="w-80 max-w-[95vw] p-0">
        <div className="flex flex-col divide-y divide-border-subtle">
          {hasSettings ? (
            <div data-slot="display-settings" className="py-1.5">
              {hasLayouts ? (
                <SettingRow label="Layout" icon={<LayoutTemplate />}>
                  <Select
                    aria-label="Layout"
                    size="compact"
                    className={SETTING_SELECT}
                    selectedKey={value.layout ?? layouts![0]!.id}
                    onSelectionChange={(key) => (key === null ? undefined : onChange({ ...value, layout: String(key) }))}
                    items={layouts!.map((l) => ({ id: l.id, label: l.label, icon: l.icon }))}
                  />
                </SettingRow>
              ) : null}
              {hasGrouping ? (
                <SettingRow label="Grouping" icon={<Layers />}>
                  <Select
                    aria-label="Grouping"
                    size="compact"
                    className={SETTING_SELECT}
                    selectedKey={value.groupBy ?? NO_GROUPING}
                    onSelectionChange={(key) =>
                      onChange({ ...value, groupBy: key === NO_GROUPING || key === null ? undefined : String(key) })
                    }
                    items={[{ id: NO_GROUPING, label: "No grouping" }, ...groupOptions!.map((g) => ({ id: g.id, label: g.label }))]}
                  />
                </SettingRow>
              ) : null}
              {orderField ? (
                <SettingRow label="Ordering" icon={<ArrowDownUp />}>
                  <Select
                    aria-label="Ordering"
                    size="compact"
                    className="w-28"
                    selectedKey={orderField.id}
                    onSelectionChange={(key) =>
                      key === null ? undefined : onChange({ ...value, ordering: { field: String(key), direction } })
                    }
                    items={orderings!.map((o) => ({ id: o.id, label: o.label }))}
                  />
                  <Tooltip content={direction === "asc" ? "Ascending — click for descending" : "Descending — click for ascending"}>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label={direction === "asc" ? "Ascending" : "Descending"}
                      onPress={() =>
                        onChange({ ...value, ordering: { field: orderField.id, direction: direction === "asc" ? "desc" : "asc" } })
                      }
                    >
                      {direction === "asc" ? <ArrowUpNarrowWide /> : <ArrowDownWideNarrow />}
                    </Button>
                  </Tooltip>
                </SettingRow>
              ) : null}
              {hasGrouping && value.groupBy ? (
                <SwitchRow
                  nested
                  label="Show empty groups"
                  isSelected={Boolean(value.showEmptyGroups)}
                  onChange={(on) => onChange({ ...value, showEmptyGroups: on })}
                />
              ) : null}
            </div>
          ) : null}
          {toggles.length > 0 ? (
            <div data-slot="display-toggles" className="py-1.5">
              {toggles.map((t) => (
                <SwitchRow
                  key={t.id}
                  label={t.label}
                  isSelected={Boolean(value.options?.includes(t.id))}
                  onChange={() => toggleOption(t.id)}
                />
              ))}
            </div>
          ) : null}
          {properties.length > 0 ? (
            <div data-slot="display-properties" className="flex flex-col gap-2 p-3">
              <span className="text-xs font-medium text-foreground-tertiary">Display properties</span>
              <div className="flex flex-wrap gap-1.5">
                {properties.map((p) => (
                  <ToggleButton
                    key={p.id}
                    isSelected={value.properties.includes(p.id)}
                    onChange={() => toggleProperty(p.id)}
                    className={cn(
                      "inline-flex h-6 cursor-pointer items-center gap-1 rounded-pill border border-border px-2.5 text-xs text-foreground-secondary outline-none",
                      "transition-[background-color,border-color,color] duration-(--duration-fast) ease-standard",
                      "hovered:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35",
                      "selected:border-primary/30 selected:bg-primary-subtle selected:text-primary-text",
                    )}
                  >
                    {p.label}
                  </ToggleButton>
                ))}
              </div>
            </div>
          ) : null}
          {isCustom ? (
            <div data-slot="display-footer" className="flex justify-end px-2 py-1.5">
              <Button variant="ghost" size="xs" onPress={() => onChange(defaultValue)}>
                <RotateCcw /> Reset to default
              </Button>
            </div>
          ) : null}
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

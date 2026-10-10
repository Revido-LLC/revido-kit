"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { cn } from "../../lib/cn";
import { sameView, viewControlClass } from "../../lib/view-control";
import { Button } from "../button/button";
import { Popover, PopoverTrigger } from "../popover/popover";
import { Select, SelectItem } from "../select/select";
import { Switch } from "../switch/switch";

export interface DisplayChoice {
  id: string;
  label: string;
}

export interface DisplayValue {
  /** Group rows by this field; omit for no grouping. */
  groupBy?: string;
  /** Show groups that have no rows. */
  showEmptyGroups?: boolean;
  /** Property ids shown on each row / card, in display order. */
  properties: string[];
}

export interface DisplayOptionsProps {
  /** Fields a list can be grouped by ("No grouping" is always offered). */
  groupOptions?: readonly DisplayChoice[];
  /** Row / card properties the user can show or hide. */
  properties: readonly DisplayChoice[];
  value: DisplayValue;
  onChange: (next: DisplayValue) => void;
  /** The view's defaults: the button shows a dot when customised, and "Reset" returns here. */
  defaultValue: DisplayValue;
  label?: string;
  className?: string;
}

const NO_GROUPING = "__none";

/**
 * How a list looks, Linear-style: grouping, empty groups, and which
 * properties rows show (pill toggles). The **Display** button turns cobalt
 * with a dot once anything differs from the view's defaults; the panel ends
 * with **Reset to default**.
 *
 * Controlled — persist `value` per view (cookie / user settings). Put it last
 * in the view `Toolbar`. Sorting is `SortMenu`; filtering is `FilterButton`.
 */
export function DisplayOptions({
  groupOptions,
  properties,
  value,
  onChange,
  defaultValue,
  label = "Display",
  className,
}: DisplayOptionsProps) {
  const isCustom = !sameView(normalize(value), normalize(defaultValue));
  const toggleProperty = (id: string) =>
    onChange({
      ...value,
      properties: value.properties.includes(id)
        ? value.properties.filter((p) => p !== id)
        : properties.map((p) => p.id).filter((p) => p === id || value.properties.includes(p)),
    });

  return (
    <PopoverTrigger>
      <Button
        variant="ghost"
        size="sm"
        data-active={isCustom || undefined}
        aria-label={isCustom ? `${label}, customised` : label}
        className={cn(viewControlClass(isCustom), className)}
      >
        <SlidersHorizontal /> {label}
        {isCustom ? <span aria-hidden className="size-1.5 rounded-pill bg-primary" /> : null}
      </Button>
      <Popover aria-label="Display options" className="w-80 p-0">
        <div className="flex flex-col gap-3 p-3">
          {groupOptions && groupOptions.length > 0 ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-foreground-secondary">Grouping</span>
                <Select
                  aria-label="Group by"
                  size="compact"
                  className="w-40"
                  selectedKey={value.groupBy ?? NO_GROUPING}
                  onSelectionChange={(key) =>
                    onChange({ ...value, groupBy: key === NO_GROUPING || key == null ? undefined : String(key) })
                  }
                >
                  <SelectItem id={NO_GROUPING}>No grouping</SelectItem>
                  {groupOptions.map((g) => (
                    <SelectItem key={g.id} id={g.id}>
                      {g.label}
                    </SelectItem>
                  ))}
                </Select>
              </div>
              {value.groupBy ? (
                <Switch
                  isSelected={Boolean(value.showEmptyGroups)}
                  onChange={(on) => onChange({ ...value, showEmptyGroups: on })}
                  className="justify-between text-xs text-foreground-secondary"
                >
                  Show empty groups
                </Switch>
              ) : null}
            </>
          ) : null}
          <div>
            <p className="mb-2 text-xs text-foreground-secondary">Properties</p>
            <div role="group" aria-label="Visible properties" className="flex flex-wrap gap-1.5">
              {properties.map((p) => {
                const shown = value.properties.includes(p.id);
                return (
                  <Button
                    key={p.id}
                    size="xs"
                    variant={shown ? "secondary" : "outline"}
                    aria-pressed={shown}
                    onPress={() => toggleProperty(p.id)}
                    className={cn(!shown && "border-dashed text-foreground-tertiary")}
                  >
                    {p.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex justify-end border-t border-border-subtle p-2">
          <Button
            variant="ghost"
            size="xs"
            disabled={!isCustom}
            onPress={() => onChange(defaultValue)}
            className="text-foreground-tertiary"
          >
            <RotateCcw /> Reset to default
          </Button>
        </div>
      </Popover>
    </PopoverTrigger>
  );
}

/** Order-insensitive comparison for properties; empty-groups only matters when grouped. */
function normalize(v: DisplayValue) {
  return {
    groupBy: v.groupBy ?? null,
    showEmptyGroups: v.groupBy ? Boolean(v.showEmptyGroups) : false,
    properties: [...v.properties].sort(),
  };
}

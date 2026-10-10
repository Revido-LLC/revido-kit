"use client";

import { Check, ChevronRight, Eye, Layers, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { sameView, viewControlClass } from "../../lib/view-control";
import { Button } from "../button/button";
import { Command, CommandGroup, CommandItem, CommandList } from "../command/command";
import { Popover, PopoverTrigger } from "../popover/popover";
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

type Section = "grouping" | "properties";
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
 * How a list looks, Linear-style, in the same two-pane layout as the filter
 * picker: sections on the left (Grouping, Properties) with their current
 * setting, the highlighted section's choices on the right. The **Display**
 * button turns cobalt with a dot once anything differs from the view's
 * defaults; the footer offers **Reset to default**.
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
  const hasGrouping = Boolean(groupOptions && groupOptions.length > 0);
  const [section, setSection] = useState<Section>(hasGrouping ? "grouping" : "properties");
  const sectionsRef = useRef<HTMLDivElement>(null);
  const choices = useRef<HTMLDivElement>(null);

  const groupLabel = groupOptions?.find((g) => g.id === value.groupBy)?.label ?? "No grouping";
  const shown = properties.filter((p) => value.properties.includes(p.id));
  const toggleProperty = (id: string) =>
    onChange({
      ...value,
      properties: value.properties.includes(id)
        ? value.properties.filter((p) => p !== id)
        : properties.map((p) => p.id).filter((p) => p === id || value.properties.includes(p)),
    });

  const sections: { id: Section; label: string; icon: React.ReactNode; summary: string }[] = [
    ...(hasGrouping ? [{ id: "grouping" as const, label: "Grouping", icon: <Layers />, summary: groupLabel }] : []),
    { id: "properties", label: "Properties", icon: <Eye />, summary: `${shown.length} of ${properties.length}` },
  ];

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
      <Popover aria-label="Display options" className="w-120 max-w-none p-0">
        <div className="flex h-80 min-w-0 flex-col">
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
                  {section === "grouping" ? (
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
              </Command>
            </div>
          </div>
          <div
            data-slot="display-footer"
            className="flex h-10 shrink-0 items-center gap-2 border-t border-border-subtle px-2 text-xs text-foreground-tertiary"
          >
            <Button variant="ghost" size="xs" disabled={!isCustom} onPress={() => onChange(defaultValue)}>
              <RotateCcw /> Reset to default
            </Button>
            <span className="ml-auto pr-1 tabular-nums">
              {groupLabel} · {shown.length} of {properties.length} properties
            </span>
          </div>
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

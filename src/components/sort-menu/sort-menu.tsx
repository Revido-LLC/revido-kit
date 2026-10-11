"use client";

import { ArrowDown, ArrowDownUp, ArrowUp, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { sameView, viewControlClass } from "../../lib/view-control";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from "../menu/menu";

export type SortDirection = "asc" | "desc";

export interface SortOption {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Direction words for this field, e.g. ["Oldest first", "Newest first"]. Default ascending / descending. */
  directionLabels?: [asc: string, desc: string];
}

export interface SortValue {
  field: string;
  direction: SortDirection;
}

export interface SortMenuProps {
  options: readonly SortOption[];
  value: SortValue;
  onChange: (next: SortValue) => void;
  /** The view's default order: the button shows the sort only when it differs, and "Reset" returns here. */
  defaultValue: SortValue;
  label?: string;
  className?: string;
}

/**
 * Order a list: pick a field and a direction. The button stays a quiet
 * **Sort** while the default order applies; once changed it turns cobalt and
 * reads "Updated ↓", and the menu offers **Reset to default**.
 *
 * Controlled — keep `value` in the URL next to filters. Put it in the view
 * `Toolbar` after the filter trigger. Not for column-header sorting in a data
 * table (the table owns that).
 */
export function SortMenu({ options, value, onChange, defaultValue, label = "Sort", className }: SortMenuProps) {
  const current = options.find((o) => o.id === value.field) ?? options[0];
  const isCustom = !sameView(value, defaultValue);
  const [ascLabel, descLabel] = current?.directionLabels ?? ["Ascending", "Descending"];
  const DirectionIcon = value.direction === "asc" ? ArrowUp : ArrowDown;
  const directionWord = value.direction === "asc" ? ascLabel : descLabel;

  return (
    <MenuTrigger>
      <Button
        variant="outline"
        size="sm"
        data-active={isCustom || undefined}
        aria-label={isCustom ? `${label}: ${current?.label}, ${directionWord}` : `${label}: default order`}
        className={cn(viewControlClass(isCustom), className)}
      >
        <ArrowDownUp />
        {isCustom && current ? (
          <>
            {current.label}
            <DirectionIcon aria-hidden className="-ml-0.5 size-3.5" />
          </>
        ) : (
          label
        )}
      </Button>
      <Menu
        aria-label="Sort by"
        onAction={(key) => {
          if (key === "reset") onChange(defaultValue);
        }}
      >
        <MenuSection
          title="Order by"
          selectionMode="single"
          selectedKeys={[value.field]}
          onSelectionChange={(keys) => {
            const field = [...(keys as Set<string>)][0];
            if (field) onChange({ ...value, field });
          }}
        >
          {options.map((option) => (
            <MenuItem key={option.id} id={option.id} icon={option.icon}>
              {option.label}
            </MenuItem>
          ))}
        </MenuSection>
        <MenuSeparator />
        <MenuSection
          title="Direction"
          selectionMode="single"
          selectedKeys={[value.direction]}
          onSelectionChange={(keys) => {
            const direction = [...(keys as Set<SortDirection>)][0];
            if (direction) onChange({ ...value, direction });
          }}
        >
          <MenuItem id="asc" icon={<ArrowUp />}>
            {ascLabel}
          </MenuItem>
          <MenuItem id="desc" icon={<ArrowDown />}>
            {descLabel}
          </MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="reset" icon={<RotateCcw />} isDisabled={!isCustom}>
          Reset to default
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

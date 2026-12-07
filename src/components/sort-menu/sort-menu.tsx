"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowDown, ArrowDownUp, ArrowUp, RotateCcw } from "lucide-react";
import { cn } from "../../lib/cn";
import type { Option } from "../option/option";
import { sameView, viewControlClass } from "../../lib/view-control";
import { Button, type ButtonProps } from "../button/button";
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from "../menu/menu";

export type SortDirection = "asc" | "desc";

export interface SortOption extends Option {
  /** Direction words for this field, e.g. ["Oldest first", "Newest first"]. Default ascending / descending. */
  directionLabels?: [asc: string, desc: string];
}

export interface SortValue {
  field: string;
  direction: SortDirection;
}

export interface SortMenuProps {
  /** Options rendered by the sort menu; provide them when configuring its content. */
  options: readonly SortOption[];
  /** Controlled value displayed by the sort menu; provide it when the application owns the current value. */
  value: SortValue;
  /** Receive changes from the sort menu; use it to update controlled application state. */
  onChange: (next: SortValue) => void;
  /** The view's default order: the button shows the sort only when it differs, and "Reset" returns here. */
  defaultValue: SortValue;
  /** Accessible name for the sort menu; provide it when the control needs a clear label. */
  label?: string;
  /** Button height, same values as `Button` `size`. Default `sm`; use `md` beside md fields in a toolbar. The icon follows it. */
  size?: ButtonProps["size"];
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
export function SortMenu({ options, value, onChange, defaultValue, label: labelMessageOverride, size = "sm", className }: SortMenuProps) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Sort") : labelMessageOverride;
  const current = options.find((o) => o.id === value.field) ?? options[0];
  const isCustom = !sameView(value, defaultValue);
  const [ascLabel, descLabel] = current?.directionLabels ?? [t("Ascending"), t("Descending")];
  const DirectionIcon = value.direction === "asc" ? ArrowUp : ArrowDown;
  const directionWord = value.direction === "asc" ? ascLabel : descLabel;

  return (
    <MenuTrigger>
      <Button
        variant="outline"
        size={size}
        data-active={isCustom || undefined}
        aria-label={isCustom ? t("{label}: {field}, {direction}", { label, field: current?.label ?? "", direction: directionWord }) : t("{label}: default order", { label })}
        className={cn(viewControlClass(isCustom), className)}
      >
        <ArrowDownUp />
        {isCustom && current ? (
          <>
            {current.label}
            <DirectionIcon aria-hidden className="size-(--size-step-3-5)" />
          </>
        ) : (
          label
        )}
      </Button>
      <Menu
        aria-label={t("Sort by")}
        onAction={(key) => {
          if (key === "reset") onChange(defaultValue);
        }}
      >
        <MenuSection
          title={t("Order by")}
          selectionMode="single"
          selectedKeys={[value.field]}
          onSelectionChange={(keys) => {
            const field = [...(keys as Set<string>)][0];
            if (field) onChange({ ...value, field });
          }}
        >
          {options.map((option) => (
            <MenuItem key={option.id} id={option.id} leading={option.leading} description={option.description} shortcut={option.shortcut} tone={option.tone} isDisabled={option.isDisabled} disabledReason={option.disabledReason}>
              {option.label}
            </MenuItem>
          ))}
        </MenuSection>
        <MenuSeparator />
        <MenuSection
          title={t("Direction")}
          selectionMode="single"
          selectedKeys={[value.direction]}
          onSelectionChange={(keys) => {
            const direction = [...(keys as Set<SortDirection>)][0];
            if (direction) onChange({ ...value, direction });
          }}
        >
          <MenuItem id="asc" leading={{ kind: "icon", icon: <ArrowUp /> }}>
            {ascLabel}
          </MenuItem>
          <MenuItem id="desc" leading={{ kind: "icon", icon: <ArrowDown /> }}>
            {descLabel}
          </MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="reset" leading={{ kind: "icon", icon: <RotateCcw /> }} isDisabled={!isCustom}>
          {t("Reset to default")}
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

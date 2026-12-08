"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowDownUp, ArrowDownWideNarrow, ArrowUpNarrowWide, Eye, Layers, LayoutTemplate, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { ToggleButton } from "react-aria-components";
import { OptionItemContent } from "../option/option-item-content";
import type { Option, OptionLeading } from "../option/option";
import { cn } from "../../lib/cn";
import { sameView, viewControlClass } from "../../lib/view-control";
import { Button, type ButtonProps } from "../button/button";
import { Popover, PopoverTrigger } from "../popover/popover";
import { Select } from "../select/select";
import { Switch } from "../switch/switch";
import { Tooltip } from "../tooltip/tooltip";

export interface DisplayChoice extends Option {
  /**
   * Orderings only: `false` when the choice already fixes the order ("Manual
   * order", "Priority") — no direction button then. Default `true`.
   */
  directional?: boolean;
}

/** An extra one-of-many view setting beyond layout / grouping / ordering (e.g. timeline Zoom). */
export interface DisplaySetting {
  id: string;
  label: string;
  icon?: ReactNode;
  options: readonly DisplayChoice[];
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
  /** Values of the extra `settings`, by setting id. */
  settings?: Record<string, string>;
}

export interface DisplayOptionsProps {
  /** Layouts of the same data (Board / List): the first setting row, with each layout's icon. */
  layouts?: readonly DisplayChoice[];
  /** Label of the layout row when the choices aren't layouts (e.g. "View" for report types). */
  layoutLabel?: string;
  /** Fields a list can be grouped by ("No grouping" is offered unless `groupingRequired`). */
  groupOptions?: readonly DisplayChoice[];
  /** The view is always grouped: no "No grouping" choice. */
  groupingRequired?: boolean;
  /** Fields a list can be ordered by; a button beside the select flips the direction. */
  orderings?: readonly DisplayChoice[];
  /** Extra one-of-many settings, each a dropdown row after Ordering (e.g. Zoom). */
  settings?: readonly DisplaySetting[];
  /** Row / card properties the user can show or hide. */
  properties?: readonly DisplayChoice[];
  /** On/off view options, e.g. "Show archived". */
  toggles?: readonly DisplayChoice[];
  /** Controlled value displayed by the display options; provide it when the application owns the current value. */
  value: DisplayValue;
  /** Receive changes from the display options; use it to update controlled application state. */
  onChange: (next: DisplayValue) => void;
  /** The view's defaults: the button shows a dot when customised, and "Reset" returns here. */
  defaultValue: DisplayValue;
  /** Accessible name for the display options; provide it when the control needs a clear label. */
  label?: string;
  /** Button height, same values as `Button` `size`. Default `sm`; use `md` beside md fields in a toolbar. */
  size?: ButtonProps["size"];
  className?: string;
}

const NO_GROUPING = "__none";

/** One setting: label (and icon) on the left, its control on the right. */
function SettingRow({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div data-slot="display-setting" className="flex min-h-control items-center gap-3 px-3">
      <span className="flex min-w-0 flex-1 items-center gap-2 text-body text-foreground-secondary [&_svg]:size-(--size-step-4) [&_svg]:shrink-0 [&_svg]:text-foreground-tertiary">
        {icon}
        <span className="truncate">{label}</span>
      </span>
      <div className="flex shrink-0 items-center gap-1">{children}</div>
    </div>
  );
}

/**
 * A switch row (label left, switch right) — same rhythm as a setting row.
 * With a `leading` visual the label aligns exactly like a `SettingRow`; without
 * one it is flush with the section's left padding (never a phantom indent).
 */
function SwitchRow({ label, leading, isSelected, onChange }: { label: string; leading?: OptionLeading; isSelected: boolean; onChange: (on: boolean) => void }) {
  return <Switch isSelected={isSelected} onChange={onChange} className="flex min-h-control w-full flex-row-reverse items-center justify-between gap-3 px-3 text-body text-foreground-secondary">
    <OptionItemContent presentation="value" label={label} leading={leading} />
  </Switch>;
}

const SETTING_SELECT = "w-(--size-step-36)";

/**
 * Everything about how a list looks, in one compact panel (Linear's Display):
 * one row per setting, every choice a dropdown — **Layout** (Board / List),
 * **Grouping**, **Ordering** (with a direction button) — then on/off view
 * **options** as switches and row **properties** as toggle chips. Pass
 * only what the view supports; missing settings don't show. The **Display**
 * button turns cobalt with a dot once anything differs from the view's
 * defaults, and the panel then offers **Reset to default**.
 *
 * Controlled — persist `value` per view (URL / cookie / user settings). Pass it
 * as the `ViewToolbar` `display` slot, right next to `FilterButton` (filtering).
 *
 * Localize Kit-owned accessible names, actions and announcements with
 * `KitProvider messages` (or nested `KitProvider messages`). Existing
 * label/empty-state props still take precedence. The complete catalog is in
 * `@revido/kit/docs/localization.md`.
 */
export function DisplayOptions({
  layouts,
  layoutLabel: layoutLabelMessageOverride,
  groupOptions,
  groupingRequired = false,
  orderings,
  settings = [],
  properties = [],
  toggles = [],
  value,
  onChange,
  defaultValue,
  label: labelMessageOverride,
  size = "sm",
  className,
}: DisplayOptionsProps) {
  const t = useKitMessages();
  const layoutLabel = layoutLabelMessageOverride === undefined ? t("Layout") : layoutLabelMessageOverride;
  const label = labelMessageOverride === undefined ? t("Display") : labelMessageOverride;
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
  const hasSettings = hasLayouts || hasGrouping || Boolean(orderField) || settings.length > 0;

  return (
    <PopoverTrigger>
      <Button
        variant="outline"
        size={size}
        data-active={isCustom || undefined}
        aria-label={isCustom ? t("{label}, customised", { label }) : label}
        className={cn(viewControlClass(isCustom), className)}
      >
        <SlidersHorizontal /> <span className="max-sm:sr-only">{label}</span>
        {isCustom ? <span aria-hidden className="size-(--size-step-1-5) rounded-pill bg-primary" /> : null}
      </Button>
      <Popover aria-label={t("Display options")} size="md" className="p-0">
        <div className="flex flex-col divide-y divide-border-subtle">
          {hasSettings ? (
            <div data-slot="display-settings" className="py-1.5">
              {hasLayouts ? (
                <SettingRow label={layoutLabel} icon={<LayoutTemplate />}>
                  <Select
                    aria-label={layoutLabel}
                    size="compact"
                    className={SETTING_SELECT}
                    selectedKey={value.layout ?? layouts![0]!.id}
                    onSelectionChange={(key) => (key === null ? undefined : onChange({ ...value, layout: String(key) }))}
                    items={[...layouts!]}
                  />
                </SettingRow>
              ) : null}
              {hasGrouping ? (
                <SettingRow label={t("Grouping")} icon={<Layers />}>
                  <Select
                    aria-label={t("Grouping")}
                    size="compact"
                    className={SETTING_SELECT}
                    selectedKey={value.groupBy ?? NO_GROUPING}
                    onSelectionChange={(key) =>
                      onChange({ ...value, groupBy: key === NO_GROUPING || key === null ? undefined : String(key) })
                    }
                    items={[
                      ...(groupingRequired ? [] : [{ id: NO_GROUPING, label: t("No grouping") }]),
                      ...groupOptions!,
                    ]}
                  />
                </SettingRow>
              ) : null}
              {orderField ? (
                <SettingRow label={t("Ordering")} icon={<ArrowDownUp />}>
                  <Select
                    aria-label={t("Ordering")}
                    size="compact"
                    className={orderField.directional === false ? SETTING_SELECT : "w-(--size-step-28)"}
                    selectedKey={orderField.id}
                    onSelectionChange={(key) =>
                      key === null ? undefined : onChange({ ...value, ordering: { field: String(key), direction } })
                    }
                    items={[...orderings!]}
                  />
                  {orderField.directional === false ? null : (
                    <Tooltip content={direction === "asc" ? t("Ascending — click for descending") : t("Descending — click for ascending")}>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={direction === "asc" ? t("Ascending") : t("Descending")}
                        onPress={() =>
                          onChange({ ...value, ordering: { field: orderField.id, direction: direction === "asc" ? "desc" : "asc" } })
                        }
                      >
                        {direction === "asc" ? <ArrowUpNarrowWide /> : <ArrowDownWideNarrow />}
                      </Button>
                    </Tooltip>
                  )}
                </SettingRow>
              ) : null}
              {settings.map((setting) => (
                <SettingRow key={setting.id} label={setting.label} icon={setting.icon}>
                  <Select
                    aria-label={setting.label}
                    size="compact"
                    className={SETTING_SELECT}
                    selectedKey={value.settings?.[setting.id] ?? setting.options[0]?.id ?? null}
                    onSelectionChange={(key) =>
                      key === null
                        ? undefined
                        : onChange({ ...value, settings: { ...value.settings, [setting.id]: String(key) } })
                    }
                    items={[...setting.options]}
                  />
                </SettingRow>
              ))}
              {hasGrouping && value.groupBy ? (
                <SwitchRow
                  leading={{ kind: "icon", icon: <Eye /> }}
                  label={t("Show empty groups")}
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
                  leading={t.leading}
                  label={t.label}
                  isSelected={Boolean(value.options?.includes(t.id))}
                  onChange={() => toggleOption(t.id)}
                />
              ))}
            </div>
          ) : null}
          {properties.length > 0 ? (
            <div data-slot="display-properties" className="flex flex-col gap-2 p-3">
              <span className="text-xs font-medium text-foreground-tertiary">{t("Display properties")}</span>
              <div className="flex flex-wrap gap-1.5">
                {properties.map((p) => (
                  <ToggleButton
                    key={p.id}
                    isSelected={value.properties.includes(p.id)}
                    onChange={() => toggleProperty(p.id)}
                    className={cn(
                      "inline-flex h-(--size-step-6) cursor-pointer items-center gap-1 rounded-pill border border-border px-2.5 text-xs text-foreground-secondary outline-none",
                      "transition-[background-color,border-color,color] duration-(--duration-fast) ease-standard",
                      "hover:bg-background-hover focus-visible:ring-3 focus-visible:ring-ring/35",
                      "selected:border-primary/30 selected:bg-primary-subtle selected:text-primary-text",
                    )}
                  >
                    <OptionItemContent presentation="value" label={p.label} leading={p.leading} />
                  </ToggleButton>
                ))}
              </div>
            </div>
          ) : null}
          {isCustom ? (
            <div data-slot="display-footer" className="flex justify-end px-2 py-1.5">
              <Button variant="ghost" size="xs" onPress={() => onChange(defaultValue)}>
                <RotateCcw /> {t("Reset to default")}</Button>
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
    settings: Object.fromEntries(Object.entries(v.settings ?? {}).sort(([a], [b]) => a.localeCompare(b))),
  };
}

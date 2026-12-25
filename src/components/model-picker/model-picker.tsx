"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, Check } from "lucide-react";
import { useState, type HTMLAttributes, type Ref } from "react";
import { Header, ListBox, ListBoxItem, ListBoxSection } from "react-aria-components";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { controlVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { Button } from "../button/button";
import { Popover, PopoverTrigger } from "../popover/popover";
import { SearchField } from "../search-field/search-field";
import { Skeleton } from "../skeleton/skeleton";

export interface ModelOption {
  /** Stable application model ID. */
  id: string;
  /** Model name shown in the trigger and menu. */
  label: string;
  /** Short name for the trigger and grouped conversation meta; the full label stays in the menu and accessible name. */
  shortLabel?: string;
  /** Vendor name used as the group heading. */
  vendor: string;
  /** Optional short explanation for the model. */
  description?: string;
  /** Maximum context window in tokens. */
  contextLength?: number;
  /** Prices in the application's display currency, per million tokens. */
  pricing?: { inputPerMillion: number; outputPerMillion: number };
  /** Optional application-supplied badge text. */
  badge?: string;
}

export interface ModelPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Ref to the picker root. */
  ref?: Ref<HTMLDivElement>;
  /** Choices in display order. */
  models: ModelOption[];
  /** Selected model ID. */
  value: string;
  /** Called with the selected model ID. */
  onChange: (id: string) => void;
  /** Model ID marked as the default choice. */
  defaultModel?: string;
  /** Shows a skeleton inside the picker. */
  loading?: boolean;
  /** Disables opening and selection. */
  disabled?: boolean;
  /** Small toolbar or standard trigger. @default "sm" */
  size?: ControlSize;
  /** Visual treatment for the model picker; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Accessible trigger name. Pass a translation for non-English UIs. @default (label) => `Model: ${label}` */
  triggerLabel?: (label: string) => string;
  /** Fallback when no value matches. Pass a translation for non-English UIs. @default "Select model" */
  selectLabel?: string;
  /** Search label and placeholder. Pass a translation for non-English UIs. @default "Search models" */
  searchLabel?: string;
  /** Empty search result. Pass a translation for non-English UIs. @default "No models match" */
  emptyLabel?: string;
  /** Loading status. Pass a translation for non-English UIs. @default "Loading models…" */
  loadingLabel?: string;
  /** Badge for the default model. Pass a translation for non-English UIs. @default "Default" */
  defaultLabel?: string;
  /** Formats the context line. Pass a translation for non-English UIs. @default (amount) => `${amount} context` */
  contextLabel?: (amount: string) => string;
  /** Formats the input/output prices. Pass a translation for non-English UIs. @default (input, output) => `$${input} / $${output} per M` */
  priceLabel?: (input: string, output: string) => string;
  /** Accessible name of the choice list. Pass a translation for non-English UIs. @default "Models" */
  listLabel?: string;
}


/**
 * Compact model choice for a conversation toolbar. Use when an application
 * offers several models; a fixed model needs only a text label.
 */
export function ModelPicker({ models, value, onChange, defaultModel, loading = false, disabled = false, size = "sm", variant = "ghost", triggerLabel: triggerLabelOverride, selectLabel: selectLabelOverride, searchLabel: searchLabelOverride, emptyLabel: emptyLabelOverride, loadingLabel: loadingLabelOverride, defaultLabel: defaultLabelOverride, contextLabel: contextLabelOverride, priceLabel: priceLabelOverride, listLabel: listLabelOverride, className, ref, ...props }: ModelPickerProps) {
  const t = useKitMessages();
  const priceLabel = priceLabelOverride ?? ((input: string, output: string) => t("${input} / ${output} per M", { input, output }));
  const contextLabel = contextLabelOverride ?? ((amount: string) => t("{amount} context", { amount }));
  const triggerLabel = triggerLabelOverride ?? ((label: string) => t("Model: {label}", { label }));
  const selectLabel = selectLabelOverride ?? t("Select model");
  const searchLabel = searchLabelOverride ?? t("Search models");
  const emptyLabel = emptyLabelOverride ?? t("No models match");
  const loadingLabel = loadingLabelOverride ?? t("Loading models…");
  const defaultLabel = defaultLabelOverride ?? t("Default");
  const listLabel = listLabelOverride ?? t("Models");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const { locale } = useLocale();
  const selected = models.find((model) => model.id === value);
  const shown = models.filter((model) => `${model.label} ${model.vendor} ${model.description ?? ""}`.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale)));
  const vendors = [...new Set(shown.map((model) => model.vendor))];
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const context = (length: number) => number.format(length >= 1_000_000 ? length / 1_000_000 : length / 1_000) + (length >= 1_000_000 ? "M" : "k");
  return <div ref={ref} data-slot="model-picker" className={cn("inline-flex min-w-0", className)} {...props}>
    <PopoverTrigger isOpen={open} onOpenChange={(next) => { setOpen(next); if (!next) setQuery(""); }}>
      <Button variant={variant === "ghost" ? "ghost" : "outline"} size={size === "compact" ? "sm" : size} disabled={disabled} aria-label={triggerLabel(selected?.label ?? selectLabel)} className={cn(controlVariants({ size, variant }), "min-w-0", size === "sm" || size === "compact" ? "max-w-(--size-step-48) gap-0.5 px-1.5 text-xs text-foreground-tertiary hover:text-foreground" : "max-w-full gap-1 px-2 text-foreground-secondary")}>
        <span className="min-w-0 truncate">{selected?.shortLabel ?? selected?.label ?? selectLabel}</span><ChevronDown aria-hidden className="shrink-0" />
      </Button>
      <Popover aria-label={listLabel} size="md">
        <div className="flex flex-col gap-2" onKeyDownCapture={(event) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); setOpen(false); } }}>
        {models.length > 6 && !loading ? <SearchField autoFocus aria-label={searchLabel} placeholder={searchLabel} value={query} onChange={setQuery} size="compact" className="" /> : null}
        {loading ? <div role="status" aria-label={loadingLabel} className="flex flex-col gap-2 p-2"><span className="sr-only">{loadingLabel}</span><Skeleton className="h-(--size-step-8) w-full" /><Skeleton className="h-(--size-step-8) w-full" /><Skeleton className="h-(--size-step-8) w-full" /></div> : shown.length ? <ListBox aria-label={listLabel} selectionMode="single" selectedKeys={[value]} onSelectionChange={(keys) => { if (keys !== "all") { const id = [...keys][0]; if (id != null) { onChange(String(id)); setOpen(false); } } }} className="max-h-(--size-step-80) overflow-auto outline-none">
          {vendors.map((vendor) => <ListBoxSection key={vendor}>
            <Header className="px-2 pt-2 pb-1 text-2xs font-medium uppercase tracking-wide text-foreground-tertiary">{vendor}</Header>
            {shown.filter((model) => model.vendor === vendor).map((model) => <ListBoxItem id={model.id} key={model.id} textValue={model.label} className="group flex min-h-control cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-body text-foreground outline-none hover:bg-background-hover focus:bg-background-hover selected:bg-background-active">
              <span aria-hidden className="flex size-(--size-step-6) shrink-0 items-center justify-center rounded-pill bg-muted text-2xs font-medium text-foreground-secondary">{vendor.slice(0, 1).toLocaleUpperCase(locale)}</span>
              <span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-1.5"><span className="truncate font-medium">{model.label}</span>{model.id === defaultModel ? <span className="rounded-badge bg-primary-subtle px-1.5 text-2xs text-primary-text">{defaultLabel}</span> : null}{model.badge ? <span className="rounded-badge bg-muted px-1.5 text-2xs text-foreground-secondary">{model.badge}</span> : null}</span>{model.description || model.contextLength || model.pricing ? <span className="block truncate text-xs text-foreground-tertiary">{[model.description, model.contextLength ? contextLabel(context(model.contextLength)) : null, model.pricing ? priceLabel(number.format(model.pricing.inputPerMillion), number.format(model.pricing.outputPerMillion)) : null].filter(Boolean).join(" · ")}</span> : null}</span>
              <Check aria-hidden className={cn("size-(--size-step-4) shrink-0 text-primary", value !== model.id && "invisible")} />
            </ListBoxItem>)}
          </ListBoxSection>)}
        </ListBox> : <p className="px-2 py-4 text-center text-xs text-foreground-tertiary">{emptyLabel}</p>}
        </div>
      </Popover>
    </PopoverTrigger>
  </div>;
}

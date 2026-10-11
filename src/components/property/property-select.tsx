"use client";

import { ChevronDown } from "lucide-react";
import { useContext, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Autocomplete, ListBox, useFilter } from "react-aria-components";
import { cn } from "../../lib/cn";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { Popover } from "../popover/popover";
import { SearchField } from "../search-field/search-field";
import { SelectItem } from "../select/select";
import { Tooltip } from "../tooltip/tooltip";
import { PropertyControlContext } from "./property-field";

export interface PropertyOption {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Semantic CSS colour token, e.g. `var(--success)`. */
  dot?: string;
  avatar?: { name: string; src?: string };
}

export interface PropertySelectProps {
  /** Accessible name and tooltip. */
  label: string;
  icon?: ReactNode;
  options: PropertyOption[];
  value: string | null;
  onChange: (id: string | null) => void;
  allowNone?: boolean;
  /** @default "None" */
  noneLabel?: string;
  placeholder?: string;
  isDisabled?: boolean;
  disabledReason?: string;
  /** A chip for the property bar, or a full-width label/value rail row. */
  layout?: "chip" | "field";
  /** Show search when the option count exceeds this value. @default 7 */
  searchThreshold?: number;
  className?: string;
}

function OptionLead({ option, fallback }: { option?: PropertyOption; fallback?: ReactNode }) {
  if (option?.dot) return <span aria-hidden className="size-2 shrink-0 rounded-pill bg-(--property-dot)" style={{ "--property-dot": option.dot } as CSSProperties} />;
  if (option?.avatar) return <Avatar size="xs" name={option.avatar.name} src={option.avatar.src} aria-hidden />;
  const icon = option?.icon ?? fallback;
  return icon ? <span aria-hidden className="flex shrink-0 items-center text-foreground-tertiary [&_svg]:size-4">{icon}</span> : null;
}

/**
 * Borderless, 28px property chip for a record's status, priority or assignee.
 * Opens a selectable list, searchable past seven options. Use field layout in
 * a property rail; use Select for a conventional labelled form field.
 * Disabled chips remain focusable so their reason can be read.
 */
export function PropertySelect({
  label,
  icon,
  options,
  value,
  onChange,
  allowNone = false,
  noneLabel = "None",
  placeholder = "Select…",
  isDisabled = false,
  disabledReason,
  layout = "chip",
  searchThreshold = 7,
  className,
}: PropertySelectProps) {
  const [isOpen, setOpen] = useState(false);
  const controlId = useContext(PropertyControlContext);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const reasonId = `${id}-reason`;
  const listId = `${id}-options`;
  const { contains } = useFilter({ sensitivity: "base" });
  const current = options.find((option) => option.id === value);
  const display = current?.label ?? (value === null && allowNone ? noneLabel : placeholder);
  // Namespace keys so a consumer's "none" id cannot collide with the null option.
  const entries = [
    ...(allowNone ? [{ key: "none", id: "none", label: noneLabel, value: null as string | null }] : []),
    ...options.map((option) => ({ ...option, key: `option:${option.id}`, value: option.id as string | null })),
  ];

  const list = (
    <ListBox
      id={listId}
      aria-label={label}
      items={entries}
      selectionMode="single"
      selectionBehavior="replace"
      selectedKeys={value === null ? (allowNone ? ["none"] : []) : [`option:${value}`]}
      autoFocus={options.length > searchThreshold ? undefined : "first"}
      onAction={(key) => {
        const entry = entries.find((option) => option.key === key);
        if (entry && !isDisabled) {
          onChange(entry.value);
          setOpen(false);
        }
      }}
      renderEmptyState={() => <p className="px-2 py-3 text-xs text-foreground-tertiary">No options found.</p>}
      className="max-h-72 min-w-45 overflow-auto p-1 outline-none"
    >
      {(option) => <SelectItem id={option.key} textValue={option.label} icon={<OptionLead option={option} />}>{option.label}</SelectItem>}
    </ListBox>
  );

  return (
    <span data-slot="property-select" data-layout={layout} className="contents">
      <Tooltip content={isDisabled ? (disabledReason ?? label) : label}>
        <Button
          id={controlId}
          ref={triggerRef}
          variant="ghost"
          size="sm"
          aria-label={`${label}: ${display}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen && !isDisabled}
          aria-controls={isOpen && !isDisabled ? listId : undefined}
          aria-disabled={isDisabled || undefined}
          aria-describedby={isDisabled && disabledReason ? reasonId : undefined}
          onPress={() => { if (!isDisabled) setOpen((open) => !open); }}
          className={cn(
            "min-w-0 gap-1.5 px-2 font-normal tabular-nums text-foreground-secondary hover:ring-1 hover:ring-border",
            "aria-disabled:pointer-events-auto aria-disabled:cursor-not-allowed",
            layout === "field" && "w-full justify-between rounded-control",
            className,
          )}
        >
          {layout === "field" ? <span className="truncate text-2xs font-medium tracking-wide text-foreground-tertiary uppercase">{label}</span> : null}
          <span className={cn("flex min-w-0 items-center gap-1.5", layout === "field" && "ml-auto")}>
            <OptionLead option={current} fallback={icon} />
            <span className={cn("truncate", !current && "text-foreground-tertiary")}>{display}</span>
            <ChevronDown aria-hidden className="size-3 text-foreground-quaternary" />
          </span>
        </Button>
      </Tooltip>
      {isDisabled && disabledReason ? <span id={reasonId} className="sr-only">{disabledReason}</span> : null}
      <Popover
        triggerRef={triggerRef}
        isOpen={isOpen && !isDisabled}
        onOpenChange={setOpen}
        aria-label={`Choose ${label.toLowerCase()}`}
        className="p-0"
      >
        {options.length > searchThreshold ? (
          <Autocomplete filter={contains}>
            <SearchField aria-label={`Search ${label.toLowerCase()}`} placeholder="Search…" size="compact" autoFocus className="m-1" />
            {list}
          </Autocomplete>
        ) : list}
      </Popover>
    </span>
  );
}

"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ChevronDown, X } from "lucide-react";
import { useContext, useEffect, useRef, useState, type Ref } from "react";
import {
  Button as AriaButton, ComboBox as AriaComboBox, ComboBoxStateContext, ComboBoxValue, Group, Input, ListBox,
  ListBoxItem, Popover, Tag, TagGroup, TagList, Text, type ComboBoxProps as AriaComboBoxProps, type Key,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlAffordanceVariants, type ControlShape, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { kitLayerStyle, useOverlayPlacement } from "../../lib/overlay";
import { chipDot, chipSurface, chipText, chipTone, thingBody, thingFrame, thingSize } from "../../lib/chip-styles";
import { chipRemoveButton, focusRing } from "../../lib/surface-styles";
import { Badge, type BadgeTone } from "../badge/badge";
import { FieldHelp, FieldLabel, fieldControlVariants, fieldInputClassName, fieldStyles, type FieldChromeProps } from "../field/field";
import { listBoxClassName, listBoxPopoverClassName } from "../select/select";
import { Spinner } from "../spinner/spinner";

/** Searchable option; semantic tones are shared with Badge and DataGrid. */
export interface MultiComboBoxOption {
  id: string;
  label: string;
  tone?: BadgeTone;
  description?: string;
  keywords?: string[];
  isDisabled?: boolean;
  disabledReason?: string;
}

/** Props for a searchable collection of removable selections. */
export interface MultiComboBoxProps extends Omit<AriaComboBoxProps<MultiComboBoxOption, "multiple">,
  "children" | "className" | "style" | "items" | "defaultItems" | "selectionMode" | "value" | "defaultValue" | "onChange" | "onSelectionChange" | "inputValue" | "defaultInputValue" | "onInputChange" | "defaultFilter">, FieldChromeProps {
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Include selected options here to preserve their labels across remote searches. */
  items?: MultiComboBoxOption[];
  /** Controlled selected Keys for the multi combo box; provide it when the application owns this state. */
  selectedKeys?: string[];
  /** Initial uncontrolled selected Keys for the multi combo box; use it when the application does not control subsequent changes. */
  defaultSelectedKeys?: string[];
  /** Receive selection changes from the multi combo box; use it to synchronize controlled state. */
  onSelectionChange?: (keys: string[]) => void;
  /** Controlled input Value for the multi combo box; provide it when the application owns this state. */
  inputValue?: string;
  /** Receive input changes from the multi combo box; use it to synchronize controlled state. */
  onInputChange?: (query: string) => void;
  /** Server search. Stale requests are aborted and ignored, including after unmount. */
  loadOptions?: (query: string, signal: AbortSignal) => Promise<MultiComboBoxOption[]>;
  /** Show the multi combo box loading state; set it while data is being fetched. */
  isLoading?: boolean;
  /** External async error; pair with onRetry when the application owns fetching. */
  loadError?: string;
  /** Handle retry from the multi combo box; provide it when the application needs to respond to that interaction. */
  onRetry?: () => void;
  /** Footer action. The application creates the record and updates the selection. */
  onCreate?: (query: string) => void;
  /** Text for the create control in the multi combo box; customize it for the surrounding action. */
  createLabel?: string;
  /** Hint shown before a value is entered; use it to suggest the expected multi combo box input. */
  placeholder?: string;
  /** Control size for the multi combo box; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the multi combo box; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Frame corners: `control` (default) for forms, `button` to match Buttons in a toolbar, `pill` always round. Keep the last two to a single row: a wrapped selection gets a very round frame. */
  shape?: ControlShape;
  /** Content shown by multi combo box when there are no results; provide it to explain the next step. */
  emptyState?: string;
}

/**
 * Search and select several records, displayed as removable, keyboard-navigable chips.
 * Use for tags, people or linked records, including async searches. Use ComboBox for
 * a single record and CheckboxGroup for a short, permanently visible set of choices.
 *
 * Localize Kit-owned accessible names, actions and announcements with
 * `KitProvider messages` (or nested `KitProvider messages`). Existing
 * label/empty-state props still take precedence. The complete catalog is in
 * `@revido/kit/docs/localization.md`.
 */
export function MultiComboBox({ ref, className, items = [], selectedKeys, defaultSelectedKeys = [], onSelectionChange,
  inputValue, onInputChange, loadOptions, isLoading = false, loadError, onRetry, onCreate, createLabel: createLabelMessageOverride,
  placeholder, size = "md", variant = "default", shape = "control", emptyState: emptyStateMessageOverride, label, description, errorMessage, isDisabled, isReadOnly, disabledKeys, onOpenChange, ...props }: MultiComboBoxProps) {
  const t = useKitMessages();
  const placementProps = useOverlayPlacement();
  const createLabel = createLabelMessageOverride === undefined ? t("Create") : createLabelMessageOverride;
  const emptyState = emptyStateMessageOverride === undefined ? t("No results") : emptyStateMessageOverride;
  const [localKeys, setLocalKeys] = useState(defaultSelectedKeys);
  const [localQuery, setLocalQuery] = useState("");
  const [results, setResults] = useState<MultiComboBoxOption[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const cache = useRef(new Map<string, MultiComboBoxOption>());
  const inputRef = useRef<HTMLInputElement>(null);
  const keys = selectedKeys ?? localKeys;
  const query = inputValue ?? localQuery;
  const locked = isDisabled || isReadOnly;
  useEffect(() => {
    if (!loadOptions || isDisabled) return;
    const controller = new AbortController();
    setPending(true);
    setResults([]);
    setError(undefined);
    Promise.resolve().then(() => loadOptions(query, controller.signal)).then((next) => {
      if (!controller.signal.aborted) setResults(next);
    }, (reason: unknown) => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : t("Could not load options"));
    }).finally(() => { if (!controller.signal.aborted) setPending(false); });
    return () => controller.abort();
  }, [query, loadOptions, attempt, isDisabled]);
  for (const item of [...items, ...results]) cache.current.set(item.id, item);
  const options = loadOptions ? results : items.filter((item) =>
    [item.label, item.description, ...(item.keywords ?? [])].some((text) => text?.toLocaleLowerCase().includes(query.toLocaleLowerCase())));
  const selected = keys.map((id) => cache.current.get(id) ?? { id, label: id });
  const loading = isLoading || pending;
  const failure = loadError ?? error;
  const retry = () => { setAttempt((n) => n + 1); onRetry?.(); };
  function change(next: Key[]) {
    if (locked) return;
    const strings = next.map(String);
    if (strings.length === keys.length && strings.every((key, index) => key === keys[index])) return;
    if (selectedKeys === undefined) setLocalKeys(strings);
    onSelectionChange?.(strings);
    setLocalQuery("");
    onInputChange?.("");
  }
  return <AriaComboBox<MultiComboBoxOption, "multiple"> {...props} ref={ref} selectionMode="multiple"
    data-slot="multi-combobox" className={cn(fieldStyles.root, className)} items={options}
    value={keys} onChange={change} inputValue={query} onInputChange={(next) => { setLocalQuery(next); onInputChange?.(next); }}
    onOpenChange={(open, trigger) => {
      // Both selection and query are controlled at the Aria boundary. Clear the
      // query when closing so Aria's input-change effect cannot reopen the menu.
      if (!open) { setLocalQuery(""); onInputChange?.(""); }
      onOpenChange?.(open, trigger);
    }}
    isDisabled={isDisabled} isReadOnly={isReadOnly} allowsEmptyCollection disabledKeys={[...(disabledKeys ?? []), ...options.filter((item) => item.isDisabled).map((item) => item.id)]}>
    {label ? <FieldLabel>{label}</FieldLabel> : null}
    <Group className={cn(fieldControlVariants({ size, variant, shape }), "h-auto py-px", size === "sm" || size === "compact" ? "min-h-control-height-sm" : size === "lg" ? "min-h-control-height-lg" : "min-h-control-height-md")}>
      {/* Only the chips and the input wrap, so the arrow keeps its place at the end. */}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        {selected.length ? <ComboBoxValue>{() => <TagGroup aria-label={t("Selected values")} onRemove={locked ? undefined : (removed) => change(keys.filter((key) => !removed.has(key)))}>
          <TagList items={selected} className="flex flex-wrap gap-1">
            {(item) => <Tag id={item.id} textValue={item.label} isDisabled={!!locked}
              className={cn(thingFrame, thingSize[size === "sm" || size === "compact" ? "sm" : "md"], chipSurface.ring, focusRing, locked && "opacity-60")}>
              <span className={cn(thingBody, !locked && "pe-1")}>
                {item.tone ? <span aria-hidden className={cn(chipDot, chipTone[item.tone].dot)} /> : null}
                <span className={chipText}>{item.label}</span>
              </span>
              {!locked ? <span className="flex shrink-0 pe-0.75"><AriaButton slot="remove" aria-label={t("Remove")} className={chipRemoveButton}><X aria-hidden /></AriaButton></span> : null}
            </Tag>}
          </TagList>
        </TagGroup>}</ComboBoxValue> : null}
        <Input ref={inputRef} placeholder={placeholder} className={cn(fieldInputClassName, "min-w-(--size-step-16) flex-1")}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !query && keys.length && !locked) {
              event.preventDefault(); change(keys.slice(0, -1));
            }
          }} />
      </div>
      {loading ? <Spinner size="sm" label={t("Loading options")} /> : null}
      <AriaButton aria-label={t("Show options")} className={controlAffordanceVariants({ size, shape })}><ChevronDown aria-hidden /></AriaButton>
    </Group>
    <FieldHelp description={description} errorMessage={errorMessage} />
    {failure ? <LoadFailure message={failure} isDisabled={!!locked} onRetry={retry} /> : null}
    <Popover {...placementProps} offset={4} style={kitLayerStyle} className={listBoxPopoverClassName}>
      <ListBox className={listBoxClassName} renderEmptyState={() => <span className="p-2 text-body text-foreground-tertiary">{loading ? t("Loading…") : failure ? t("Options unavailable") : emptyState}</span>}>
        {(item: MultiComboBoxOption) => <ListBoxItem id={item.id} textValue={item.label} aria-description={item.disabledReason}
          className="flex cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-body outline-none transition-[background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover focus:bg-background-hover pressed:bg-background-active selected:bg-background-selected disabled:cursor-not-allowed disabled:opacity-50">
          <Text slot="label">{item.tone ? <Badge size="sm" tone={item.tone} variant={item.tone.startsWith("category") ? "plain" : undefined}>{item.label}</Badge> : item.label}</Text>
          {item.description || item.disabledReason ? <Text slot="description" className="text-xs text-foreground-tertiary">{[item.description, item.disabledReason].filter(Boolean).join(". ")}</Text> : null}
        </ListBoxItem>}
      </ListBox>
      {failure ? <div className="border-t border-border-subtle p-2"><LoadFailure message={failure} isDisabled={!!locked} onRetry={retry} /></div> : null}
      {onCreate && query.trim() ? <CreateAction query={query.trim()} label={createLabel} isDisabled={!!locked || loading} onCreate={onCreate} /> : null}
    </Popover>
  </AriaComboBox>;
}

function LoadFailure({ message, isDisabled, onRetry }: { message: string; isDisabled: boolean; onRetry: () => void }) {
  const t = useKitMessages();
  return <div role="alert" className="flex items-center gap-2 text-xs text-destructive">{message}
    <AriaButton slot={null} isDisabled={isDisabled} onPress={onRetry}
      className="rounded-button px-1.5 underline outline-none transition-[background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">{t("Retry")}</AriaButton>
  </div>;
}

function CreateAction({ query, label, isDisabled, onCreate }: { query: string; label: string; isDisabled: boolean; onCreate: (query: string) => void }) {
  const state = useContext(ComboBoxStateContext);
  return <AriaButton slot={null} isDisabled={isDisabled} onPress={() => { state?.close(); onCreate(query); }}
    className="w-full border-t border-border-subtle p-2 text-start text-body text-primary-text outline-none transition-[background-color] duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">{label} “{query}”</AriaButton>;
}

"use client";

import { useContext, useEffect, useId, useMemo, useReducer, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { mergeProps, mergeRefs, useDrop, useFilter, useLocale } from "react-aria";
import {
  ComboBox as AriaComboBox, ComboBoxStateContext, Input, ListBox, Popover, TagGroup, TagList, Text, type Key,
} from "react-aria-components";
import { useAfterPress } from "../../hooks/use-after-press";
import { useTokenDraft } from "../../hooks/use-token-draft";
import { cn } from "../../lib/cn";
import { controlMultilineVariants, touchText } from "../../lib/control-styles";
import { kitLayerStyle, useOverlayPlacement } from "../../lib/overlay";
import { useClipboard } from "../../lib/use-clipboard";
import { useKitMessages } from "../../providers/kit-messages";
import { FieldLabel, fieldStyles } from "../field/field";
import { Menu, MenuItem, MenuSection, MenuSeparator } from "../menu/menu";
import { LoadFailure } from "../../lib/load-failure";
import type { Option } from "../option/option";
import { optionMatches, optionRank } from "../../lib/option-filter";
import { useRemoteOptions } from "../../lib/use-remote-options";
import { renderSelectItems } from "../select/select";
import { listBoxClassName, listBoxPopoverClassName } from "../../lib/list-box-styles";
import { Spinner } from "../spinner/spinner";
import { AnchoredTooltip } from "../tooltip/tooltip";
import { RecipientChip } from "./recipient-chip";
import {
  formatRecipient, isEmailAddress, isFinishedEntry, mergeRecipients, parseRecipients, pastedEntries, recipientKey, recipientName, type Recipient,
} from "./recipients";

/** Enough to choose from; typing one more letter narrows a longer list. */
const MAX_SUGGESTIONS = 50;
const CHIP = '[data-slot="recipient-field-chip"]';
const NO_SELECTION: Key[] = [];

/** What the lines of one address field share with their chips. */
export interface RecipientLineProps {
  inputRef?: Ref<HTMLInputElement>;
  value: Recipient[];
  onChange: (value: Recipient[]) => void;
  suggestions?: Recipient[];
  onSearch?: (text: string, signal: AbortSignal) => Recipient[] | Promise<Recipient[]>;
  variant?: "field" | "plain";
  label?: ReactNode;
  "aria-label"?: string;
  description?: ReactNode;
  errorMessage?: string;
  placeholder?: string;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  /** How many more recipients fit, and the maximum to name in the message. */
  room?: number;
  max?: number;
  /** Form name; one entry per address. */
  name?: string;
  /** The line that already has this address. */
  fieldOf?: (key: string) => string | undefined;
  /** Other lines a chip can move to. */
  moves?: { id: string; label: string; onMove: (index: number) => void }[];
  /** Dragging chips between lines: the data type of this line, the types it takes, and the move itself. */
  drag?: { type: string; accepts: string[]; field: string; onDrop: (type: string, index: number) => Recipient | undefined };
  /** Controls at the end of the first row. */
  end?: ReactNode;
  className?: string;
}

/**
 * One line of recipient chips with its text input. RecipientField is this line with a label; RecipientFields puts three
 * of them together.
 * @internal
 */
export function RecipientLine({
  inputRef: forwardedInputRef, value, onChange, suggestions, onSearch, variant = "field", label, "aria-label": ariaLabel, description, errorMessage,
  placeholder, isDisabled, isReadOnly, isRequired, room = Infinity, max, name, fieldOf, moves = [], drag, end, className,
}: RecipientLineProps) {
  const t = useKitMessages();
  const { direction } = useLocale();
  const { contains, startsWith } = useFilter({ sensitivity: "base" });
  const placementProps = useOverlayPlacement();
  const { copy } = useClipboard();
  const id = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRefs = useMemo(() => mergeRefs(inputRef, forwardedInputRef ?? null), [forwardedInputRef]);
  const plain = variant === "plain";
  const locked = !!(isDisabled || isReadOnly);

  /** The chip whose text is in the input. It stays in the value until the new text is there. */
  const [editing, setEditing] = useState<{ index: number; original: Recipient } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [menuIndex, setMenuIndex] = useState<number | null>(null);
  const [hint, setHint] = useState<HTMLElement | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pointer = useRef("");
  // Where focus goes once the value and the menu have changed: a chip, or the input behind the last one.
  const nextFocus = useRef<number | null>(null);
  const [settling, settle] = useReducer((count: number) => count + 1, 0);

  // Compared by what it says: an app may build its recipients again on every render.
  const editedIndex = editing && isSameRecipient(value[editing.index], editing.original) ? editing.index : -1;
  const others = editedIndex < 0 ? value : value.filter((_, index) => index !== editedIndex);

  /** A repeated message gets another text, or a screen reader stays silent. */
  const announce = (message: string) => setAnnouncement((last) => (last === message ? `${message}\u00a0` : message));

  function add(incoming: Recipient[]): string {
    const { next, added, duplicates, overflow } = mergeRecipients(others, incoming, {
      at: editedIndex < 0 ? undefined : editedIndex,
      room: editedIndex < 0 ? room : room + 1,
      fieldOf,
    });
    const messages: string[] = [];
    if (added.length === 1) messages.push(t(isEmailAddress(added[0]!.email) ? "{name} added" : "{name} added, not a valid address", { name: recipientName(added[0]!) }));
    else if (added.length) messages.push(t("{count} recipients added", { count: added.length }));
    const problems: string[] = [];
    if (duplicates.length === 1) {
      const { recipient: { email: address }, field } = duplicates[0]!;
      problems.push(field === undefined ? t("{address} is already added", { address }) : t("{address} is already in {field}", { address, field }));
    } else if (duplicates.length) problems.push(t("{count} addresses were already added", { count: duplicates.length }));
    if (overflow.length) problems.push(t("You can add up to {count} recipients", { count: max ?? value.length }));
    // Text past the maximum goes back to the input, so an edited chip keeps its place too.
    if (editedIndex >= 0 && !added.length && overflow.length) return overflow.map(formatRecipient).join(", ");
    setEditing(null);
    setNotice(problems.join(". ") || null);
    if (messages.length || problems.length) announce([...messages, ...problems].join(". "));
    if (added.length || editedIndex >= 0) onChange(next);
    return overflow.map(formatRecipient).join(", ");
  }

  function commitText(text: string): string {
    const typed = parseRecipients(text);
    if (editedIndex >= 0 && !typed.length) {
      finishEmptyEdit();
      return "";
    }
    if (editedIndex >= 0 && text.trim() === formatRecipient(value[editedIndex]!)) {
      setEditing(null);
      return "";
    }
    const known = new Map(suggested.map((person) => [recipientKey(person), person]));
    if (editing) known.set(recipientKey(editing.original), editing.original);
    return add(typed.map((person) => {
      const match = known.get(recipientKey(person));
      // The typed name wins; the app's record adds what is missing: name, photo and id.
      if (!match) return person;
      if (match !== editing?.original) return person.name ? { ...match, name: person.name } : match;
      const { name: _removed, ...rest } = match;
      return { ...rest, ...person };
    }));
  }

  const { draft, setDraft, commit, onTextChange, onKeyDown, onPaste, onBlur } = useTokenDraft({
    onCommit: commitText,
    isFinished: isFinishedEntry,
    readPaste: pastedEntries,
    onBackspace: () => {
      if (locked) return;
      if (editedIndex >= 0) finishEmptyEdit();
      else focusChip(value.length - 1);
    },
  });

  const afterPress = useAfterPress();

  const query = draft.trim();
  const latestSearch = useRef(onSearch);
  latestSearch.current = onSearch;
  const search = useMemo(() => (onSearch ? (text: string, signal: AbortSignal) => latestSearch.current!(text, signal) : undefined), [!onSearch]);
  const remote = useRemoteOptions(search, query, locked || !query);
  const suggested = useMemo(() => [...(suggestions ?? []), ...(search ? remote.results : [])], [suggestions, search, remote.results]);
  const options = useMemo(() => {
    if (!query) return [];
    const taken = new Set(others.map(recipientKey));
    const found = new Map<string, Option>();
    const fromServer = new Set(search ? remote.results : []);
    for (const person of suggested) {
      const key = recipientKey(person);
      if (taken.has(key) || found.has(key) || fieldOf?.(key) !== undefined) continue;
      const title = recipientName(person);
      const option: Option = { id: key, label: title, description: title === person.email ? undefined : person.email, keywords: [person.email], leading: { kind: "avatar", name: title, src: person.avatarSrc } };
      // The server already decided what fits the text.
      if (fromServer.has(person) || optionMatches(option, query, contains)) found.set(key, option);
    }
    return [...found.values()]
      .map((option, index) => ({ option, index, rank: optionRank(option, query, startsWith) }))
      .sort((a, b) => a.rank - b.rank || a.index - b.index)
      .slice(0, MAX_SUGGESTIONS)
      .map(({ option }) => option);
  }, [query, suggested, others, fieldOf, contains, startsWith, search, remote.results]);

  function pick(key: Key | undefined) {
    const person = suggested.find((candidate) => recipientKey(candidate) === key);
    if (person) setDraft(add([person]));
  }

  function chips(): HTMLElement[] {
    return [...(frameRef.current?.querySelectorAll<HTMLElement>(CHIP) ?? [])];
  }
  function focusChip(index: number) {
    (chips()[index] ?? inputRef.current)?.focus();
  }
  const settledBy = useRef(0);
  useEffect(() => {
    if (nextFocus.current === null || menuIndex !== null) return;
    const toInput = nextFocus.current >= items.length;
    // React Aria shows a changed list of chips one render later, so a chip has to wait; a few renders at most. The
    // input must not wait: the focus of a chip that disappears would go to the chip next to it.
    if (!toInput && chips().length !== items.length && settling < settledBy.current + 5) return settle();
    settledBy.current = settling;
    const index = nextFocus.current;
    nextFocus.current = null;
    if (toInput) inputRef.current?.focus();
    else focusChip(index);
  });

  // A tall list scrolls inside the field: the input, behind the last chip, stays in view.
  const count = useRef(value.length);
  useEffect(() => {
    if (value.length > count.current && editedIndex < 0 && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    count.current = value.length;
  }, [value.length, editedIndex]);

  function remove(index: number) {
    const recipient = value[index];
    if (!recipient || locked) return;
    nextFocus.current = index;
    setHint(null);
    setNotice(null);
    announce(t("{name} removed", { name: recipientName(recipient) }));
    onChange(value.filter((_, position) => position !== index));
  }
  function edit(index: number) {
    const original = value[index];
    if (!original || locked) return;
    // Text that is still in the input becomes a chip first; it goes after the others, so the index stays right.
    if (draft.trim()) return void commit();
    setHint(null);
    setNotice(null);
    setEditing({ index, original });
    setDraft(formatRecipient(original));
    nextFocus.current = Infinity;
  }
  function finishEmptyEdit() {
    if (editedIndex < 0) return;
    announce(t("{name} removed", { name: recipientName(value[editedIndex]!) }));
    setEditing(null);
    onChange(others);
  }
  function openMenu(index: number) {
    if (isDisabled || index < 0) return;
    setHint(null);
    setMenuIndex(index);
  }

  const chipOf = (target: EventTarget) => (target instanceof Element ? target.closest<HTMLElement>(CHIP) : null);

  /** Keys on a chip. React Aria's TagGroup moves between chips and removes them; this adds the way out and the actions. */
  function onChipKeyDown(event: KeyboardEvent<HTMLElement>) {
    const chip = chipOf(event.target);
    if (!chip) return;
    const pressed = event["key"];
    const all = chips();
    const index = all.indexOf(chip);
    const previous = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
    const next = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
    if (event.ctrlKey || event.metaKey) return;
    if (pressed === next && index === all.length - 1) inputRef.current?.focus();
    else if (pressed === previous && index === 0) { /* No wrapping: the first chip is the start. */ }
    // A held key takes one chip at most.
    else if ((pressed === "Backspace" || pressed === "Delete") && event.repeat) { /* Swallowed. */ }
    else if (pressed === "Enter" || pressed === "F2") edit(toIndex(index));
    else if (pressed === " " || pressed === "ContextMenu" || (pressed === "F10" && event.shiftKey) || (pressed === "ArrowDown" && event.altKey)) openMenu(toIndex(index));
    // A letter belongs to the next address: the input gets it, because focus moves before the browser inserts it.
    else if (pressed.length === 1 && !event.altKey && !locked) {
      event.stopPropagation();
      inputRef.current?.focus();
      return;
    } else {
      if (pressed === "Escape") setHint(null);
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }
  /** Position of a visible chip in the value; the chip being edited is not visible. */
  const toIndex = (visible: number) => (editedIndex >= 0 && visible >= editedIndex ? visible + 1 : visible);

  function showHint(chip: HTMLElement | null, delay: number) {
    clearTimeout(hintTimer.current);
    if (delay) hintTimer.current = setTimeout(() => setHint(chip), delay);
    else setHint(chip);
  }

  const invalid = others.filter(({ email }) => !isEmailAddress(email));
  const invalidMessage = invalid.length === 1
    ? t("“{address}” is not a valid email address", { address: invalid[0]!.email })
    : invalid.length ? t("{count} addresses are not valid", { count: invalid.length }) : undefined;
  // Text that did not fit is still waiting in the input, so the form is not finished.
  const overLimit = notice && query && room <= 0 ? notice : undefined;
  const error = errorMessage ?? overLimit ?? invalidMessage;
  const keys = useMemo(() => chipKeys(value), [value]);
  const items = value.map((recipient, index) => ({ id: keys[index]!, recipient, index })).filter(({ index }) => index !== editedIndex);
  const hinted = hint ? value[toIndex(chips().indexOf(hint))] : undefined;
  const menuFor = menuIndex === null ? undefined : value[menuIndex];

  const { dropProps, isDropTarget } = useDrop({
    ref: frameRef,
    isDisabled: !drag || locked,
    getDropOperation: (types) => (drag?.accepts.some((type) => types.has(type)) ? "move" : "cancel"),
    onDrop: async ({ items: dropped }) => {
      for (const item of dropped) {
        const type = item.kind === "text" ? drag?.accepts.find((candidate) => item.types.has(candidate)) : undefined;
        const person = item.kind === "text" && type ? drag!.onDrop(type, Number(await item.getText(type))) : undefined;
        if (person) announce(t("{name} moved to {field}", { name: recipientName(person), field: drag!.field }));
      }
    },
  });

  const chipList = items.length ? (
    <TagGroup
      aria-label={t("Recipients")}
      className="contents"
      onRemove={locked ? undefined : (removed) => remove(value.findIndex((_, index) => removed.has(keys[index]!)))}
    >
      <TagList items={items} dependencies={[editedIndex, isDisabled, isReadOnly, drag?.type]} className="contents">
        {({ id, recipient, index }) => (
          <RecipientChip
            id={id}
            recipient={recipient}
            isDisabled={isDisabled}
            isRemovable={!locked}
            drag={drag && !locked ? { type: drag.type, index } : undefined}
            // A chip as wide as the row leaves room for the caret behind it.
            className={cn("max-w-[calc(100%_-_var(--spacing)*2)]", editedIndex >= 0 && index > editedIndex && "order-2")}
            onDoubleClick={() => edit(index)}
            onContextMenu={(event) => {
              event.preventDefault();
              openMenu(index);
            }}
          />
        )}
      </TagList>
      {locked ? null : <Text slot="description" className="sr-only">{t("Press Enter to edit, or Space for more actions")}</Text>}
    </TagGroup>
  ) : null;

  const rowPadding = plain ? "pt-1.5 pb-1.25" : "p-0.5";
  const helpText = notice && notice !== error ? notice : error ? undefined : description;
  const describedBy = [error && `${id}-error`, helpText && `${id}-help`].filter(Boolean).join(" ") || undefined;

  const control = (
    <div
      {...mergeProps(drag ? dropProps : {}, { onDragStart: () => showHint(null, 0) })}
      ref={frameRef}
      data-slot="recipient-field-control"
      data-disabled={isDisabled ? "" : undefined}
      data-readonly={isReadOnly ? "" : undefined}
      onKeyDownCapture={onChipKeyDown}
      onPointerDownCapture={(event) => { pointer.current = event.pointerType; }}
      onMouseDown={(event) => {
        // The empty part of the frame is the input too.
        if (event.target instanceof Element && event.target.closest(`button, input, ${CHIP}`)) return;
        event.preventDefault();
        inputRef.current?.focus();
      }}
      onClick={(event) => {
        // A mouse has right-click and double click. A finger, or a screen reader's press, has only this.
        const chip = chipOf(event.target);
        if (chip && pointer.current !== "mouse" && !(event.target as Element).closest("button")) openMenu(toIndex(chips().indexOf(chip)));
        pointer.current = "";
      }}
      onMouseOver={(event) => {
        const chip = chipOf(event.target);
        if (chip !== hint) showHint(chip, chip ? 500 : 0);
      }}
      onMouseLeave={() => showHint(null, 0)}
      onFocusCapture={(event) => {
        const chip = chipOf(event.target);
        showHint(chip?.matches(":focus-visible") ? chip : null, 0);
      }}
      onBlurCapture={() => showHint(null, 0)}
      className={cn(
        plain ? "text-body" : cn(controlMultilineVariants(), error && "border-destructive"),
        "flex min-w-0 flex-1 items-start gap-1.5",
        !plain && "p-0",
        plain && isDisabled && "opacity-50",
        isDropTarget && "rounded-control bg-background-selected",
      )}
    >
      {/* The padding keeps the edge and the focus ring of a chip as wide as the row inside the part that scrolls. */}
      <div ref={scrollRef} className={cn("flex max-h-(--size-step-48) min-w-0 flex-1 flex-wrap items-center gap-1 overflow-y-auto scrollbar-subtle", rowPadding, "px-0.5")}>
        {chipList}
        {/* Apart from the chips: React Aria would read those as options of the list. */}
        <AriaComboBox<Option, "multiple">
          className="contents"
          id={id}
          aria-labelledby={label ? `${id}-label` : undefined}
          aria-label={label ? undefined : ariaLabel}
          aria-describedby={describedBy}
          // Each option is an action that adds a chip; the chips themselves are the selection.
          selectionMode="multiple"
          value={NO_SELECTION}
          onChange={(selected) => pick(selected[0])}
          items={options}
          inputValue={draft}
          onInputChange={onTextChange}
          allowsCustomValue
          isDisabled={isDisabled}
          isReadOnly={isReadOnly}
          isRequired={isRequired && !value.length}
          isInvalid={!!error}
          onBlur={(event) => {
            if (editing && !draft.trim() && event.target.ownerDocument.activeElement !== event.target) afterPress(finishEmptyEdit);
            onBlur(event);
          }}
        >
          <RecipientInput
            inputRef={inputRefs}
            hasOptions={options.length > 0}
            placeholder={value.length ? undefined : placeholder}
            onKeyDown={onKeyDown}
            onPaste={locked ? undefined : onPaste}
            onStart={() => focusChip(items.length - 1)}
            onCancel={editing ? () => {
              setEditing(null);
              setDraft("");
              nextFocus.current = editing.index;
            } : undefined}
            className={cn("h-(--size-step-7) flex-1 bg-transparent text-inherit outline-none placeholder:text-foreground-tertiary disabled:cursor-not-allowed", touchText, !plain && (!items.length ? "px-2" : draft && "pe-2"), draft ? "min-w-(--size-step-32)" : "min-w-px", editedIndex >= 0 && "order-1",
              // spacing-exception: takes back the gap and its own 1px, so an empty input never starts a row after a row
              // that the chips fill. The indent keeps the caret and the text off the last chip.
              items.length > 0 && !draft && "[margin-inline-start:calc(-1px_-_var(--spacing))] indent-[calc(1px_+_var(--spacing))]")}
          />
          <Popover {...placementProps} offset={4} triggerRef={frameRef} style={kitLayerStyle} className={listBoxPopoverClassName}>
            {/* No tick boxes: a choice becomes a chip and leaves the list. */}
            <ListBox<Option> className={cn(listBoxClassName, "[&_[data-slot=option-selection]]:hidden")}>{renderSelectItems}</ListBox>
          </Popover>
        </AriaComboBox>
      </div>
      {remote.isPending && query ? <EndOfRow className={rowPadding}><Spinner size="sm" label={t("Loading options")} className="text-foreground-tertiary" /></EndOfRow> : null}
      {end ? <EndOfRow className={rowPadding}>{end}</EndOfRow> : null}
    </div>
  );

  const help = (
    <>
      {remote.error && query ? <LoadFailure message={remote.error} isDisabled={locked} onRetry={remote.retry} /> : null}
      {helpText ? <p id={`${id}-help`} data-slot="recipient-field-help" className={cn("m-0", fieldStyles.description)}>{helpText}</p> : null}
      {error ? <p id={`${id}-error`} data-slot="recipient-field-error" className={cn("m-0", fieldStyles.error)}>{error}</p> : null}
    </>
  );

  return (
    <div
      data-slot="recipient-field"
      data-disabled={isDisabled ? "" : undefined}
      data-required={isRequired ? "" : undefined}
      data-invalid={error ? "" : undefined}
      className={cn(plain ? "group/field flex min-w-0 items-start gap-2 border-b border-border-subtle" : fieldStyles.root, className)}
    >
      {label ? (
        <FieldLabel id={`${id}-label`} htmlFor={id} className={plain ? cn(ROW, rowPadding, "min-w-(--size-step-8) text-body font-normal text-foreground-tertiary") : undefined}>
          {label}
        </FieldLabel>
      ) : null}
      {plain ? <div className="flex min-w-0 flex-1 flex-col">{control}<div className="flex flex-col gap-1 pb-1.5 empty:hidden">{help}</div></div> : <>{control}{help}</>}
      <span role="status" className="sr-only">{announcement}</span>
      {name ? value.concat(query && !editing ? parseRecipients(draft) : []).map((recipient, index) => <input key={index} type="hidden" name={name} value={recipient.email} disabled={isDisabled} />) : null}
      {hint && hinted ? <AnchoredTooltip anchor={hint} onClose={() => setHint(null)}>{formatRecipient(hinted)}</AnchoredTooltip> : null}
      {menuFor && menuIndex !== null ? (
        <Menu
          aria-label={t("Actions for {name}", { name: recipientName(menuFor) })}
          triggerRef={{ current: chips()[items.findIndex(({ index }) => index === menuIndex)] ?? null }}
          isOpen
          onOpenChange={(open) => {
            if (!open) setMenuIndex(null);
          }}
          onClose={() => setMenuIndex(null)}
          autoFocus="first"
          onAction={(action) => {
            const index = menuIndex;
            if (action === "edit") edit(index);
            else if (action === "copy") void copy(menuFor.email);
            else if (action === "remove") remove(index);
            else {
              const move = moves.find((other) => other.id === action);
              if (!move) return;
              nextFocus.current = index;
              announce(t("{name} moved to {field}", { name: recipientName(menuFor), field: move.label }));
              move.onMove(index);
            }
          }}
        >
          <MenuSection title={menuFor.email}>
            {locked ? null : <MenuItem id="edit">{t("Edit")}</MenuItem>}
            <MenuItem id="copy">{t("Copy address")}</MenuItem>
            {locked ? null : moves.map((other) => <MenuItem key={other.id} id={other.id}>{t("Move to {field}", { field: other.label })}</MenuItem>)}
          </MenuSection>
          {locked ? null : <MenuSeparator />}
          {locked ? null : <MenuSection><MenuItem id="remove" tone="danger">{t("Remove")}</MenuItem></MenuSection>}
        </Menu>
      ) : null}
    </div>
  );
}

/** The height of one row of chips, whatever is in it. */
const ROW = "box-content flex h-(--size-step-7) shrink-0 items-center";

function EndOfRow({ className, children }: { className: string; children: ReactNode }) {
  return <div className={cn(ROW, className)}>{children}</div>;
}

const isAddressText = (text: string) => parseRecipients(text).every(({ email }) => isEmailAddress(email));

const isSameRecipient = (one: Recipient | undefined, other: Recipient) => !!one && one.email === other.email && one.name === other.name;

/** Addresses are unique in the field, but an app can pass the same one twice: both stay visible. */
function chipKeys(value: Recipient[]): string[] {
  const seen = new Map<string, number>();
  return value.map((recipient) => {
    const key = recipientKey(recipient);
    const count = seen.get(key) ?? 0;
    seen.set(key, count + 1);
    return count ? `${key} ${count}` : key;
  });
}

interface RecipientInputProps {
  inputRef: Ref<HTMLInputElement>;
  /** Whether there are suggestions for the text. */
  hasOptions: boolean;
  placeholder?: string;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onPaste?: (event: ClipboardEvent<HTMLInputElement>) => void;
  /** The arrow key towards the chips, at the start of the text. */
  onStart: () => void;
  /** Escape while a chip is edited. */
  onCancel?: () => void;
  className: string;
}

/** The input inside the combo box: its keys run before React Aria's, which know nothing of chips. */
function RecipientInput({ inputRef, hasOptions, placeholder, onKeyDown, onPaste, onStart, onCancel, className }: RecipientInputProps) {
  // Null while React Aria collects the options: it renders the children of the combo box a second time for that.
  const state = useContext(ComboBoxStateContext);
  const { direction } = useLocale();
  const text = state?.inputValue;
  const isFocused = state?.isFocused;

  // React Aria opens the list when the text changes, but suggestions for new text come a render or a search later.
  // Escape changes none of these, so a closed list stays closed until the next letter.
  useEffect(() => {
    if (state && hasOptions && isFocused && text && !state.isOpen) state.open(null, "input");
  }, [hasOptions, isFocused, text]);

  function onKeyDownCapture(event: KeyboardEvent<HTMLInputElement>) {
    if (!state) return;
    const pressed = event["key"];
    const { selectionStart, selectionEnd, readOnly } = event.currentTarget;
    const stop = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (event.nativeEvent.isComposing || event.keyCode === 229) return event.stopPropagation();
    if (pressed === (direction === "rtl" ? "ArrowRight" : "ArrowLeft") && selectionStart === 0 && selectionEnd === 0 && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
      stop();
      return onStart();
    }
    if (readOnly) return;
    if ((pressed === "Enter" || pressed === "Tab") && !event.shiftKey && !event.ctrlKey && !event.metaKey && state.isOpen) {
      const { selectionManager, collection, inputValue } = state;
      // The highlighted suggestion, or the best one for text that is not an address itself.
      const key = selectionManager.focusedKey ?? (inputValue.trim() && !isAddressText(inputValue) ? collection.getFirstKey() : null);
      if (key != null) {
        stop();
        return selectionManager.select(key);
      }
    }
    if (pressed === "Escape" && (state.isOpen || onCancel)) {
      stop();
      return state.isOpen ? state.close() : onCancel?.();
    }
    // Nothing to choose from: an empty list must not open.
    if ((pressed === "ArrowDown" || pressed === "ArrowUp") && !hasOptions) return event.stopPropagation();
    onKeyDown(event);
    if (event.isDefaultPrevented()) event.stopPropagation();
  }

  return (
    <Input ref={inputRef} type="text" inputMode="email" autoCapitalize="off" enterKeyHint="done" placeholder={placeholder} onKeyDownCapture={onKeyDownCapture} onPaste={onPaste} className={className} />
  );
}

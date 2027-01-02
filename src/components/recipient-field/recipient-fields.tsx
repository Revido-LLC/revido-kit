"use client";

import { useCallback, useEffect, useId, useRef, useState, type FocusEvent, type ReactNode, type Ref, type ReactElement } from "react";
import { flushSync } from "react-dom";
import type { Complete, NeedsHandler } from "../../lib/complete-props";
import { useAfterPress } from "../../hooks/use-after-press";
import { useControllableState } from "../../hooks/use-controllable-state";
import { cn } from "../../lib/cn";
import { controlMultilineVariants } from "../../lib/control-styles";
import { focusRing } from "../../lib/surface-styles";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { FieldDescription, fieldStyles } from "../field/field";
import type { RecipientFieldBaseProps } from "./recipient-field";
import { RecipientLine } from "./recipient-line";
import { isEmailAddress, recipientKey, recipientName, type Recipient } from "./recipients";

/** The people of a message. */
export type RecipientFieldsValue = { to: Recipient[]; cc?: Recipient[]; bcc?: Recipient[] };

const LINES = ["to", "cc", "bcc"] as const;
type Line = (typeof LINES)[number];
const EMPTY: RecipientFieldsValue = { to: [] };
/** Names in the folded line; one name more is shown instead of "and 1 more". */
const FOLDED_NAMES = 2;

export interface RecipientFieldsProps extends RecipientFieldBaseProps {
  /** Ref to the group. */
  ref?: Ref<HTMLDivElement>;
  /** People per line. */
  value?: RecipientFieldsValue;
  /** First people when uncontrolled. */
  defaultValue?: RecipientFieldsValue;
  /** Called with all three lines. */
  onChange?: (value: Required<RecipientFieldsValue>) => void;
  /** Folds to one line such as "Mark, Lisa and 3 more" while not in use. */
  isCollapsible?: boolean;
  /** Name of the group. @default "Recipients" */
  "aria-label"?: string;
}

/**
 * To, Cc and Bcc of a message. Cc and Bcc wait as quiet buttons at the end of the To line, open with the focus in them,
 * and fold away when they are still empty on leaving. A line with people in it always shows. One address can be in one
 * line only, and the menu of a chip (right-click, Space or a tap) moves it to another line.
 *
 * With `isCollapsible` the lines fold to one while the focus is elsewhere. It always says how many people are in Bcc,
 * and it stays open while an address needs correcting. `maxRecipients` counts all lines together; in a form each line
 * is sent as `name.to`, `name.cc` and `name.bcc`.
 *
 * Use `variant="plain"` in the header of a composer. For a single list use RecipientField.
 */
export function RecipientFields<P extends RecipientFieldsProps>(props: Complete<P, RecipientFieldsProps, NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement | null;
export function RecipientFields({
  ref, value: controlled, defaultValue = EMPTY, onChange, variant = "field", isCollapsible, maxRecipients, name, placeholder, isDisabled, isReadOnly, isRequired, hideRequiredMark,
  description, errorMessage, suggestions, onSearch, className, "aria-label": ariaLabel,
}: RecipientFieldsProps) {
  const t = useKitMessages();
  const [people, setPeople] = useControllableState<RecipientFieldsValue>({ value: controlled, defaultValue, onChange: (next) => onChange?.(next as Required<RecipientFieldsValue>) });
  const value: Required<RecipientFieldsValue> = { to: people.to, cc: people.cc ?? [], bcc: people.bcc ?? [] };
  const labels: Record<Line, string> = { to: t("To"), cc: t("Cc"), bcc: t("Bcc") };
  const [opened, setOpened] = useState<ReadonlySet<Line>>(new Set());
  const id = useId().toLowerCase();
  const [isActive, setActive] = useState(false);
  const inputs = useRef<Partial<Record<Line, HTMLInputElement | null>>>({});
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hasLeft = useRef(false);
  const afterPress = useAfterPress();
  const plain = variant === "plain";
  const dragType = (line: Line) => `kit-recipient-${id}-${line}`;
  const locked = isDisabled || isReadOnly;
  const total = LINES.reduce((count, line) => count + value[line].length, 0);
  const isVisible = (line: Line) => line === "to" || value[line].length > 0 || opened.has(line);
  const hidden = locked ? [] : LINES.filter((line) => !isVisible(line));
  const isFolded = !!isCollapsible && !isActive && !isDisabled && total > 0 && !errorMessage && LINES.every((line) => value[line].every(({ email }) => isEmailAddress(email)));

  useEffect(() => () => clearTimeout(leaving.current), []);

  function open(line: Line) {
    // Render first: phones only show the keyboard for a focus inside the tap itself.
    flushSync(() => {
      setActive(true);
      setOpened((lines) => new Set(lines).add(line));
    });
    inputs.current[line]?.focus();
  }

  function onFocus(line?: Line) {
    hasLeft.current = false;
    clearTimeout(leaving.current);
    setActive(true);
    // The line in use stays when its last chip goes.
    if (line && !opened.has(line)) setOpened((lines) => new Set(lines).add(line));
  }
  // Focus events also come from menus and suggestions, which live elsewhere in the page but belong to the group.
  function onBlur(event: FocusEvent<HTMLElement>) {
    if (event.target.ownerDocument.activeElement === event.target) return;
    clearTimeout(leaving.current);
    hasLeft.current = true;
    leaving.current = setTimeout(() => afterPress(() => {
      if (!hasLeft.current) return;
      // Text that did not fit still waits in its line, so that line and the group stay open.
      const waiting = LINES.filter((line) => inputs.current[line]?.value.trim());
      setActive(waiting.length > 0);
      setOpened(new Set(waiting));
    }), 0);
  }

  const change = (line: Line, next: Recipient[]) => setPeople({ ...value, [line]: next });
  function move(from: Line, to: Line, index: number) {
    const person = value[from][index];
    if (!person) return undefined;
    setPeople({ ...value, [from]: value[from].filter((_, position) => position !== index), [to]: [...value[to], person] });
    return person;
  }

  const setInput = {
    to: useCallback((input: HTMLInputElement | null) => { inputs.current.to = input; }, []),
    cc: useCallback((input: HTMLInputElement | null) => { inputs.current.cc = input; }, []),
    bcc: useCallback((input: HTMLInputElement | null) => { inputs.current.bcc = input; }, []),
  };

  const addButtons = hidden.length ? (
    <div className="flex shrink-0 items-center gap-1">
      {hidden.map((line) => (
        <Button key={line} variant="quiet" size="xs" aria-label={t("Add {field}", { field: labels[line] })} onClick={() => open(line)}>{labels[line]}</Button>
      ))}
    </div>
  ) : undefined;

  return (
    <div
      ref={ref}
      role="group"
      aria-label={ariaLabel ?? t("Recipients")}
      data-slot="recipient-fields"
      // The folded line opens on its click. Focus comes before that, and would take the button away from under it.
      onFocus={isFolded ? undefined : () => onFocus()}
      onBlur={onBlur}
      className={cn("flex min-w-0 flex-col", !plain && "gap-3", className)}
    >
      {isFolded ? (
        <FoldedLine value={value} labels={labels} plain={plain} name={name} end={addButtons} onOpen={() => open(value.to.length ? "to" : value.cc.length ? "cc" : "bcc")} />
      ) : LINES.filter(isVisible).map((line) => (
        <div key={line} className="contents" onFocus={() => onFocus(line)}>
          <RecipientLine
            inputRef={setInput[line]}
            label={labels[line]}
            variant={variant}
            value={value[line]}
            onChange={(next) => change(line, next)}
            suggestions={suggestions}
            onSearch={onSearch}
            placeholder={line === "to" ? placeholder : undefined}
            errorMessage={line === "to" ? errorMessage : undefined}
            isDisabled={isDisabled}
            isReadOnly={isReadOnly}
            isRequired={line === "to" && isRequired}
            hideRequiredMark={hideRequiredMark}
            max={maxRecipients}
            room={maxRecipients === undefined ? undefined : maxRecipients - total}
            name={name && `${name}.${line}`}
            fieldOf={(key) => {
              const other = LINES.find((candidate) => candidate !== line && value[candidate].some((person) => recipientKey(person) === key));
              return other && labels[other];
            }}
            moves={LINES.filter((other) => other !== line).map((other) => ({ id: other, label: labels[other], onMove: (index) => void move(line, other, index) }))}
            drag={{
              type: dragType(line),
              accepts: LINES.filter((other) => other !== line).map(dragType),
              field: labels[line],
              onDrop: (type, index) => move(LINES.find((other) => dragType(other) === type)!, line, index),
            }}
            end={line === "to" ? addButtons : undefined}
          />
        </div>
      ))}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </div>
  );
}

/** Everyone in one line. Bcc is counted apart, so nobody forgets that hidden recipients exist. Cc and Bcc stay in reach. */
function FoldedLine({ value, labels, plain, name, end, onOpen }: {
  value: Required<RecipientFieldsValue>;
  labels: Record<Line, string>;
  plain: boolean;
  name?: string;
  end?: ReactNode;
  onOpen: () => void;
}) {
  const t = useKitMessages();
  const visible = [...value.to, ...value.cc];
  const shown = visible.length > FOLDED_NAMES + 1 ? visible.slice(0, FOLDED_NAMES) : visible;
  const rest = visible.length - shown.length;
  // First names, as in a mail list; the start of an address for people without a name.
  const names = shown.map((person) => {
    const full = recipientName(person);
    return full === person.email ? full.split("@")[0]! : full.split(/\s+/)[0]!.replace(/,$/, "");
  });
  const bcc = value.bcc.length;
  const line = (
    <button
      type="button"
      aria-expanded={false}
      data-slot="recipient-fields-folded"
      onClick={onOpen}
      className={cn(
        "flex min-w-0 cursor-pointer items-center gap-1 text-start text-body text-foreground",
        "h-(--size-step-7) flex-1 rounded-sm",
        plain ? focusRing : "px-2 outline-none",
      )}
    >
      {names.length ? <span className="min-w-0 truncate">{names.join(", ")}</span> : null}{" "}
      {rest ? <span className="shrink-0">{t("and {count} more", { count: rest })}</span> : null}{" "}
      {bcc ? <span className="shrink-0 text-foreground-tertiary">{names.length ? "· " : ""}{t("{count} in Bcc", { count: bcc })}</span> : null}
    </button>
  );
  const label = visible.length ? labels.to : labels.bcc;
  return (
    <div data-slot="recipient-fields-line" className={plain ? "flex min-w-0 items-center gap-2 border-b border-border-subtle pt-1.5 pb-1.25" : fieldStyles.root}>
      <span className={plain ? "min-w-(--size-step-8) shrink-0 text-body text-foreground-tertiary" : fieldStyles.label}>{label}</span>
      {plain ? <>{line}{end}</> : <div className={cn(controlMultilineVariants(), "flex min-w-0 items-center gap-1.5 p-0.5")}>{line}{end}</div>}
      {name ? LINES.flatMap((key) => value[key].map(({ email }) => <input key={`${key} ${email}`} type="hidden" name={`${name}.${key}`} value={email} />)) : null}
    </div>
  );
}

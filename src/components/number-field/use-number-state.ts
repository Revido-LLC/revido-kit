import { NumberParser } from "@internationalized/number";
import { useMemo, useRef, useState } from "react";
import { useNumberFieldState, type NumberFieldState, type NumberFieldStateOptions } from "react-stately/useNumberFieldState";
import { cachedNumberFormat } from "../../lib/intl-formatters";
import { decimalIndex, endsWord, findEdit, findNumber, formatWithSeparators, isSeparator, joinsNumbers, latinDigits, plainSigns, readDigits, resolveSeparators, withoutPoint, type IsTyped, type NumberSeparators, type TextEdit } from "../../lib/number-text";

/** Adds without the noise of binary fractions: 0.1 + 0.2 is 0.3. */
function tidy(value: number): number {
  return Number(value.toPrecision(15));
}

export interface KitNumberState extends NumberFieldState {
  /** Tells the state which browser event the next `validate` or `setInputValue` comes from, and where it leaves the caret. */
  noteEdit: (event: Event, caret: number) => void;
  /** Where the decimals start in the shown text, or -1. */
  decimalAt: number;
}

/** A text the field showed, and for each of its characters whether a person put it there (the others came from formatting). */
export interface NumberEntry { text: string; typed: readonly boolean[] }

/** The texts the field went through since it last wrote its own. `at` is the one shown; the number in an entry began or was settled at its `since`. */
interface History { entries: (NumberEntry & { since: number })[]; at: number }

/** A text the field wrote. @internal */
export const written = (text: string): NumberEntry => ({ text, typed: Array.from({ length: text.length }, () => false) });
/** A text a person put there as a whole. @internal */
export const entered = (text: string): NumberEntry => ({ text, typed: Array.from({ length: text.length }, () => true) });
const isTypedIn = ({ typed }: NumberEntry, from: number): IsTyped => (at) => typed[from + at]!;

const UNKNOWN_EDIT: { event: Event | null; caret: number } = { event: null, caret: 0 };

const historyEdit = (event: Event | null) => /^history(Undo|Redo)$/.exec((event as InputEvent | null)?.inputType ?? "")?.[1];

/** Where undo or redo goes: the nearest entry with that text, because one undo can take back several edits. -1 when the field did not show it. */
function findRestored({ entries, at }: History, event: Event | null, nextText: string): number {
  const texts = entries.map((entry) => entry.text);
  if (historyEdit(event) === "Redo") return texts.indexOf(nextText, at + 1);
  return at > 0 ? texts.lastIndexOf(nextText, at - 1) : -1;
}

/**
 * React Aria's number field state with the Kit's own reading of numbers. React Aria drops the separators a locale does
 * not expect, so `3,80` became 380 in English (and in every language the browser has no data for), and it moves a typed
 * or stored value to the nearest step. Here text is read by `readDigits`, and only the arrows and buttons use the step.
 * @internal
 */
export function useNumberState(options: NumberFieldStateOptions, separators?: NumberSeparators): KitNumberState {
  const { locale, value, defaultValue, onChange, minValue, maxValue, step, isDisabled, isReadOnly, commitBehavior } = options;
  const optionsKey = JSON.stringify(options.formatOptions ?? {});
  const { decimal, group } = separators ?? {};
  const text = useMemo(() => createNumberText(locale, JSON.parse(optionsKey) as Intl.NumberFormatOptions, { decimal, group }), [locale, optionsKey, decimal, group]);

  const min = minValue === undefined || Number.isNaN(minValue) ? -Infinity : minValue;
  const max = maxValue === undefined || Number.isNaN(maxValue) ? Infinity : maxValue;
  const clamp = (number: number) => commitBehavior === "validate" ? number : clampRange(number, min, max);

  const [initial] = useState(() => clamp(value ?? defaultValue ?? NaN));
  const [ownNumber, setOwnNumber] = useState(initial);
  const number = value === undefined ? ownNumber : clamp(value ?? NaN);
  const setNumber = (next: number) => {
    if (Object.is(next, number)) return;
    if (value === undefined) setOwnNumber(next);
    onChange?.(next);
  };

  // What is shown, with the edits around it that undo and redo can go back to.
  const [history, setHistory] = useState<History>(() => ({ entries: [{ ...written(text.format(number)), since: 0 }], at: 0 }));
  const shown = history.entries[history.at]!;
  const show = (next: number) => setHistory((current) => {
    const { entries, at } = current;
    const entry = written(text.format(next));
    // Browsers forget their edits when the text is set for them, and keep them when it stays the same.
    if (entry.text !== entries[at]!.text) return { entries: [{ ...entry, since: 0 }], at: 0 };
    return { entries: entries.map((old, index) => index < at ? old : { ...(index === at ? entry : old), since: Math.max(old.since, at) }), at };
  });
  const [previous, setPrevious] = useState({ number, text });
  if (!Object.is(previous.number, number) || previous.text !== text) {
    setPrevious({ number, text });
    show(number);
  }

  const edit = useRef(UNKNOWN_EDIT);

  // React Aria's state keeps doing the validation, on our number.
  const base = useNumberFieldState({ ...options, value: number, defaultValue: undefined, onChange: setNumber, commitBehavior: "validate" });
  const parsed = useMemo(() => {
    const read = text.parse(shown);
    // The format can show less than the value has, 1.2K for 1234 or 0.123 for 0.1234567: until someone edits the text it
    // stands for the value.
    return !shown.typed.includes(true) && shown.text === text.format(number) ? number : read;
  }, [text, shown, number]);

  const stepSize = step !== undefined && step > 0 ? step : text.isPercent ? 0.01 : 1;
  // Steps count from the minimum, else from 0: 1, 6, 11, … The next one in the direction, never the nearest one.
  const origin = Number.isFinite(min) ? min : 0;
  const stepFrom = (from: number, direction: 1 | -1) => {
    const steps = tidy((from - origin) / stepSize);
    const next = tidy(origin + (direction === 1 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) * stepSize);
    // Past the last whole step within the range the value stays where it is.
    return direction === 1 ? (next > max ? undefined : Math.max(next, min)) : next < min ? undefined : Math.min(next, lastStep());
  };
  const lastStep = () => Number.isFinite(max) ? tidy(origin + Math.floor(tidy((max - origin) / stepSize)) * stepSize) : Infinity;
  const canStep = !isDisabled && !isReadOnly;
  const next = Number.isNaN(parsed) ? undefined : stepFrom(parsed, 1);
  const before = Number.isNaN(parsed) ? undefined : stepFrom(parsed, -1);

  const moveTo = (target: number | undefined) => {
    if (target === undefined) return;
    if (Object.is(target, number)) show(target);
    setNumber(target);
    base.commitValidation();
  };

  return {
    ...base,
    inputValue: shown.text,
    noteEdit: (event, caret) => { edit.current = { event, caret }; },
    decimalAt: text.decimalAt(shown),
    setInputValue: (nextText) => {
      const { event, caret } = edit.current;
      edit.current = UNKNOWN_EDIT;
      setHistory((current) => {
        if (historyEdit(event)) {
          const restored = findRestored(current, event, nextText);
          return restored === -1 ? current : { ...current, at: restored };
        }
        const { entries, at } = current;
        const { since, ...from } = entries[at]!;
        const change = findEdit(event, from.text, nextText, caret);
        const entry = text.edit(from, change, entries.slice(since, at));
        // Once none of its digits are left, a number says nothing about the one typed in its place.
        const isNew = !/\p{Nd}/u.test(from.text.slice(0, change.start) + from.text.slice(change.end));
        return { entries: [...entries.slice(0, at + 1), { ...entry, since: isNew ? at + 1 : since }], at: at + 1 };
      });
    },
    numberValue: parsed,
    defaultNumberValue: defaultValue === undefined || Number.isNaN(defaultValue) ? initial : defaultValue,
    setNumberValue: setNumber,
    // Undo and redo only bring back what the field showed: once it wrote a text of its own, the browser's steps no longer fit it.
    validate: (candidate) => {
      const { event, caret } = edit.current;
      const isValid = historyEdit(event) ? findRestored(history, event, candidate) !== -1
        : !text.joins(shown, findEdit(event, shown.text, candidate, caret)) && text.isPartial(candidate, minValue, maxValue);
      if (!isValid) edit.current = UNKNOWN_EDIT;
      return isValid;
    },
    canIncrement: canStep && (Number.isNaN(parsed) || next !== undefined),
    canDecrement: canStep && (Number.isNaN(parsed) || before !== undefined),
    // From empty the first step lands on the range's own edge, or on 0.
    increment: () => moveTo(Number.isNaN(parsed) ? clampRange(Number.isFinite(min) ? min : 0, min, max) : next),
    decrement: () => moveTo(Number.isNaN(parsed) ? clampRange(Number.isFinite(max) ? lastStep() : 0, min, max) : before),
    incrementToMax: () => moveTo(Number.isFinite(max) ? lastStep() : undefined),
    decrementToMin: () => moveTo(Number.isFinite(min) ? min : undefined),
    commit: (override?: string) => {
      const source = override ?? shown.text;
      if (source === "") {
        setNumber(NaN);
        if (value === undefined) show(NaN); else show(number);
        return;
      }
      const read = override === undefined ? parsed : text.parse(entered(override));
      if (Number.isNaN(read)) {
        show(number);
        return;
      }
      // Leaving a field nobody typed in changes nothing.
      const next = override === undefined && Object.is(read, number) ? number : text.round(clamp(read));
      setNumber(next);
      // A controlled field shows the number it was given until the app accepts the new one.
      show(value === undefined ? next : number);
      if (!Object.is(next, number)) base.commitValidation();
    },
  };
}

function clampRange(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Together these numbers use every plural form a language has. */
const PLURALS = [0, 1, 2, 3, 4, 7, 11, 20, 21, 100, 0.1, 1.1, 1.21, 1.23];

/** The words a format puts next to a number, longest first, each also without its invisible marks and with and without the point of an abbreviation. */
function unitsOf(format: Intl.NumberFormat): string[] {
  const units = PLURALS.flatMap((number) => format.formatToParts(number)).filter(({ type }) => type === "currency" || type === "unit").flatMap(({ value }) => [plainSigns(value), plainSigns(value.replace(/\p{Cf}/gu, ""))]);
  return [...new Set(units.flatMap((unit) => [unit, withoutPoint(unit), endsWord.test(unit) ? `${unit}.` : unit]))].filter((unit) => unit !== "").sort((a, b) => b.length - a.length);
}

/** Reads and writes numbers for one locale, format and set of separators. @internal */
export function createNumberText(locale: string, formatOptions: Intl.NumberFormatOptions, custom: NumberSeparators) {
  const format = cachedNumberFormat(locale, formatOptions);
  const { style, currency, notation, maximumFractionDigits } = format.resolvedOptions();
  const separators = resolveSeparators(locale, custom, formatOptions);
  const isCustom = custom.decimal !== undefined || custom.group !== undefined;
  // React Aria's parser knows signs, units, percent and other digits; it only gets separators it cannot misread.
  // Decimals are read even when the format shows none: refusing the separator would turn 3.80 into 380.
  const units = unitsOf(format);
  // Cape Verde writes `0$50 $`: a parser that knows `$` as the currency would drop both, and make 50 of it.
  const parserOptions: Intl.NumberFormatOptions = units.includes(resolveSeparators(locale, undefined, formatOptions).decimal) ? { ...formatOptions, currencyDisplay: "code" } : formatOptions;
  const parser = new NumberParser(locale, maximumFractionDigits === 0 ? { ...parserOptions, maximumFractionDigits: 16, minimumFractionDigits: 0 } : parserOptions);
  const find = (text: string) => findNumber(text, separators, { decimals: maximumFractionDigits, code: currency });
  /**
   * The text on one side of the number without its unit and the space next to that. The parser knows a unit only as the
   * locale writes it: "kr" in Norwegian, "kr." in Danish. Invisible marks stay where they can: in Persian the parser
   * knows the bracket of a negative amount only with the mark before it.
   */
  const withoutUnit = (side: string) => {
    const shown = plainSigns(side);
    for (const text of [shown, shown.replace(/\p{Cf}/gu, "")]) {
      const unit = units.find((word) => text.includes(word));
      if (unit !== undefined) return text.replace(unit, "").trim();
    }
    return shown;
  };
  /** Left next to the number, digits would join it, a point would become its decimal separator, and "m" would hide in "mm" and "K" in "1.2K". */
  const isStray = (rest: string) => /\p{Nd}/u.test(rest) || Array.from(rest).some((char) => !/\s/u.test(char) && isSeparator(char, separators)) || ((units.length > 0 || notation === "compact") && /\p{L}/u.test(rest));
  const parse = (entry: NumberEntry): number => {
    const { text } = entry;
    const range = find(text);
    // Without digits there is no number, though the parser makes 0 of an empty percentage.
    if (!range) return NaN;
    const digits = readDigits(text.slice(range.start, range.end), separators, isTypedIn(entry, range.start));
    if (!digits) return NaN;
    const system = parser.getNumberingSystem(digits.integer || digits.fraction || "0");
    const { decimal } = resolveSeparators(locale, undefined, { ...formatOptions, numberingSystem: system });
    const before = withoutUnit(text.slice(0, range.start));
    const after = withoutUnit(text.slice(range.end));
    if (isStray(before) || isStray(after)) return NaN;
    // A negative amount in accounting style has both brackets; with one of them it would read as positive.
    if (before.includes("(") !== after.includes(")")) return NaN;
    const read = parser.parse(`${before}${digits.integer || "0"}${digits.fraction ? decimal + digits.fraction : ""}${after}`);
    // The parser decides on the sign, the unit and percent, never on the digits: in Sindhi it reads 0.5 as 5.
    const size = Number(`${latinDigits(digits.integer) || "0"}.${latinDigits(digits.fraction ?? "") || "0"}`);
    if (Number.isNaN(read)) return NaN;
    const sign = read < 0 || Object.is(read, -0) ? -1 : 1;
    if (style !== "percent") return sign * size;
    // The parser rounds a percentage to the digits the format shows; a larger difference is a misread.
    return Math.abs(Math.abs(read) * 100 - size) <= 0.5 * 10 ** -maximumFractionDigits! + size * 1e-9 ? read : sign * tidy(size / 100);
  };
  const write = (value: number) => Number.isNaN(value) ? "" : isCustom ? formatWithSeparators(format, value, separators) : format.format(value);
  const decimalAt = (entry: NumberEntry) => {
    const range = find(entry.text);
    const at = range ? decimalIndex(entry.text.slice(range.start, range.end), separators, isTypedIn(entry, range.start)) : -1;
    return range && at !== -1 ? range.start + at : -1;
  };
  const isDecimal = (char: string) => char === separators.decimal || char === "٫";
  return {
    decimalAt,
    /** The text after an edit. `earlier` holds the texts before it, back to where the number began or was last settled. */
    edit: ({ text: oldText, typed: oldTyped }: NumberEntry, { start, end, data }: TextEdit, earlier: NumberEntry[]): NumberEntry => {
      const left = { text: oldText.slice(0, start) + oldText.slice(end), typed: [...oldTyped.slice(0, start), ...oldTyped.slice(end)] };
      // Deleting back to a number the person saw brings back that number: `1,23`, a 4 and Backspace is 1.23 again.
      // Typing over a part deletes it first. A separator typed since then stays typed.
      const seen = start === end ? undefined : earlier.filter((entry) => entry.text === left.text).at(-1);
      const isBack = seen !== undefined && !Number.isNaN(parse(seen)) && left.typed.every((isTyped, at) => !isTyped || seen.typed[at] || /\p{Nd}/u.test(left.text.charAt(at)));
      const kept = isBack ? seen : left;
      const text = kept.text.slice(0, start) + data + kept.text.slice(start);
      const typed = [...kept.typed.slice(0, start), ...entered(data).typed, ...kept.typed.slice(start)];
      // Once typed separators read as thousands they are like the field's own: `1,000` and another `0` is 10000.
      const isGrouped = decimalAt({ text, typed }) === -1 && !Number.isNaN(parse({ text, typed }));
      // A decimal separator that groups here (1.234.567 in English) stays the person's: the field never writes it so.
      return { text, typed: isGrouped ? typed.map((isTyped, at) => isTyped && isDecimal(text.charAt(at))) : typed };
    },
    /** True when an edit puts a second number into one that keeps its decimals. */
    joins: (entry: NumberEntry, { start, end, data }: TextEdit) => {
      const at = decimalAt(entry);
      return at !== -1 && joinsNumbers(entry.text.slice(0, start), entry.text.slice(end), entry.text[at], data, separators);
    },
    isPercent: style === "percent",
    format: write,
    parse,
    round: (value: number) => {
      const rounded = parse(written(write(value)));
      return Number.isNaN(rounded) ? value : rounded;
    },
    isPartial: (text: string, minValue?: number, maxValue?: number) => {
      const range = find(text);
      if (range && /\p{Nd}/u.test(withoutUnit(text.slice(range.end)))) return false;
      // Separators in the number are judged when it is read, so that none is dropped on the way.
      const bare = range ? withoutUnit(text.slice(0, range.start)) + Array.from(text.slice(range.start, range.end)).filter((char) => !isSeparator(char, separators)).join("") + withoutUnit(text.slice(range.end)) : text.replace(separators.decimal, "");
      return parser.isValidPartialNumber(bare, minValue, maxValue);
    },
  };
}

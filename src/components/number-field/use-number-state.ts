import { NumberParser } from "@internationalized/number";
import { useMemo, useRef, useState } from "react";
import { useNumberFieldState, type NumberFieldState, type NumberFieldStateOptions } from "react-stately/useNumberFieldState";
import { decimalIndex, endsWord, findNumber, formatWithSeparators, insertedByEdit, insertedText, isSeparator, joinsNumbers, latinDigits, plainSigns, readDigits, resolveSeparators, withoutPoint, type NumberSeparators } from "../../lib/number-text";

/** Adds without the noise of binary fractions: 0.1 + 0.2 is 0.3. */
function tidy(value: number): number {
  return Number(value.toPrecision(15));
}

export interface KitNumberState extends NumberFieldState {
  /** Tells the state which browser event the next `setInputValue` comes from. */
  noteEdit: (event: Event) => void;
  /** Tells the state what an edit is about to replace, so that replacing a number is not taken for adding to it. */
  noteReplacement: (replacement: Replacement) => void;
  /** Where the decimals start in the shown text, or -1. */
  decimalAt: number;
}

/** An edit announced by the browser: `data` goes where `start` to `end` of `text` was selected. */
interface Replacement { text: string; start: number; end: number; data: string | null }

/** The texts the field went through since it last wrote its own, each with the separators a person put there (the others came from formatting). `at` is the one shown. */
interface History { entries: { text: string; inserted: string }[]; at: number }

/** Where undo or redo goes: the nearest entry with that text, because one undo can take back several edits. -1 for other edits and for a text the field did not show. */
function findRestored({ entries, at }: History, event: Event | null, nextText: string): number {
  const inputType = (event as InputEvent | null)?.inputType;
  const texts = entries.map((entry) => entry.text);
  if (inputType === "historyRedo") return texts.indexOf(nextText, at + 1);
  return inputType === "historyUndo" && at > 0 ? texts.lastIndexOf(nextText, at - 1) : -1;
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
  const [history, setHistory] = useState<History>(() => ({ entries: [{ text: text.format(number), inserted: "" }], at: 0 }));
  const shown = history.entries[history.at]!;
  const show = (next: number) => setHistory((current) => {
    const entry = { text: text.format(next), inserted: "" };
    // Browsers forget their edits when the text is set for them, and keep them when it stays the same.
    if (entry.text !== current.entries[current.at]!.text) return { entries: [entry], at: 0 };
    return { ...current, entries: current.entries.map((old, index) => index === current.at ? entry : old) };
  });
  const [previous, setPrevious] = useState({ number, text });
  if (!Object.is(previous.number, number) || previous.text !== text) {
    setPrevious({ number, text });
    show(number);
  }

  const edit = useRef<Event | null>(null);
  const replacement = useRef<Replacement | null>(null);

  // React Aria's state keeps doing the validation, on our number.
  const base = useNumberFieldState({ ...options, value: number, defaultValue: undefined, onChange: setNumber, commitBehavior: "validate" });
  const parsed = useMemo(() => {
    const read = text.parse(shown.text, shown.inserted);
    // Some formats cannot be read back, such as 1.2K for 1234: until someone edits the text it stands for the value.
    return Number.isNaN(read) && shown.inserted === "" && shown.text === text.format(number) ? number : read;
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
    noteEdit: (event) => { edit.current = event; },
    noteReplacement: (next) => { replacement.current = next; },
    decimalAt: text.decimalAt(shown.text, shown.inserted),
    setInputValue: (nextText) => {
      const event = edit.current;
      edit.current = null;
      replacement.current = null;
      setHistory((current) => {
        const restored = findRestored(current, event, nextText);
        if (restored !== -1) return { ...current, at: restored };
        const { text: oldText, inserted: oldInserted } = current.entries[current.at]!;
        const inserted = Array.from(oldInserted + insertedByEdit(event, oldText, nextText)).filter((char) => nextText.includes(char)).join("");
        // Once typed separators read as thousands they are like the field's own: `1,000` and another `0` is 10000.
        const isGrouped = text.decimalAt(nextText, inserted) === -1 && !Number.isNaN(text.parse(nextText, inserted));
        // A decimal separator that groups here (1.234.567 in English) stays the person's: the field never writes it so.
        const entry = { text: nextText, inserted: isGrouped ? Array.from(inserted).filter(text.isDecimal).join("") : inserted };
        return { entries: [...current.entries.slice(0, current.at + 1), entry], at: current.at + 1 };
      });
    },
    numberValue: parsed,
    defaultNumberValue: defaultValue === undefined || Number.isNaN(defaultValue) ? initial : defaultValue,
    setNumberValue: setNumber,
    // Autofill and dictation replace the whole text, undo and redo bring back an accepted one; every other edit adds to what is there.
    validate: (candidate) => {
      const adds = (edit.current === null || (edit.current as InputEvent).inputType) && findRestored(history, edit.current, candidate) === -1;
      const isValid = !(adds && text.joins(shown.text, candidate, shown.inserted, replacement.current)) && text.isPartial(candidate, minValue, maxValue);
      if (!isValid) edit.current = null;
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
      const read = override === undefined ? parsed : text.parse(override, override);
      if (Number.isNaN(read)) {
        show(number);
        return;
      }
      const next = text.round(clamp(read));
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
  const format = new Intl.NumberFormat(locale, formatOptions);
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
  const parse = (text: string, inserted: string): number => {
    const range = find(text);
    if (!range) return /\p{Nd}/u.test(text) ? NaN : parser.parse(text);
    const digits = readDigits(text.slice(range.start, range.end), separators, inserted);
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
  return {
    decimalAt: (text: string, inserted: string) => {
      const range = find(text);
      const at = range ? decimalIndex(text.slice(range.start, range.end), separators, inserted) : -1;
      return range && at !== -1 ? range.start + at : -1;
    },
    /** True when an edit puts a second number into one that keeps its decimals. */
    joins: (previous: string, next: string, inserted: string, replacement: Replacement | null = null) => {
      const range = find(previous);
      const at = range ? decimalIndex(previous.slice(range.start, range.end), separators, inserted) : -1;
      if (range === null || at === -1) return false;
      let pasted = insertedText(previous, next);
      let kept = next.replace(pasted, "");
      // 250.5 replaced by 1,250.5 looks like "1," put before it: only the selection tells. It counts for the edit it
      // was noted for and no other, because some edits come without an announcement (`execCommand`).
      if (replacement?.text === previous && replacement.data !== null) {
        const before = previous.slice(0, replacement.start);
        const after = previous.slice(replacement.end);
        if (before + replacement.data + after === next) {
          pasted = replacement.data;
          kept = before + after;
        }
      }
      return joinsNumbers(kept, previous[range.start + at], pasted, separators);
    },
    isPercent: style === "percent",
    isDecimal: (char: string) => char === separators.decimal || char === "٫",
    format: write,
    parse,
    round: (value: number) => {
      const rounded = parse(write(value), "");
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

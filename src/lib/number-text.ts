import { cachedNumberFormat } from "./intl-formatters";

/** The characters a number is written with. Set what you know; the locale fills in the rest. */
export interface NumberSeparators {
  /** Between the whole part and the decimals, such as `,` in `3,80`. */
  decimal?: string;
  /** Between groups of thousands, such as `.` in `12.500`. A space is written as a no-break space. */
  group?: string;
}

/** @internal */
export type ResolvedSeparators = Required<NumberSeparators>;

const NO_BREAK_SPACE = "\u00a0";
/** Characters that only ever group digits: spaces of every width and apostrophes. */
const GROUP_ONLY = /[\s'’]/u;
const POINTS = ".,٫٬";

/**
 * The separators to read and write numbers with: the app's, else the locale's. Browsers without number data for a
 * language quietly use English, so an app in such a language has to say what it needs. Pass the format that writes the
 * number: Swiss French writes `12,50` but `12.50 CHF`.
 * @internal
 */
export function resolveSeparators(locale: string, separators?: NumberSeparators, format: Intl.NumberFormatOptions = {}): ResolvedSeparators {
  const { style, currency, currencyDisplay, currencySign, unit, unitDisplay, numberingSystem } = format;
  const kind = Object.fromEntries(Object.entries({ style, currency, currencyDisplay, currencySign, unit, unitDisplay, numberingSystem }).filter(([, value]) => value !== undefined));
  const parts = cachedNumberFormat(locale, { ...kind, useGrouping: true, minimumFractionDigits: 1, maximumFractionDigits: 1 }).formatToParts(1234567.8);
  const own = {
    decimal: parts.find((part) => part.type === "decimal")?.value ?? ".",
    group: parts.find((part) => part.type === "group")?.value ?? ",",
  };
  const spaced = (value?: string) => value === " " ? NO_BREAK_SPACE : value;
  let decimal = spaced(separators?.decimal) ?? own.decimal;
  let group = spaced(separators?.group) ?? own.group;
  // Only one was given and it is the locale's other one ("," for decimals in English): they swap places.
  if (decimal === group) {
    if (separators?.group === undefined) group = own.decimal === decimal ? own.group : own.decimal;
    else decimal = own.group === group ? own.decimal : own.group;
    if (decimal === group) group = decimal === "." ? "," : ".";
  }
  return { decimal, group };
}

/** How many digits the last group of a number has, and the groups before it: 3 and 3, or 3 and 2 in India. @internal */
export function groupSizesOf(locale: string): readonly [last: number, others: number] {
  const groups = cachedNumberFormat(locale, { useGrouping: true, maximumFractionDigits: 0 }).formatToParts(1234567890).filter((part) => part.type === "integer").map((part) => part.value.length);
  return [groups.at(-1) ?? 3, groups.at(-2) ?? 3];
}

/** Writes parts of a formatted number with the app's separators. @internal */
export function formatWithSeparators(format: Intl.NumberFormat, value: number, separators: ResolvedSeparators): string {
  return format.formatToParts(value)
    .map((part) => part.type === "group" ? separators.group : part.type === "decimal" ? separators.decimal : part.value).join("");
}

/** The digits of a number as written: `12.500,00` in German is `{ integer: "12500", fraction: "00" }`. @internal */
export interface NumberDigits {
  integer: string;
  /** Undefined when there is no decimal separator. */
  fraction: string | undefined;
}

const isDigit = (char: string) => /\p{Nd}/u.test(char);

/** Any script's digits as 0–9. @internal */
export const latinDigits = (digits: string) => digits.replace(/\p{Nd}/gu, (char) => {
  if (char <= "9") return char;
  // Unicode keeps every set of ten digits in one block, in order.
  let zero = char.codePointAt(0)!;
  while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && char.codePointAt(0)! - zero < 9) zero -= 1;
  return String(char.codePointAt(0)! - zero);
});

/** True for every character that may separate digits, whatever the locale. @internal */
export function isSeparator(char: string, separators: ResolvedSeparators): boolean {
  return POINTS.includes(char) || GROUP_ONLY.test(char) || char === separators.decimal || char === separators.group;
}

/** Ends a word a point may shorten: a letter, a mark on it (Hindi), a bracket, or the bar of `S/.` in Peru. */
const WORD_END = "[\\p{L}\\p{M})\\]/]";
/** True when a point may follow, as in `kr.`; not after a sign such as `$`. @internal */
export const endsWord = new RegExp(`${WORD_END}$`, "u");
const CODE = /^[^\p{L}]*\p{Lu}{3}$/u;

/** What is known about the unit next to a number. */
export interface NumberUnit {
  /** Digits the field shows after the decimal separator. Default: 2. */
  decimals?: number | undefined;
  /** The currency code, so that `usd.50` reads like `USD.50`. */
  code?: string | undefined;
}

/**
 * What a separator right before the first digit means. After a shortened word the point belongs to the word: `kr.500`.
 * After a code or a sign it starts cents: `USD.50`, `$.50`. With more digits, as in `USD.500`, it can be either one.
 */
function leadingPoint(text: string, at: number, { decimal }: ResolvedSeparators, { decimals = 2, code }: NumberUnit): "decimal" | "word" | "unclear" {
  const point = text[at]!;
  // A few currencies are written with their sign as the decimal separator: `$500` can be 500 or 0.500.
  if (!POINTS.includes(point) && (point !== decimal || /\p{Sc}/u.test(point))) return "unclear";
  const before = text.slice(0, at).replace(/\p{Cf}/gu, "");
  if (/^$|[\s\-−–+(]$/u.test(before)) return "decimal";
  const isCode = CODE.test(before) || (code !== undefined && before.replace(/^[^\p{L}]*/u, "").toUpperCase() === code.toUpperCase());
  const isWord = endsWord.test(before);
  if (point === "." && isWord && !isCode) return "word";
  const digits = /^\p{Nd}+/u.exec(text.slice(at + 1))![0].length;
  return digits <= (isWord || before.endsWith(".") ? Math.min(decimals, 2) : decimals) ? "decimal" : "unclear";
}

/**
 * Where the number sits in a text with a unit or a sign around it; null when there are no digits, or when a point
 * between the unit and the digits can be read two ways.
 * @internal
 */
export function findNumber(text: string, separators: ResolvedSeparators, unit: NumberUnit = {}): { start: number; end: number } | null {
  let start = 0;
  while (start < text.length && !isDigit(text[start]!)) start += 1;
  if (start === text.length) return null;
  let end = start;
  while (end < text.length && (isDigit(text[end]!) || isSeparator(text[end]!, separators))) end += 1;
  // "0$50 $": the sign after the space is the currency, though the same sign separates the decimals.
  end -= /\s+\p{Sc}$/u.exec(text.slice(start, end))?.[0].length ?? 0;
  while (end > start && GROUP_ONLY.test(text[end - 1]!)) end -= 1;
  // ".5"
  if (start > 0 && isSeparator(text[start - 1]!, separators) && !GROUP_ONLY.test(text[start - 1]!)) {
    const meaning = leadingPoint(text, start - 1, separators, unit);
    if (meaning === "unclear") return null;
    if (meaning === "decimal") start -= 1;
  }
  return { start, end };
}

/** A unit without the point of its abbreviation: `kr.` and `kr` are the same word. @internal */
export const withoutPoint = (unit: string) => unit.replace(new RegExp(`(${WORD_END})\\.(\\s*)$`, "u"), "$1$2");

/** Currency signs in one width: Japanese formats write `￥`, keyboards and other apps `¥`. @internal */
export const plainSigns = (text: string) => text.replace(/\p{Sc}/gu, (sign) => sign.normalize("NFKC"));

/** Thousands, and the two-digit groups of Indian English: `1,234,567`, `12,34,567`. Points only group thousands: `7.00.500` is no number. */
function areGroups(groups: string[], allowsPairs: boolean): boolean {
  const [first = "", ...rest] = groups;
  const last = rest.pop();
  // "0,125" has no thousands.
  return first.length > 0 && first.length <= 3 && !/^0+$/.test(latinDigits(first)) && last?.length === 3 && rest.every((group) => (group.length === 2 && allowsPairs) || group.length === 3);
}

/** Arabic has characters of its own for these; in any locale they can mean only one thing. */
const own = (text: string, { decimal, group }: ResolvedSeparators) => text.replaceAll("٫", decimal).replaceAll("٬", group);

/** Whether a person put the character at this place of the text there. The others come from formatting. @internal */
export type IsTyped = (at: number) => boolean;
const ALL_TYPED: IsTyped = () => true;

const separatorsIn = (text: string) => Array.from(text.matchAll(/[^\p{Nd}]/gu), ({ 0: char, index: at }) => ({ char, at }));

/** Where the decimals start in digits with separators, or -1. See `readDigits` for the arguments. @internal */
export function decimalIndex(source: string, separators: ResolvedSeparators, isTyped: IsTyped = ALL_TYPED): number {
  const text = own(source, separators);
  const found = separatorsIn(text);
  const points = found.filter(({ char }) => !GROUP_ONLY.test(char));
  const last = points.at(-1);
  if (last === undefined || points.filter(({ char }) => char === last.char).length !== 1) return -1;
  if (last.char === separators.decimal) return last.at;
  // A group separator the field wrote itself never starts decimals, whatever was typed before it.
  if (last.char === separators.group && !isTyped(last.at)) return -1;
  const before = text.slice(0, last.at);
  const isGroup = text.length - last.at === 4 && before.length <= 3 && !/^0*$/.test(before);
  // Next to other separators the last one starts the decimals; alone it does unless it can only be a group.
  return found.length > 1 || (isTyped(last.at) && !isGroup) ? last.at : -1;
}

/**
 * Reads digits with separators by the locale's rules, and never makes a number larger by dropping a decimal separator:
 * `3,80` is 3.8 in English too, because no group of thousands has two digits. Returns null when the text cannot be read
 * one way only.
 *
 * `isTyped` tells the separators a person typed or pasted from those left over from formatting, which only group:
 * `1,234` with its last digit deleted is 123.
 * @internal
 */
export function readDigits(source: string, separators: ResolvedSeparators, isTyped: IsTyped = ALL_TYPED): NumberDigits | null {
  const text = own(source, separators);
  const plain = (value: string) => Array.from(value).filter(isDigit).join("");
  const at = decimalIndex(text, separators, isTyped);
  const whole = at === -1 ? text : text.slice(0, at);
  const fraction = at === -1 ? undefined : text.slice(at + 1);
  if (fraction !== undefined && Array.from(fraction).some((char) => !isDigit(char))) return null;
  const found = separatorsIn(whole);
  // The field's own decimal separator never groups: `5.50` with a comma typed after it is not 550.
  if (found.some(({ char, at: place }) => char === separators.decimal && !isTyped(place))) return null;
  // A second kind of grouping character is not a number: "1.234 567,8,9".
  const groupers = new Set(found.map(({ char }) => GROUP_ONLY.test(char) ? " " : char));
  if (groupers.size > 1) return null;
  const hasTypedGroups = found.some(({ at: place }) => isTyped(place));
  if (hasTypedGroups && !areGroups(whole.split(/[^\p{Nd}]/u), groupers.has(",") || groupers.has(" "))) return null;
  return { integer: plain(whole), fraction };
}

/**
 * True when `data`, put between `before` and `after`, brings a separator into a number that keeps its decimals: `7.00`
 * and `.500` are two amounts, not 700,500. New whole digits for the old decimals are one: `1,250` over the 250 of 250.5.
 * @internal
 */
export function joinsNumbers(before: string, after: string, decimal: string | undefined, data: string, separators: ResolvedSeparators): boolean {
  if (decimal === undefined || data.length < 2 || !(before + after).includes(decimal)) return false;
  if (after.startsWith(decimal) && !/\p{Nd}/u.test(before) && !data.includes(decimal) && areGroups(data.trim().split(/[^\p{Nd}]/u), !data.includes("."))) return false;
  return Array.from(data).some((char) => isSeparator(char, separators) && !GROUP_ONLY.test(char));
}

/** What an edit did: `data` came in the place of `start` to `end` of the text before. @internal */
export interface TextEdit { start: number; end: number; data: string }

/** The part that differs between two texts. Of two places it can be at, as in `1,,2`, it takes the one at the caret. */
function difference(previous: string, next: string, caret: number): TextEdit {
  const longest = Math.min(previous.length, next.length);
  const before = (end: number): TextEdit => {
    let same = 0;
    while (same < Math.min(longest, next.length - end) && previous.at(-1 - same) === next.at(-1 - same)) same += 1;
    let start = 0;
    while (start < longest - same && previous[start] === next[start]) start += 1;
    return { start, end: previous.length - same, data: next.slice(start, next.length - same) };
  };
  const [near, any] = [before(caret), before(0)];
  // A caret that is somewhere else would make the difference larger than it is.
  return near.data.length <= any.data.length ? near : any;
}

/**
 * How `previous` became `next`, with the caret at `caret` after it. The event knows best what it put there: `250.5`
 * replaced by `1,250.5` looks like `1,` typed before it, and `3,800` replaced by `3,80` like a deletion. An event
 * without a named kind of edit (autofill, assistive tools) replaces the whole text. Without an event only the
 * difference is known.
 * @internal
 */
export function findEdit(event: Event | null, previous: string, next: string, caret: number): TextEdit {
  const { inputType, data } = (event ?? {}) as Partial<InputEvent>;
  const whole = { start: 0, end: previous.length, data: next };
  if (event && !inputType) return whole;
  const changed = difference(previous, next, caret);
  // A composition reports the whole word it is on, with the field's own separators in it.
  if (!inputType?.startsWith("insert") || inputType === "insertCompositionText") return changed;
  if (typeof data === "string") {
    const start = caret - data.length;
    const end = previous.length - (next.length - caret);
    if (start >= 0 && end >= start && previous.slice(0, start) + data + previous.slice(end) === next) return { start, end, data };
  }
  return changed.data === "" ? whole : changed;
}

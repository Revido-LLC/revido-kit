import { cachedNumberFormat } from "../../lib/intl-formatters";
import { decimalIndex, findNumber, isSeparator, joinsNumbers, latinDigits, plainSigns, readDigits, withoutPoint, type IsTyped, type ResolvedSeparators } from "../../lib/number-text";

/** Why the text is not a number the field accepts. */
export type CurrencyFieldRefusal = "minus" | "decimals" | "text";

export interface CurrencyTextOptions {
  separators: ResolvedSeparators;
  /** Digits after the decimal separator; 0 for whole amounts. */
  decimals: number;
  allowsNegative: boolean;
  /** Digits in the last group and in the groups before it. Default: 3 and 3. */
  groupSizes?: readonly [last: number, others: number];
  /** Words that may stand next to a pasted number, in lower case: "€", "eur", "lekë". */
  units: readonly string[];
  /** The currency code of the field. */
  code?: string | undefined;
}

export interface CurrencyText {
  /** What the input shows. */
  text: string;
  value: number | null;
  refusal: CurrencyFieldRefusal | null;
  /** Separators the person typed and the field has not settled yet ("12." can become 12.500 or 12.5). */
  pending: string;
}

export const EMPTY_TEXT: CurrencyText = { text: "", value: null, refusal: null, pending: "" };

/** A double holds 15 digits exactly. */
const MAX_DIGITS = 15;
const MINUS = /[-−–]/u;

const SPACE = /\s/u;

/** Invisible marks that amounts carry in right-to-left languages. */
const HIDDEN = /\p{Cf}/gu;

function write(negative: boolean, integer: string, fraction: string | undefined, { separators: { decimal, group }, groupSizes: [last, others] = [3, 3] }: CurrencyTextOptions): string {
  // "000", left after deleting the 1 of 1,000, waits for its new first digit.
  const grouped = integer.length > 1 && integer.startsWith("0") ? integer
    : Array.from(integer).map((digit, index) => {
      const left = integer.length - index;
      return index > 0 && left >= last && (left - last) % others === 0 ? group + digit : digit;
    }).join("");
  return `${negative ? "-" : ""}${grouped}${fraction === undefined ? "" : decimal + fraction}`;
}

/** The text at rest: grouped, with all its decimals. The value itself is never changed. */
export function textFromValue(value: number | null | undefined, options: CurrencyTextOptions): CurrencyText {
  if (value === null || value === undefined || !Number.isFinite(value)) return EMPTY_TEXT;
  const { decimals } = options;
  const plain = cachedNumberFormat("en-US", { useGrouping: false, minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(Math.abs(value));
  const [integer = "0", fraction] = plain.split(".");
  return { text: write(value < 0 && Number(plain) !== 0, integer, fraction, options), value, refusal: null, pending: "" };
}

/** The field writes its text again after every edit, so it only has to know which characters are a person's, not where. */
const typedIn = (text: string, typed: string): IsTyped => (at) => typed.includes(text.charAt(at));

/** Everything around the number has to be a sign, a space or a known unit. */
function isUnit(text: string, units: readonly string[]): boolean {
  const plain = (value: string) => withoutPoint(plainSigns(value));
  const word = text.replace(MINUS, "").trim().toLowerCase();
  return word === "" || units.some((unit) => unit === word || plain(unit) === plain(word));
}

/**
 * Reads the whole text after an edit. `typed` holds the separators a person put there; the others are the field's own.
 * A text that is not accepted stays exactly as it is, without a value: dropping its minus or its decimals would make
 * another number of it.
 */
function read(raw: string, typed: string, isComplete: boolean, options: CurrencyTextOptions): CurrencyText {
  const { separators, decimals, allowsNegative, units } = options;
  const refuse = (refusal: CurrencyFieldRefusal): CurrencyText => ({ text: raw, value: null, refusal, pending: typed });
  if (raw.trim() === "") return EMPTY_TEXT;
  const range = findNumber(raw, separators, options);
  const before = range ? raw.slice(0, range.start) : raw;
  const after = range ? raw.slice(range.end) : "";
  const negative = MINUS.test(before);
  if (negative && !allowsNegative) return refuse("minus");
  if (!range || MINUS.test(after) || !isUnit(before, units) || !isUnit(after, units)) return refuse("text");

  const core = raw.slice(range.start, range.end);
  const digits = readDigits(core, separators, typedIn(core, typed));
  if (!digits) return refuse("text");
  const integer = latinDigits(digits.integer);
  let fraction = digits.fraction === undefined ? undefined : latinDigits(digits.fraction);
  const excess = fraction?.slice(decimals) ?? "";
  if (/[1-9]/.test(excess)) return refuse("decimals");
  if (integer.replace(/^0+/, "").length + (fraction?.length ?? 0) > MAX_DIGITS) return refuse("text");
  const value = Number(`${negative ? "-" : ""}${integer || "0"}.${fraction || "0"}`);

  // While someone types, a separator that is not the field's decimal one may still turn out to group thousands,
  // "12.0" may still become 12.05, and "1.234.567" in English may still get its ",50": such a text waits, as typed,
  // until the field is left.
  const isOwnGroup = (char: string) => char === separators.group || (SPACE.test(char) && SPACE.test(separators.group));
  const isSettled = isComplete || (fraction === undefined
    ? Array.from(typed).every((char) => isOwnGroup(char) || !core.includes(char))
    : core.includes(separators.decimal) && fraction.length <= decimals && decimals > 0);
  if (!isSettled) return { text: raw, value: value === 0 ? 0 : value, refusal: null, pending: typed };
  if (isComplete) fraction = decimals === 0 ? undefined : fraction?.slice(0, decimals);
  // A decimal separator someone typed can still turn out to group thousands: the point of 1.234,50 in English.
  const pending = isComplete ? "" : Array.from(typed).filter((char) => char === separators.decimal).join("");
  return { text: write(negative, integer, fraction, options), value: value === 0 ? 0 : value, refusal: null, pending };
}

export interface CurrencyEdit {
  /** The input's text after the browser applied the edit. */
  raw: string;
  /** Caret in `raw`. */
  caret: number;
  /** What was typed or pasted. */
  inserted: string;
  /** Which way a single character was deleted. */
  deleted?: "backward" | "forward" | undefined;
}

/** Characters that keep their place when groups move: digits, the sign and the decimal separator. */
const countKept = (text: string, group: string) => Array.from(text).filter((char) => char !== group).length;

function caretAfter(text: string, kept: number, group: string): number {
  let seen = 0;
  let index = 0;
  while (index < text.length && seen < kept) {
    if (text[index] !== group) seen += 1;
    index += 1;
  }
  return index;
}

/** Applies one edit; returns the new state and where the caret belongs. */
export function editCurrencyText(previous: CurrencyText, edit: CurrencyEdit, options: CurrencyTextOptions): { next: CurrencyText; caret: number } {
  const { separators, decimals } = options;
  const { deleted } = edit;
  const inserted = edit.inserted.replace(HIDDEN, "");
  let raw = edit.raw.replace(HIDDEN, "");
  let caret = edit.raw.slice(0, edit.caret).replace(HIDDEN, "").length;

  // One letter or symbol typed: there is nothing it could mean.
  if (inserted.length === 1 && !/\p{Nd}/u.test(inserted) && !isSeparator(inserted, separators) && !MINUS.test(inserted)) {
    return { next: previous, caret: Math.max(0, caret - 1) };
  }

  const range = previous.refusal === null ? findNumber(previous.text, separators, options) : null;
  const core = range ? previous.text.slice(range.start, range.end) : "";
  const at = decimalIndex(core, separators, typedIn(core, previous.pending));
  if (deleted && previous.refusal === null && raw.length === previous.text.length - 1) {
    const gone = previous.text[caret];
    // Deleting the decimal separator would turn 3.80 into 380: step over it.
    if (range && at !== -1 && caret === range.start + at && /\p{Nd}/u.test(previous.text.slice(caret + 1))) return { next: previous, caret: deleted === "backward" ? caret : caret + 1 };
    // The field would put a group separator straight back: delete the digit next to it. Not in a text that waits as typed.
    const isWritten = previous.pending === "" || (decimals > 0 && previous.pending === separators.decimal && range !== null && previous.text[range.start + at] === separators.decimal);
    if (gone === separators.group && isWritten) {
      if (deleted === "backward") {
        raw = raw.slice(0, caret - 1) + raw.slice(caret);
        caret -= 1;
      } else {
        raw = raw.slice(0, caret) + raw.slice(caret + 1);
      }
    }
  }

  const before = raw.slice(0, Math.max(0, caret - inserted.length));
  const after = raw.slice(caret);
  // The field's own decimal separator stays its own when another is typed next to it: 95,00 and `,853` is not 9.500.853.
  const isOwn = (char: string) => char === separators.decimal && !previous.pending.includes(char) && (before + after).includes(char);
  const typed = Array.from(new Set(previous.pending + inserted)).filter((char) => isSeparator(char, separators) && raw.includes(char) && !isOwn(char)).join("");
  const isPaste = inserted.length > 1;
  if (range && at !== -1 && joinsNumbers(before, after, previous.text[range.start + at], inserted, separators)) {
    return { next: { text: raw, value: null, refusal: "text", pending: typed }, caret };
  }
  const next = read(raw, typed, isPaste, options);
  if (next.text === raw) return { next, caret };
  // After a paste units and spaces are gone: count digits only.
  if (isPaste) return { next, caret: countDigits(raw.slice(caret)) === 0 ? next.text.length : caretAfterDigits(next.text, countDigits(raw.slice(0, caret))) };
  const kept = Array.from(raw.slice(0, caret)).filter((char) => char !== separators.group && !/\s/u.test(char)).length;
  return { next, caret: caretAfter(next.text, Math.min(kept, countKept(next.text, separators.group)), separators.group) };
}

const countDigits = (text: string) => text.replace(/[^\p{Nd}]/gu, "").length;

function caretAfterDigits(text: string, digits: number): number {
  let seen = 0;
  let index = 0;
  while (index < text.length && seen < digits) {
    if (/\d/.test(text[index]!)) seen += 1;
    index += 1;
  }
  return index;
}

/** A text that waits as typed, written the field's way with the decimals it has: someone may go on typing. */
export function groupCurrencyText(current: CurrencyText, options: CurrencyTextOptions): CurrencyText {
  const { separators, decimals } = options;
  if (current.refusal || current.value === null || current.pending === "") return current;
  // "-0." has no value to keep its minus in, and may become -0.5.
  if (current.value === 0 && MINUS.test(current.text)) return current;
  const at = decimalIndex(current.text, separators, typedIn(current.text, current.pending));
  const digits = at === -1 ? 0 : Math.min(decimals, countDigits(current.text.slice(at)));
  const next = textFromValue(current.value, { ...options, decimals: digits });
  // "5." keeps its point: the next digit is a decimal.
  return at !== -1 && digits === 0 && decimals > 0 ? { ...next, text: next.text + separators.decimal } : next;
}

/** The text when the field is left: settled and with all its decimals, or untouched when it was refused. */
export function settleCurrencyText(current: CurrencyText, options: CurrencyTextOptions): CurrencyText {
  return current.refusal ? current : textFromValue(current.value, options);
}

/** Marks without a shape. Copied along from a page, a PDF or Word, they make an address that looks right and bounces. */
const INVISIBLE = /[\p{Cc}\p{Cf}]/u;
/** The ones no name needs either. Joiners stay: Persian names and emoji are written with them. */
const JUNK = /[\u00ad\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

/** One person in an address line. `email` can hold a wrong address: it stays visible until it is corrected. */
export type Recipient = {
  email: string;
  name?: string;
  avatarSrc?: string;
  id?: string;
};

/**
 * Whether text is one complete e-mail address. It checks the form only, not whether the mailbox exists.
 * Use it before sending: a recipient field keeps wrong addresses in its value, so that nobody is dropped.
 */
export function isEmailAddress(text: string): boolean {
  if (INVISIBLE.test(text)) return false;
  const at = text.lastIndexOf("@");
  const local = text.slice(0, at);
  if (at < 1 || at > 64 || text.length > 254) return false;
  if (!/^[^\s@<>()[\]\\,;:"]+$/.test(local) || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  const labels = text.slice(at + 1).split(".");
  return labels.length > 1
    && labels.every((label) => label.length <= 63 && /^[\p{L}\p{M}\p{N}-]+$/u.test(label) && !label.startsWith("-") && !label.endsWith("-"))
    && /^(?:xn--.+|[\p{L}\p{M}]{2,})$/u.test(labels.at(-1)!);
}

/** Addresses are the same person whatever their case. @internal */
export const recipientKey = (recipient: Recipient): string => recipient.email.trim().toLowerCase();

/** What a chip shows. A name that holds an address could hide the real one, so the address wins. @internal */
export const recipientName = ({ email, name }: Recipient): string => (name?.trim() && !name.includes("@") ? name.trim() : email);

/** One recipient as text that `parseRecipients` reads back: `Mark Visser <mark@example.com>`. */
export function formatRecipient({ email, name }: Recipient): string {
  const plain = name?.trim();
  if (!plain) return email;
  const quoted = /[",;，；、<>\\@]|^'.*'$/.test(plain) ? `"${plain.replace(/["\\]/g, "\\$&")}"` : plain;
  return `${quoted} <${email}>`;
}

/**
 * Splits on commas, semicolons (also the wide ones of Chinese and Japanese) and new lines, except inside a quoted name
 * or `<…>`. A quote or bracket that is never closed on its line is ordinary text, so it cannot swallow the addresses
 * after it. Outlook writes `Visser, Mark <mark@example.com>; …`: a part without an address, right before a name with
 * one, is the last name of that person.
 */
function splitEntries(text: string): { entries: string[]; hasSeparator: boolean } {
  const entries: { text: string; afterComma: boolean }[] = [];
  let entry = "";
  let afterComma = false;
  let hasSeparator = false;
  const closes = (from: number, mark: string) => {
    for (let index = from; index < text.length && !/[\r\n]/.test(text[index]!); index++) {
      if (mark === '"' && text[index] === "\\") index++;
      else if (text[index] === mark) return index;
    }
    return -1;
  };
  for (let index = 0; index < text.length; index++) {
    const char = text[index]!;
    const opensName = char === '"' && !entry.trim();
    const end = opensName ? closes(index + 1, '"') : char === "<" ? closes(index + 1, ">") : -1;
    // A list inside brackets means the bracket was never closed where it should have been.
    if (end > 0 && (opensName || !/[,;，；、]/.test(text.slice(index, end)))) {
      entry += text.slice(index, end + 1);
      index = end;
    } else if (/[,;，；、\r\n]/.test(char)) {
      hasSeparator = true;
      entries.push({ text: entry.trim(), afterComma });
      entry = "";
      afterComma = char === ",";
    } else entry += char;
  }
  const parts = [...entries, { text: entry.trim(), afterComma }];
  const joined: string[] = [];
  for (let index = 0; index < parts.length; index++) {
    const { text: part, afterComma: follows } = parts[index]!;
    const next = parts[index + 1];
    // Only one part: `Mark, Lisa, Amir <a@b.c>` is a list of names of which one has an address.
    const isLastName = part && next?.afterComma && /^[^"'<@][^<@]*<[^<>]+>$/.test(next.text) && !/[@<>"]/.test(part)
      && !(follows && !/[@<]/.test(parts[index - 1]!.text));
    if (isLastName) index++;
    if (part) joined.push(isLastName ? `"${part}, ${next.text.replace(/\s*</, '" <')}` : part);
  }
  return { entries: joined, hasSeparator };
}

/** The address alone, also from a copied link: `mailto:mark@example.com?subject=…`. */
const bareAddress = (text: string) => text.replace(/\p{Cf}/gu, "").trim().replace(/^mailto:([^?]*).*$/is, "$1");

function parseEntry(entry: string): Recipient[] {
  const [, before, inside] = /^([^<]*|".*"\s*)<([^<>]*)>$/s.exec(entry) ?? [];
  if (inside !== undefined && before !== undefined && inside.trim()) {
    const quoted = /^"(.*)"$/s.exec(before.trim())?.[1];
    // Outlook puts some names in single quotes.
    const name = (quoted?.replace(/\\(.)/g, "$1") ?? before.trim().replace(/^'(.+)'$/s, "$1")).trim();
    const email = bareAddress(inside);
    return [name && name.toLowerCase() !== email.toLowerCase() ? { email, name } : { email }];
  }
  // Addresses copied from a table or a sentence are often divided by spaces only.
  const words = entry.split(/\s+/).map(bareAddress);
  return words.every(isEmailAddress) ? words.map((email) => ({ email })) : [{ email: entry }];
}

/**
 * Reads typed or pasted text: `Name <a@b.c>`, quoted names with commas, and lists divided by commas, semicolons or new
 * lines. Text that is not an address comes back as a recipient with that text as its `email`, so nothing gets lost.
 */
export function parseRecipients(text: string): Recipient[] {
  return splitEntries(text.replace(JUNK, "")).entries.flatMap(parseEntry);
}

/** Whether typed text is finished: a separator outside a quoted name, or a space after a complete address. @internal */
export function isFinishedEntry(text: string): boolean {
  const { entries, hasSeparator } = splitEntries(text);
  // An open quote is a name still being typed: its comma belongs to the name.
  if (hasSeparator && /[\r\n]/.test(text)) return true;
  if (hasSeparator) return !isOpenQuote(text);
  return /\s$/.test(text) && entries.length === 1 && parseEntry(entries[0]!).every(({ email }) => isEmailAddress(email));
}

function isOpenQuote(text: string): boolean {
  const last = text.slice(Math.max(...[",", ";", "，", "；", "、"].map((mark) => text.slice(0, text.lastIndexOf('"')).lastIndexOf(mark))) + 1).trim();
  return last.startsWith('"') && (last.replace(/\\./g, "").match(/"/g)?.length ?? 0) === 1;
}

/** What to turn into chips after a paste, or `null` to let the browser insert the text. @internal */
export function pastedEntries(before: string, pasted: string, after: string): string | null {
  // The cell of a spreadsheet ends with a new line: one name is still something to search for, not a list.
  const text = pasted.replace(/[\r\n]+$/, "");
  const { hasSeparator } = splitEntries(text);
  const whole = before + text + after;
  const complete = (part: string) => parseRecipients(part).every(({ email }) => isEmailAddress(email));
  if (!hasSeparator) return whole.trim() && complete(whole) ? whole : null;
  // A finished address next to the pasted list is a recipient of its own, not the start of the first one.
  const divide = (part: string) => part.trim() !== "" && complete(part);
  return `${before}${divide(before) ? "," : ""}${text}${divide(after) ? "," : ""}${after}`;
}

/** Why a recipient was not added. @internal */
export interface MergeResult {
  next: Recipient[];
  added: Recipient[];
  /** Already present here (`field` empty) or in another line (`field` is its name). */
  duplicates: { recipient: Recipient; field?: string }[];
  /** Past the maximum; the caller keeps these visible as text. */
  overflow: Recipient[];
}

/** Adds recipients at a position, leaving out the ones that are already there. @internal */
export function mergeRecipients(current: Recipient[], incoming: Recipient[], { at = current.length, room = Infinity, fieldOf }: {
  at?: number;
  room?: number;
  fieldOf?: (key: string) => string | undefined;
}): MergeResult {
  const seen = new Set(current.map(recipientKey));
  const result: MergeResult = { next: current, added: [], duplicates: [], overflow: [] };
  for (const recipient of incoming) {
    const key = recipientKey(recipient);
    const field = fieldOf?.(key);
    if (seen.has(key) || field !== undefined) result.duplicates.push(field === undefined ? { recipient } : { recipient, field });
    else if (result.added.length >= room) result.overflow.push(recipient);
    else {
      seen.add(key);
      result.added.push(recipient);
    }
  }
  if (result.added.length) result.next = [...current.slice(0, at), ...result.added, ...current.slice(at)];
  return result;
}

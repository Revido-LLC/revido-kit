/** Marks without a shape. Copied along from a page, a PDF or Word, they make an address that looks right and bounces. */
const INVISIBLE = /[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/u;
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
    && labels.every((label) => label.length <= 63 && /^(?!\p{M})[\p{L}\p{M}\p{N}-]+$/u.test(label) && !label.startsWith("-") && !label.endsWith("-"))
    && /^(?:xn--.+|[\p{L}\p{M}]{2,})$/u.test(labels.at(-1)!);
}

/** Addresses are the same person whatever their case. @internal */
export const recipientKey = (recipient: Recipient): string => recipient.email.trim().toLowerCase();

/** What a chip shows. A name that holds an address could hide the real one, so the address wins. @internal */
export const recipientName = ({ email, name }: Recipient): string => (name?.trim() && !/[@＠﹫]/.test(name) ? name.trim() : email);

/** One recipient as text that `parseRecipients` reads back: `Mark Visser <mark@example.com>`. */
export function formatRecipient({ email, name }: Recipient): string {
  // One line: a list ends an entry at each new line.
  const plain = name?.replace(/[\s\p{Cc}]+/gu, " ").trim();
  if (!plain) return email;
  const quoted = /[",;，；、<>\\@]|^'.*'$/.test(plain) ? `"${plain.replace(/["\\]/g, "\\$&")}"` : plain;
  return `${quoted} <${email}>`;
}

/** An address from a link can be written as `a%2Bb@…`. One that would turn into something else stays as it is. */
function decoded(address: string): string {
  try {
    const text = decodeURIComponent(address);
    return /[\s,;<>"]/.test(text) ? address : text;
  } catch {
    return address;
  }
}

/** Text without marks that nobody sees, and with `mailto:a@b.c,d@e.f?subject=…` as only its addresses. A link without one stays visible. */
const cleaned = (text: string) => text.replace(JUNK, "")
  // The options of a link end at a space, or where the next address of a list starts.
  .replace(/(^|[\s<,;，；、])mailto:([^\s<>?"]*)(?:\?(?:[^\s<>",;]|[,;](?![^\s<>",;]*@))*)?/gi, (link, before: string, list: string) => /[^,;，；、]/.test(list) ? before + list.split(",").map(decoded).join(",") : link);

/**
 * Splits on commas, semicolons (also the wide ones of Chinese and Japanese) and new lines, except inside a quoted name
 * or `<…>`. A quote or bracket that is never closed on its line is ordinary text, so it cannot swallow the addresses
 * after it. Outlook writes `Visser, Mark <mark@example.com>; …`: a part without an address, right before a name with
 * one, is the last name of that person. In a list divided by commas it is a person of its own.
 */
function splitEntries(raw: string): { entries: string[]; hasSeparator: boolean } {
  const text = cleaned(raw);
  const parts: { text: string; before: string }[] = [];
  let before = "";
  let start = 0;
  let isEmpty = true;
  // Each search is remembered: text full of marks that are never closed would otherwise be read again for every mark.
  const finder = (mark: RegExp) => {
    let found = -1;
    return (from: number) => {
      if (from > found) {
        mark.lastIndex = from;
        found = mark.exec(text)?.index ?? text.length;
      }
      return found;
    };
  };
  const nextBracket = finder(/[>\r\n]/g);
  const nextSeparator = finder(/[,;，；、\r\n]/g);
  let quote = -1;
  const nextQuote = (from: number) => {
    if (from > quote) for (quote = from; quote < text.length && !/["\r\n]/.test(text[quote]!);) quote += text[quote] === "\\" ? 2 : 1;
    return quote;
  };
  const finish = (index: number) => parts.push({ text: text.slice(start, index).trim(), before });
  for (let index = 0; index < text.length; index++) {
    const char = text[index]!;
    if (char === '"' && isEmpty && text[nextQuote(index + 1)] === '"') index = quote;
    // A list inside brackets means the bracket was never closed where it should have been.
    else if (char === "<" && text[nextBracket(index + 1)] === ">" && nextSeparator(index) > nextBracket(index + 1)) index = nextBracket(index + 1);
    else if (/[,;，；、\r\n]/.test(char)) {
      finish(index);
      before = char;
      start = index + 1;
      isEmpty = true;
      continue;
    }
    if (/\S/.test(char)) isEmpty = false;
  }
  finish(text.length);
  const entries: string[] = [];
  const dividesByComma = (part: { text: string; before: string } | undefined) => part !== undefined && /[,，、]/.test(part.before);
  for (let index = 0; index < parts.length; index++) {
    const { text: part } = parts[index]!;
    const next = parts[index + 1];
    const after = parts[index + 2];
    const isLastName = part && next?.before === "," && /^[^"'<@][^<@]*<[^<>]+>$/.test(next.text) && !/[@<>"]/.test(part)
      && !(dividesByComma(parts[index]) && parts[index - 1]!.text) && !(dividesByComma(after) && after!.text);
    if (isLastName) index++;
    if (part) entries.push(isLastName ? `"${part}, ${next.text.replace(/\s*</, '" <')}` : part);
  }
  return { entries, hasSeparator: parts.length > 1 };
}

/** The address alone. New lines and tabs stay: without them two addresses would become one. */
const bareAddress = (text: string) => text.replace(/(?![\t\n\v\f\r])[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/gu, "").trim();

function parseEntry(entry: string): Recipient[] {
  const [, before, inside] = /^([^<]*|".*"\s*)<([^<>]*)>$/s.exec(entry) ?? [];
  const email = bareAddress(inside ?? "");
  if (before !== undefined && email) {
    const quoted = /^"(.*)"$/s.exec(before.trim())?.[1];
    // Outlook puts some names in single quotes.
    const name = (quoted?.replace(/\\(.)/g, "$1") ?? before.trim().replace(/^'(.+)'$/s, "$1")).trim();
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
  return splitEntries(text).entries.flatMap(parseEntry);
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
  let end = pasted.length;
  while ("\r\n".includes(pasted[end - 1]!)) end--;
  const text = pasted.slice(0, end);
  const { hasSeparator } = splitEntries(text);
  const whole = before + text + after;
  const complete = (part: string) => parseRecipients(part).every(({ email }) => isEmailAddress(email));
  if (!hasSeparator) return whole.trim() && complete(whole) ? whole : null;
  // A finished address next to the pasted list is a recipient of its own, not the start of the first one.
  const divide = (part: string) => part.trim() !== "" && complete(part);
  return `${before}${divide(before) ? ";" : ""}${text}${divide(after) ? ";" : ""}${after}`;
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

/**
 * Escaping for email markup. Everything interpolated into `emailHtml` is escaped unless it is itself
 * `EmailHtml`, so a template cannot forget to escape a name, a title or a message someone typed.
 */

/** A symbol, because data from outside (parsed JSON) can never carry one. Shared, so two copies of this module agree. */
const EMAIL_HTML: unique symbol = Symbol.for("revido-kit-email-html");

/** Markup that is already safe to send. Made only by `emailHtml` and the email blocks. */
export interface EmailHtml {
  readonly [EMAIL_HTML]: true;
  readonly value: string;
}

export type EmailContent = string | number | EmailHtml | null | undefined | false | readonly EmailContent[];

export function escapeEmailText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isEmailHtml(content: unknown): content is EmailHtml {
  return typeof content === "object" && content !== null && (content as EmailHtml)[EMAIL_HTML] === true;
}

/** The text of a value. An object from parsed JSON can carry a `toString` that is not a function, which `String` throws on. @internal */
export function textOf(content: unknown): string {
  try {
    return String(content);
  } catch {
    return "";
  }
}

/** Markup for any content: text is escaped, `EmailHtml` passes through, empty values render nothing. */
export function toEmailMarkup(content: EmailContent): string {
  let markup = "";
  // A list of what is left, not recursion: parsed JSON can nest deeper than the call stack.
  const rest: EmailContent[] = [content];
  while (rest.length > 0) {
    const item = rest.pop();
    if (item === null || item === undefined || item === false) continue;
    if (Array.isArray(item)) for (let index = item.length - 1; index >= 0; index -= 1) rest.push(item[index] as EmailContent);
    else markup += isEmailHtml(item) ? item.value : escapeEmailText(textOf(item));
  }
  return markup;
}

/** Tagged template for email markup: ``emailHtml`Hi <strong>${name}</strong>` `` escapes `name`. */
export function emailHtml(strings: TemplateStringsArray, ...values: EmailContent[]): EmailHtml {
  return { [EMAIL_HTML]: true, value: strings.reduce((out, part, index) => out + toEmailMarkup(values[index - 1]) + part) };
}

/** Whether content would show anything. */
export function hasEmailContent(content: EmailContent): boolean {
  return toEmailMarkup(content).trim().length > 0;
}

/**
 * An address an email may link to or load: absolute http(s) only, without credentials.
 * Anything else (`javascript:`, `data:`, a relative path that has no meaning in an inbox) is `null`.
 */
export function safeEmailUrl(url: string | null | undefined): string | null {
  // Parsed JSON can hold anything here, whatever its type says.
  const trimmed = typeof url === "string" ? url.trim() : "";
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.username || parsed.password ? null : trimmed;
  } catch {
    return null;
  }
}

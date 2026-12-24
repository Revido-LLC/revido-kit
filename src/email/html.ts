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

function isList(content: EmailContent): content is readonly EmailContent[] {
  return Array.isArray(content);
}

/** Markup for any content: text is escaped, `EmailHtml` passes through, empty values render nothing. */
export function toEmailMarkup(content: EmailContent): string {
  if (content === null || content === undefined || content === false) return "";
  if (isList(content)) return content.map(toEmailMarkup).join("");
  if (isEmailHtml(content)) return content.value;
  return escapeEmailText(String(content));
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
  const trimmed = url?.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.username || parsed.password ? null : trimmed;
  } catch {
    return null;
  }
}

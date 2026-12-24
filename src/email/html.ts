/**
 * Escaping for email markup. Everything interpolated into `emailHtml` is escaped unless it is itself
 * `EmailHtml`, so a template cannot forget to escape a name, a title or a message someone typed.
 */

const MARK = "revido-kit-email-html";

/** Markup that is already safe to send. Made only by `emailHtml` and the email blocks. */
export interface EmailHtml {
  readonly kind: typeof MARK;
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
  return typeof content === "object" && content !== null && (content as EmailHtml).kind === MARK;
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
  return { kind: MARK, value: strings.reduce((out, part, index) => out + toEmailMarkup(values[index - 1]) + part) };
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

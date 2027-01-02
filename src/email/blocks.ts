/**
 * The parts of a Revido email. Each returns `EmailHtml` with no outer space: `renderEmail` and
 * `emailSection` own the gaps between blocks. Tables and inline styles are what mail clients support;
 * the `rk-*` classes only carry the dark palette and the phone layout.
 */
import { emailPalette } from "../generated/email";
import { emailHtml, hasEmailContent, safeEmailUrl, toEmailMarkup, type EmailContent, type EmailHtml } from "./html";

const c = emailPalette.light;
const TABLE = emailHtml`role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"`;
const EMPTY = emailHtml``;
/** Marks a row that is one line of a group, so the plain text puts no empty line after it. */
const LINE = "rk-row";

export type EmailTone = "neutral" | "info" | "success" | "warning" | "danger";

const TONES: Record<EmailTone, { text: string; fill: string }> = {
  neutral: { text: c["foreground-secondary"], fill: c["background-sunken"] },
  info: { text: c.info, fill: c["info-subtle"] },
  success: { text: c.success, fill: c["success-subtle"] },
  warning: { text: c.warning, fill: c["warning-subtle"] },
  danger: { text: c.destructive, fill: c["destructive-subtle"] },
};

/** Stack blocks with one even gap. Empty blocks take no space. */
export function emailStack(blocks: readonly EmailContent[], gap = 24): EmailHtml {
  const rows = blocks.filter(hasEmailContent);
  if (rows.length === 0) return EMPTY;
  return emailHtml`<table ${TABLE}>${rows.map((block, index) =>
    emailHtml`<tr><td style="padding: ${index === 0 ? 0 : gap}px 0 0 0;">${block}</td></tr>`)}</table>`;
}

/** Lines that belong together, close to each other: each its own row, because not every mail client keeps space around text. */
function emailLines(lines: readonly EmailContent[], gap: number): EmailHtml {
  return emailHtml`<table ${TABLE}>${lines.filter(hasEmailContent).map((line, index) =>
    emailHtml`<tr class="${LINE}"><td style="padding: ${index === 0 ? 0 : gap}px 0 0 0;">${line}</td></tr>`)}</table>`;
}

export interface EmailTextOptions {
  /** `muted` is for help and small print. */
  tone?: "default" | "muted";
  align?: "start" | "center";
}

/** One paragraph. Line breaks in plain text are kept. */
export function emailText(content: EmailContent, { tone = "default", align = "start" }: EmailTextOptions = {}): EmailHtml {
  if (!hasEmailContent(content)) return EMPTY;
  const muted = tone === "muted";
  const body = typeof content === "string" ? content.split(/\r?\n/).map((line, index) => (index === 0 ? emailHtml`${line}` : emailHtml`<br>${line}`)) : content;
  return emailHtml`<p class="${muted ? "rk-muted" : "rk-text"}" style="margin: 0; font-size: ${muted ? 13 : 16}px; line-height: 1.6; color: ${muted ? c["foreground-tertiary"] : c.foreground};${align === "center" ? " text-align: center;" : ""} overflow-wrap: anywhere;">${body}</p>`;
}

/** Text a person wrote: blank lines start a paragraph, single line breaks are kept. */
export function emailParagraphs(text: string, options: { maxLength?: number } = {}): EmailHtml {
  const { maxLength } = options;
  const trimmed = text.trim();
  const shown = maxLength !== undefined && Array.from(trimmed).length > maxLength ? `${cutAtWord(trimmed, maxLength)}…` : trimmed;
  return emailStack(shown.split(/\r?\n[^\S\n]*\r?\n\s*/).map((paragraph) => emailText(paragraph.trim())), 14);
}

function cutAtWord(text: string, maxLength: number): string {
  // Code points, so an emoji at the limit is not cut in half.
  const cut = Array.from(text.slice(0, maxLength * 2)).slice(0, maxLength).join("");
  const space = cut.search(/\s\S*$/);
  return (space > maxLength * 0.8 ? cut.slice(0, space) : cut).trimEnd();
}

/** A text link. Shows only its label when the address is not safe. */
export function emailLink(label: EmailContent, href: string | null | undefined): EmailHtml {
  const url = safeEmailUrl(href);
  return url ? emailHtml`<a href="${url}" class="rk-link" style="color: ${c["primary-text"]}; text-decoration: underline;">${label}</a>` : emailHtml`${label}`;
}

/** The address written out, for when a button does not work. */
export function emailFallbackLink(href: string | null | undefined, label: string): EmailHtml {
  const url = safeEmailUrl(href);
  return url ? emailText(emailHtml`${label} <a href="${url}" class="rk-link" style="color: ${c["primary-text"]}; word-break: break-all;">${url}</a>`, { tone: "muted" }) : EMPTY;
}

export interface EmailAction {
  label: string;
  href: string | null | undefined;
}

/** The main action, and at most one quieter one. They stack on a phone. An action without a safe address is left out. */
export function emailActions(primary: EmailAction, secondary?: EmailAction | null): EmailHtml {
  const cell = (action: EmailAction | null | undefined, isPrimary: boolean) => {
    const url = safeEmailUrl(action?.href);
    if (!action || !url) return EMPTY;
    const look = isPrimary
      ? `background-color: ${c.primary}; border: 1px solid ${c.primary}; color: ${c["primary-foreground"]};`
      : `background-color: ${c["background-raised"]}; border: 1px solid ${c["border-strong"]}; color: ${c.foreground};`;
    return emailHtml`<td class="rk-action" style="padding: 0 12px 0 0;"><a href="${url}" class="${isPrimary ? "rk-button" : "rk-button-quiet"}" style="display: inline-block; padding: 13px 24px; border-radius: 9999px; ${look} font-size: 15px; line-height: 18px; font-weight: 600; text-align: center; text-decoration: none;">${action.label}</a></td>`;
  };
  const cells = emailHtml`${cell(primary, true)}${cell(secondary, false)}`;
  return hasEmailContent(cells) ? emailHtml`<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="rk-actions"><tr>${cells}</tr></table>` : EMPTY;
}

export interface EmailDetail {
  label: string;
  value: EmailContent;
}

/** Labelled facts, one per line. Rows without a value are left out. */
export function emailDetails(rows: readonly EmailDetail[]): EmailHtml {
  const shown = rows.filter((row) => hasEmailContent(row.value));
  if (shown.length === 0) return EMPTY;
  return emailHtml`<table ${TABLE}>${shown.map((row) =>
    emailHtml`<tr><td valign="top" width="112" class="rk-muted rk-line" style="padding: 10px 16px 10px 0; border-top: 1px solid ${c.border}; font-size: 14px; line-height: 1.5; color: ${c["foreground-tertiary"]};">${row.label}</td><td valign="top" class="rk-text rk-line" style="padding: 10px 0; border-top: 1px solid ${c.border}; font-size: 14px; line-height: 1.5; color: ${c.foreground}; overflow-wrap: anywhere;">${row.value}</td></tr>`)}</table>`;
}

/** A titled group of blocks. */
export function emailSection(title: string, ...blocks: EmailContent[]): EmailHtml {
  if (!blocks.some(hasEmailContent)) return EMPTY;
  return emailStack([
    emailHtml`<h2 class="rk-text" style="margin: 0; font-size: 16px; line-height: 1.4; font-weight: 600; color: ${c.foreground};">${title}</h2>`,
    ...blocks,
  ], 10);
}

/** A tinted box for something the reader must not miss: a reason, a warning, a deadline. */
export function emailNotice(notice: { title?: string; body: EmailContent; tone?: EmailTone }): EmailHtml {
  const tone = notice.tone ?? "neutral";
  const { text, fill } = TONES[tone];
  if (!hasEmailContent(notice.body) && !notice.title) return EMPTY;
  const title = notice.title && emailHtml`<p class="rk-tone-${tone}" style="margin: 0; font-size: 14px; line-height: 1.5; font-weight: 600; color: ${text};">${notice.title}</p>`;
  const body = hasEmailContent(notice.body) && emailHtml`<div class="rk-text" style="font-size: 14px; line-height: 1.6; color: ${c.foreground}; overflow-wrap: anywhere;">${notice.body}</div>`;
  return emailHtml`<table ${TABLE}><tr><td class="rk-fill-${tone}" style="padding: 14px 16px; border-radius: 8px; background-color: ${fill};">${emailLines([title, body], 4)}</td></tr></table>`;
}

const MARKS = { bullet: "•", check: "✓" } as const;

/** Short points, decisions or numbered steps. */
export function emailList(items: readonly EmailContent[], { marker = "bullet" }: { marker?: "bullet" | "check" | "number" } = {}): EmailHtml {
  const shown = items.filter(hasEmailContent);
  if (shown.length === 0) return EMPTY;
  return emailHtml`<table ${TABLE}>${shown.map((item, index) =>
    emailHtml`<tr><td valign="top" width="24" class="rk-muted" style="padding: ${index === 0 ? 0 : 8}px 0 0 0; font-size: 15px; line-height: 1.6; color: ${c["foreground-tertiary"]};">${marker === "number" ? `${index + 1}.` : MARKS[marker]}</td><td valign="top" class="rk-text" style="padding: ${index === 0 ? 0 : 8}px 0 0 0; font-size: 15px; line-height: 1.6; color: ${c.foreground}; overflow-wrap: anywhere;">${item}</td></tr>`)}</table>`;
}

export interface EmailItem {
  title: EmailContent;
  /** What kind of thing it is, who has it, when: short facts under or over the title. */
  meta?: readonly EmailContent[];
  href?: string | null;
  /** Text of the item's link. */
  linkLabel?: string;
}

/** Separate things in a list, each with its own facts and link: updates in a digest, tasks after a meeting. */
export function emailItems(items: readonly EmailItem[]): EmailHtml {
  if (items.length === 0) return EMPTY;
  return emailHtml`<table ${TABLE}>${items.map((item) => {
    const meta = (item.meta ?? []).filter(hasEmailContent).map((part, index) => (index === 0 ? part : emailHtml` · ${part}`));
    const link = safeEmailUrl(item.href) && emailLink(item.linkLabel ?? "Open", item.href);
    return emailHtml`<tr><td class="rk-line" style="padding: 12px 0; border-top: 1px solid ${c.border};">${emailLines([
      emailLines([
        emailHtml`<p class="rk-text" style="margin: 0; font-size: 15px; line-height: 1.5; color: ${c.foreground}; overflow-wrap: anywhere;">${item.title}</p>`,
        meta.length > 0 && emailHtml`<p class="rk-muted" style="margin: 0; font-size: 13px; line-height: 1.5; color: ${c["foreground-tertiary"]};">${meta}</p>`,
      ], 2),
      link && emailHtml`<p style="margin: 0; font-size: 14px; line-height: 1.5;">${link}</p>`,
    ], 4)}</td></tr>`;
  })}</table>`;
}

/** Two or three headline numbers side by side. */
export function emailStats(stats: readonly { value: string | number; label: string }[]): EmailHtml {
  if (stats.length === 0) return EMPTY;
  const width = `${Math.floor(100 / stats.length)}%`;
  return emailHtml`<table ${TABLE}><tr>${stats.map((stat) =>
    emailHtml`<td valign="top" width="${width}" class="rk-line" style="padding: 14px 12px 0 0; border-top: 1px solid ${c.border};">${emailLines([
      emailHtml`<p class="rk-text" style="margin: 0; font-size: 28px; line-height: 1.2; font-weight: 600; color: ${c.foreground};">${stat.value}</p>`,
      emailHtml`<p class="rk-muted" style="margin: 0; font-size: 13px; line-height: 1.5; color: ${c["foreground-tertiary"]};">${stat.label}</p>`,
    ], 4)}</td>`)}</tr></table>`;
}

export interface EmailImage {
  /** An absolute address, or `cid:<id>` for an image attached to the same message. */
  src: string;
  alt: string;
  href?: string | null;
  caption?: string;
}

/** A picture across the full width, with an outline so a white screenshot has an edge. */
export function emailImage({ src, alt, href, caption }: EmailImage): EmailHtml {
  const source = typeof src === "string" && /^cid:[\w.@-]+$/.test(src) ? src : safeEmailUrl(src);
  if (!source) return EMPTY;
  const image = emailHtml`<img src="${source}" alt="${alt}" width="536" class="rk-image" style="display: block; box-sizing: border-box; width: 100%; max-width: 100%; height: auto; border: 1px solid ${c["border-strong"]}; border-radius: 6px; color: ${c["foreground-tertiary"]}; font-size: 13px;">`;
  const url = safeEmailUrl(href);
  return emailStack([url ? emailHtml`<a href="${url}" style="display: block; text-decoration: none;">${image}</a>` : image, caption && emailText(caption, { tone: "muted" })], 8);
}

export interface EmailBadge {
  label: string;
  tone?: EmailTone;
}

/** A small status label, shown beside the byline. */
export function emailBadge({ label, tone = "neutral" }: EmailBadge): EmailHtml {
  const { text, fill } = TONES[tone];
  return emailHtml`<span class="rk-fill-${tone} rk-tone-${tone}" style="display: inline-block; padding: 2px 10px; border-radius: 9999px; background-color: ${fill}; color: ${text}; font-size: 13px; line-height: 18px; font-weight: 600; white-space: nowrap;">${label}</span>`;
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
const readEntities = (text: string) => text.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity]!);

/**
 * Plain-text version of email markup, for the text alternative of a message. It reads the markup once,
 * tag by tag; text a person typed is escaped by then, so every `<` starts a tag that this module wrote.
 */
export function emailMarkupToText(content: EmailContent): string {
  const markup = toEmailMarkup(content);
  let out = "";
  let link: { href: string; start: number } | null = null;
  const rows: boolean[] = [];
  let isAfterAction = false;
  let at = 0;
  while (at < markup.length) {
    const open = markup.indexOf("<", at);
    out += readEntities(markup.slice(at, open < 0 ? undefined : open));
    if (open < 0) break;
    const close = markup.indexOf(">", open);
    if (close < 0) break;
    const tag = markup.slice(open + 1, close);
    at = close + 1;
    if (tag.startsWith("a href=\"")) {
      link = { href: readEntities(tag.slice(8, tag.indexOf("\"", 8))), start: out.length };
    } else if (tag === "/a" && link) {
      const label = out.slice(link.start).trim();
      out = out.slice(0, link.start) + (!label || label === link.href ? label : `${label}: ${link.href}`);
      link = null;
    } else if (tag === "tr" || tag.startsWith("tr ")) {
      isAfterAction = false;
      rows.push(tag === `tr class="${LINE}"`);
    } else if (tag === "/tr" && rows.pop()) {
      out = `${out.trimEnd()}\n`;
    } else if (tag === "br" || ["/p", "/h1", "/h2", "/tr", "/div"].includes(tag)) {
      out += "\n";
    } else if (tag.startsWith("td class=\"rk-action\"")) {
      // Two addresses on one line read as one, and some mail programs make one link of them.
      if (isAfterAction) out = `${out.trimEnd()}\n`;
      isAfterAction = true;
    } else if (tag === "/td") {
      out += " ";
    }
  }
  return out.split("\n").map((line) => line.trimEnd()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

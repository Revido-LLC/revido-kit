import { Link, type LinkProps } from "../link/link";
import { isSafeHref } from "../../lib/safe-href";

export type InlineRichTextToken =
  | { type: "text"; text: string }
  | { type: "bold"; children: InlineRichTextToken[] }
  | { type: "link"; url: string; children: InlineRichTextToken[] };

const LINK = /^\[((?:[^\[\]]|\[[^\[\]]*\])+)\]\((https?:\/\/(?:[^\s()]|\([^\s()]*\))+)\)/;
const BOLD = /^\*\*((?:(?!\*\*)[\s\S])+?)\*\*/;
const BARE_URL = /^https?:\/\/\S+$/;

function tokenize(text: string, allowLink: boolean, allowBold: boolean): InlineRichTextToken[] {
  const tokens: InlineRichTextToken[] = [];
  let literal = "";
  let index = 0;
  function flush() {
    if (literal) tokens.push({ type: "text", text: literal });
    literal = "";
  }
  while (index < text.length) {
    const rest = text.slice(index);
    const link = allowLink ? LINK.exec(rest) : null;
    if (link) {
      flush();
      tokens.push({ type: "link", url: link[2]!, children: tokenize(link[1]!, false, true) });
      index += link[0].length;
      continue;
    }
    const bold = allowBold ? BOLD.exec(rest) : null;
    if (bold) {
      flush();
      tokens.push({ type: "bold", children: tokenize(bold[1]!, true, false) });
      index += bold[0].length;
      continue;
    }
    literal += text[index];
    index += 1;
  }
  flush();
  return tokens;
}

/** Parse only Markdown links and bold; return literal text for every other character. */
export function parseInlineRichText(text: string): InlineRichTextToken[] {
  const trimmed = text.trim();
  if (BARE_URL.test(trimmed)) {
    const urlStart = text.indexOf(trimmed);
    const label = trimmed.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return [
      ...(urlStart ? [{ type: "text" as const, text: text.slice(0, urlStart) }] : []),
      { type: "link", url: trimmed, children: [{ type: "text", text: label }] },
      ...(urlStart + trimmed.length < text.length ? [{ type: "text" as const, text: text.slice(urlStart + trimmed.length) }] : []),
    ];
  }
  return tokenize(text, true, true);
}

export interface InlineRichTextProps {
  /** The text. Anything that is not a link or bold is rendered literally. */
  children: string;
  /**
   * Map a link's URL before rendering. Return an in-app path to keep navigation inside the app (through the Kit router); return nothing to keep the URL as written.
   * The text is written by a model or a user, so map only URLs whose origin you trust. A result is used only if it is a path with one leading slash or an http(s) URL; anything else (`//host`, `javascript:`) is ignored and the original URL is kept.
   */
  resolveHref?: (url: string) => string | undefined;
  /** Passed to every `Link`. @default "default" */
  linkVariant?: LinkProps["variant"];
}

/** Accept a resolved href only as an in-app path (one leading slash) or an http(s) URL; otherwise keep the URL as written. */
function safeHref(resolved: string | undefined, url: string): string {
  return isSafeHref(resolved) ? resolved : url;
}

function plainTextLength(tokens: InlineRichTextToken[]): number {
  return tokens.reduce((length, token) => length + (token.type === "text" ? token.text.length : plainTextLength(token.children)), 0);
}

function renderTokens(tokens: InlineRichTextToken[], resolveHref: InlineRichTextProps["resolveHref"], linkVariant: InlineRichTextProps["linkVariant"]) {
  return tokens.map((token, index) => {
    if (token.type === "text") return token.text;
    if (token.type === "bold") return <strong key={index} className="font-semibold">{renderTokens(token.children, resolveHref, linkVariant)}</strong>;
    return <Link key={index} href={safeHref(resolveHref?.(token.url), token.url)} variant={linkVariant} className={plainTextLength(token.children) <= 24 ? "whitespace-nowrap" : undefined}>{renderTokens(token.children, resolveHref, linkVariant)}</Link>;
  });
}

/**
 * One short model- or user-written value with links and bold. Use in table cells,
 * fields and rows; multi-paragraph content belongs in Prose, and known URLs use Link.
 * Renders React nodes only and never interprets input as HTML.
 */
export function InlineRichText({ children, resolveHref, linkVariant = "default" }: InlineRichTextProps) {
  // One inline wrapper keeps the tokens in a single inline formatting context:
  // in a flex parent, bare text nodes between a link and bold would be dropped
  // as anonymous flex items and the words would run together.
  return <span data-slot="inline-rich-text" className="inline">{renderTokens(parseInlineRichText(children), resolveHref, linkVariant)}</span>;
}

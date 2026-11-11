import { applyEditorProfile, type EditorProfileInput } from "../profiles";
import { isSafeRichUrl, validateRichDoc, type RichDoc, type RichMark, type RichNode } from "./schema";
import { elementAlignment, elementTextStyle, textStyleCss } from "./text-style";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const decode = (text: string) => text.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (raw, entity: string) => {
  if (entity[0] !== "#") return ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" } as Record<string, string>)[entity.toLowerCase()] ?? raw;
  const code = entity[1]?.toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
  return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff) ? String.fromCodePoint(code) : "\ufffd";
});
const markTags: Record<string, string> = { bold: "strong", italic: "em", underline: "u", strike: "s", code: "code" };
/** Minimal escaped email HTML. Only safe links, alignment, literal text styles and the channel's allowed subset survive. No DOM is required. */
export function toHtml(doc: RichDoc, { profile = "email" }: { profile?: EditorProfileInput } = {}): string {
  const render = (node: RichNode): string => {
    let children = (node.content ?? []).map(render).join("");
    if (node.type === "text") children = escapeHtml(node.text ?? "");
    else if (node.type === "hardBreak") return "<br>";
    else {
      const tag = ({ paragraph: "p", blockquote: "blockquote", bulletList: "ul", orderedList: "ol", listItem: "li", codeBlock: "pre" } as Record<string, string>)[node.type];
      if (tag) {
        const alignment = node.type === "paragraph" && ["left", "center", "right", "justify"].includes(String(node.attrs?.textAlign)) ? ` style="text-align: ${node.attrs!.textAlign}"` : "";
        const start = node.type === "orderedList" && Number.isSafeInteger(node.attrs?.start) && Number(node.attrs?.start) > 0 && node.attrs?.start !== 1 ? ` start="${node.attrs!.start}"` : "";
        children = `<${tag}${alignment}${start}>${node.type === "codeBlock" ? `<code>${children}</code>` : children}</${tag}>`;
      }
    }
    for (const mark of [...(node.marks ?? [])].reverse()) {
      if (mark.type === "link" && isSafeRichUrl(mark.attrs?.href)) children = `<a href="${escapeHtml(mark.attrs.href)}">${children}</a>`;
      else if (mark.type === "textStyle") {
        const style = textStyleCss(mark.attrs);
        if (style) children = `<span style="${escapeHtml(style)}">${children}</span>`;
      }
      else if (markTags[mark.type]) children = `<${markTags[mark.type]}>${children}</${markTags[mark.type]}>`;
    }
    return children;
  };
  // HTML has a deliberately smaller vocabulary even when a custom profile enables other editor nodes.
  const email = applyEditorProfile(applyEditorProfile(doc, profile), "email");
  return email.content.map(render).join("");
}

interface ElementNode { tag: string; attrs: Record<string, string>; children: (ElementNode | string)[] }
const blockTags = new Set(["p", "div", "blockquote", "ul", "ol", "li", "pre", "h1", "h2", "h3", "h4", "h5", "h6", "table", "tr", "td", "th"]);
const MAX_LINKS = 200;
/**
 * Parse the email HTML subset into canonical JSON. Scripts/styles, event handlers and unsupported attributes are
 * discarded (inline styles keep only literal text styles, read with the linear-time helpers in `text-style.ts`, and
 * alignment); never executes HTML. This is a small subset reader, not a browser HTML parser: it does not apply the
 * HTML parsing rules for omitted or misnested tags, and it is not hardened for hostile or unusual HTML. Do not use it
 * as a server-side gate for untrusted HTML; validate its output with `validateRichDoc` (which every result passes).
 *
 * Throws a RangeError for input over 1,000,000 characters, nesting deeper than 100 elements, or HTML whose document
 * `validateRichDoc` would refuse ("HTML cannot be stored: …"). Links beyond 200 keep their text.
 */
export function fromHtml(html: string): RichDoc {
  if (html.length > 1_000_000) throw new RangeError("HTML exceeds the 1,000,000-character limit");
  const root: ElementNode = { tag: "root", attrs: {}, children: [] };
  const stack = [root];
  // This is a subset reader, not a browser HTML renderer. Unknown containers are unwrapped.
  const tokens = html.replace(/<!--[\s\S]*?(?:-->|$)/g, "").replace(/<(script|style|iframe|object|template)\b[^<>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, "").match(/<(?:[^<>"']|"[^"]*"|'[^']*')*>|[^<]+|</g) ?? [];
  for (const token of tokens) {
    const close = /^<\/\s*([\w-]+)\s*>$/.exec(token);
    if (close) {
      const index = stack.map((node) => node.tag).lastIndexOf(close[1]!.toLowerCase());
      if (index > 0) stack.length = index;
      continue;
    }
    // Doctype, XML declarations, CDATA and Outlook/Word conditionals (<![if …]>, <![endif]>) are never shown.
    if (token[0] === "<" && (token[1] === "!" || token[1] === "?") && token.length > 2) continue;
    // The token ends with ">": read the name, then the rest without a lazy pattern (linear on long runs of spaces).
    const open = /^<([\w-]+)\b([\s\S]*)>$/.exec(token);
    if (!open) { stack.at(-1)!.children.push(decode(token)); continue; }
    const tag = open[1]!.toLowerCase();
    if (tag.startsWith("!")) continue;
    const attrs: Record<string, string> = {};
    // An attribute name starts after whitespace, so a long run of name characters is scanned once.
    for (const match of open[2]!.matchAll(/(?:^|\s)([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)) attrs[match[1]!.toLowerCase()] = decode(match[2] ?? match[3] ?? match[4] ?? "");
    const element = { tag, attrs, children: [] };
    stack.at(-1)!.children.push(element);
    // Only a tag ending "/>" closes itself (<b / > still opens).
    if (!["br", "hr", "img", "input", "meta", "link", "wbr"].includes(tag) && !token.endsWith("/>")) {
      if (stack.length >= 100) throw new RangeError("HTML is too deeply nested");
      stack.push(element);
    }
  }
  let links = 0;
  const inline = (nodes: (ElementNode | string)[], marks: RichMark[] = [], pre = false): RichNode[] => nodes.flatMap((node): RichNode[] => {
    if (typeof node === "string") {
      const text = pre ? node : node.replace(/[\t\r\n ]+/g, " ");
      return text ? [{ type: "text", text, ...(marks.length ? { marks } : {}) }] : [];
    }
    if (node.tag === "br") return [{ type: "hardBreak" }];
    if (node.tag === "img") return node.attrs.alt ? [{ type: "text", text: node.attrs.alt }] : [];
    const type = ({ strong: "bold", b: "bold", em: "italic", i: "italic", u: "underline", s: "strike", strike: "strike", del: "strike", code: "code" } as Record<string, string>)[node.tag];
    const link = node.tag === "a" && isSafeRichUrl(node.attrs.href) && links < MAX_LINKS;
    if (link) links++;
    const mark = link ? { type: "link", attrs: { href: node.attrs.href } } : type ? { type } : null;
    const next = mark && !marks.some((m) => m.type === mark.type) ? [...marks, mark] : marks;
    // Literal text styles on any inline element; an inner value overrides the outer one, attribute by attribute.
    const style = elementTextStyle(node.tag, node.attrs);
    if (!Object.keys(style).length) return inline(node.children, next, pre);
    const outer = next.find((m) => m.type === "textStyle");
    return inline(node.children, [...next.filter((m) => m !== outer), { type: "textStyle", attrs: { ...outer?.attrs, ...style } }], pre);
  });
  const blocks = (nodes: (ElementNode | string)[]): RichNode[] => {
    const out: RichNode[] = [];
    let pending: (ElementNode | string)[] = [];
    const flush = () => {
      if (pending.some((node) => typeof node !== "string" || node.trim())) out.push({ type: "paragraph", content: inline(pending) });
      pending = [];
    };
    for (const node of nodes) {
      if (typeof node === "string" || !blockTags.has(node.tag)) { pending.push(node); continue; }
      flush();
      if (node.tag === "ul" || node.tag === "ol") {
        const items = node.children.filter((child): child is ElementNode => typeof child !== "string" && child.tag === "li");
        if (items.length) out.push({ type: node.tag === "ul" ? "bulletList" : "orderedList", ...(node.tag === "ol" ? { attrs: { start: /^\d+$/.test(node.attrs.start ?? "") && Number(node.attrs.start) > 0 ? Number(node.attrs.start) : 1 } } : {}), content: items.map((item) => {
          const content = blocks(item.children);
          return { type: "listItem", content: content[0]?.type === "paragraph" ? content : [{ type: "paragraph" }, ...content] };
        }) });
      } else if (node.tag === "blockquote") { const content = blocks(node.children); out.push({ type: "blockquote", content: content.length ? content : [{ type: "paragraph" }] }); }
      else if (node.tag === "pre") {
        const text = inline(node.children, [], true).map((part) => part.type === "hardBreak" ? "\n" : part.text ?? "").join("");
        out.push({ type: "codeBlock", ...(text ? { content: [{ type: "text", text }] } : {}) });
      } else if (node.tag === "p" || /^h[1-6]$/.test(node.tag)) {
        const alignment = elementAlignment(node.attrs);
        out.push({ type: "paragraph", ...(alignment ? { attrs: { textAlign: alignment } } : {}), content: inline(node.children) });
      } else for (const block of blocks(node.children)) out.push(block);
    }
    flush();
    return out;
  };
  const content = blocks(root.children);
  const doc: RichDoc = { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
  // Never hand out a document the gate would refuse (for example one over its size limit).
  const result = validateRichDoc(doc);
  if (!result.ok) throw new RangeError(`HTML cannot be stored: ${result.reason}`);
  return doc;
}

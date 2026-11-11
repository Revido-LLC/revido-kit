import { applyEditorProfile, type EditorProfileInput } from "../profiles";
import { isSafeRichUrl, type RichDoc, type RichMark, type RichNode } from "./schema";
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
/** Elements that start a new block; the editor's paste uses the same set. */
export const HTML_BLOCK_TAGS: ReadonlySet<string> = new Set(["p", "div", "blockquote", "ul", "ol", "li", "pre", "h1", "h2", "h3", "h4", "h5", "h6", "table", "thead", "tbody", "tfoot", "tr", "td", "th", "hr", "center", "section", "article", "header", "footer", "main", "aside", "nav", "figure", "figcaption", "address", "dl", "dt", "dd", "form", "fieldset", "html", "body"]);
const blockTags = HTML_BLOCK_TAGS;
/** Parse the email HTML subset into canonical JSON. Scripts/styles, event handlers and unsupported attributes are discarded (inline styles keep only literal text styles and alignment); never executes HTML. */
export function fromHtml(html: string): RichDoc {
  if (html.length > 1_000_000) throw new RangeError("HTML exceeds the 1,000,000-character limit");
  const root: ElementNode = { tag: "root", attrs: {}, children: [] };
  const stack = [root];
  // This is a subset reader, not a browser HTML renderer. Unknown containers are unwrapped.
  const tokens = html.replace(/<!--[\s\S]*?(?:-->|$)/g, "").replace(/<(script|style|iframe|object|template)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, "").replace(/<head\b[^>]*>[\s\S]*?(?:<\/head\s*>|(?=<body\b)|$)/gi, "").match(/<(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+|</g) ?? [];
  for (const token of tokens) {
    const close = /^<\/\s*([\w-]+)\s*>$/.exec(token);
    if (close) {
      const index = stack.map((node) => node.tag).lastIndexOf(close[1]!.toLowerCase());
      if (index > 0) stack.length = index;
      continue;
    }
    const open = /^<([\w-]+)\b([\s\S]*?)\/?\s*>$/.exec(token);
    if (!open) { stack.at(-1)!.children.push(decode(token)); continue; }
    const tag = open[1]!.toLowerCase();
    if (tag.startsWith("!")) continue;
    const attrs: Record<string, string> = {};
    for (const match of open[2]!.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g)) attrs[match[1]!.toLowerCase()] = decode(match[2] ?? match[3] ?? match[4] ?? "");
    const element = { tag, attrs, children: [] };
    stack.at(-1)!.children.push(element);
    if (!["br", "hr", "img", "input", "meta", "link", "wbr"].includes(tag) && !/\/>$/.test(token)) {
      if (stack.length >= 100) throw new RangeError("HTML is too deeply nested");
      stack.push(element);
    }
  }
  // Block and inline elements pass their text style down (an inner value overrides the outer one, attribute by
  // attribute) and block elements pass their alignment to the paragraphs inside them, like the editor's paste.
  const styled = (marks: RichMark[], node: ElementNode): RichMark[] => {
    const style = elementTextStyle(node.tag, node.attrs);
    if (!Object.keys(style).length) return marks;
    const outer = marks.find((m) => m.type === "textStyle");
    return [...marks.filter((m) => m !== outer), { type: "textStyle", attrs: { ...outer?.attrs, ...style } }];
  };
  // An inline element's own mark and style added to the marks around it.
  const marked = (marks: RichMark[], node: ElementNode): RichMark[] => {
    const type = ({ strong: "bold", b: "bold", em: "italic", i: "italic", u: "underline", s: "strike", strike: "strike", del: "strike", code: "code" } as Record<string, string>)[node.tag];
    const mark = node.tag === "a" && isSafeRichUrl(node.attrs.href) ? { type: "link", attrs: { href: node.attrs.href } } : type ? { type } : null;
    return styled(mark && !marks.some((m) => m.type === mark.type) ? [...marks, mark] : marks, node);
  };
  const text = (value: string, marks: RichMark[]): RichNode[] => value ? [{ type: "text", text: value, ...(marks.length ? { marks } : {}) }] : [];
  const inline = (nodes: (ElementNode | string)[], marks: RichMark[] = [], pre = false): RichNode[] => nodes.flatMap((node): RichNode[] => {
    if (typeof node === "string") return text(pre ? node : node.replace(/[\t\r\n ]+/g, " "), marks);
    if (node.tag === "br") return [{ type: "hardBreak" }];
    if (node.tag === "img") return text(node.attrs.alt ?? "", marks);
    return inline(node.children, marked(marks, node), pre);
  });
  // An inline or unknown element holding blocks (a styled <span> around paragraphs, <html>) keeps their breaks.
  const holdsBlocks = (node: ElementNode): boolean => node.children.some((child) => typeof child !== "string" && (blockTags.has(child.tag) || holdsBlocks(child)));
  type Context = { marks: RichMark[]; align: string | null };
  const paragraph = (align: string | null, content: RichNode[]): RichNode => ({ type: "paragraph", ...(align ? { attrs: { textAlign: align } } : {}), content });
  const blocks = (nodes: (ElementNode | string)[], context: Context = { marks: [], align: null }): RichNode[] => {
    const out: RichNode[] = [];
    let pending: (ElementNode | string)[] = [];
    const flush = () => {
      if (pending.some((node) => typeof node !== "string" || node.trim())) out.push(paragraph(context.align, inline(pending, context.marks)));
      pending = [];
    };
    for (const node of nodes) {
      if (typeof node === "string" || (!blockTags.has(node.tag) && !holdsBlocks(node))) { pending.push(node); continue; }
      flush();
      if (!blockTags.has(node.tag)) { out.push(...blocks(node.children, { marks: marked(context.marks, node), align: context.align })); continue; }
      const inner: Context = { marks: styled(context.marks, node), align: elementAlignment(node.attrs) ?? context.align };
      if (node.tag === "ul" || node.tag === "ol") {
        const items = node.children.filter((child): child is ElementNode => typeof child !== "string" && child.tag === "li");
        if (items.length) out.push({ type: node.tag === "ul" ? "bulletList" : "orderedList", ...(node.tag === "ol" ? { attrs: { start: /^\d+$/.test(node.attrs.start ?? "") && Number(node.attrs.start) > 0 ? Number(node.attrs.start) : 1 } } : {}), content: items.map((item) => {
          const content = blocks(item.children, { marks: styled(inner.marks, item), align: elementAlignment(item.attrs) ?? inner.align });
          return { type: "listItem", content: content[0]?.type === "paragraph" ? content : [{ type: "paragraph" }, ...content] };
        }) });
      } else if (node.tag === "blockquote") { const content = blocks(node.children, inner); out.push({ type: "blockquote", content: content.length ? content : [{ type: "paragraph" }] }); }
      else if (node.tag === "pre") {
        const text = inline(node.children, [], true).map((part) => part.type === "hardBreak" ? "\n" : part.text ?? "").join("");
        out.push({ type: "codeBlock", ...(text ? { content: [{ type: "text", text }] } : {}) });
      } else if (node.tag === "p" || /^h[1-6]$/.test(node.tag)) out.push(paragraph(inner.align, inline(node.children, inner.marks)));
      else out.push(...blocks(node.children, inner));
    }
    flush();
    return out;
  };
  const content = blocks(root.children);
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

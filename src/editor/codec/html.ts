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
/** Elements that start a new block; the editor's paste uses the same set. */
export const HTML_BLOCK_TAGS: ReadonlySet<string> = new Set(["p", "div", "blockquote", "ul", "ol", "li", "pre", "h1", "h2", "h3", "h4", "h5", "h6", "table", "thead", "tbody", "tfoot", "tr", "td", "th", "hr", "center", "section", "article", "header", "footer", "main", "aside", "nav", "figure", "figcaption", "address", "dl", "dt", "dd", "form", "fieldset", "html", "body"]);
const blockTags = HTML_BLOCK_TAGS;
// Elements whose content is never shown: skipped as raw text up to their end tag.
const RAW_TEXT = new Set(["script", "style", "iframe", "object", "template", "title"]);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
// Content of a document head; the head ends at its end tag or at the first other token, as in a browser.
const HEAD_CONTENT = new Set(["meta", "link", "base", "title", "style", "script", "noscript", "template", "basefont", "bgsound"]);
// Start tags that close an open paragraph (HTML "close a p element"), up to a table or button scope boundary.
const CLOSES_P = new Set(["address", "article", "aside", "blockquote", "center", "details", "dialog", "dir", "div", "dl", "dd", "dt", "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hgroup", "hr", "li", "main", "menu", "nav", "ol", "p", "pre", "section", "summary", "table", "ul"]);
const P_SCOPE = new Set(["td", "th", "table", "caption", "button", "object", "template", "html"]);
const LIST_SCOPE = new Set(["ul", "ol", "dl", "table", "td", "th", "blockquote", "body", "html"]);
const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);
const MAX_LINKS = 200;

/** A tag's name, attributes and whether it closes itself; read without regular expressions over the whole tag. */
function readTag(inner: string): { name: string; attrs: Record<string, string>; selfClosing: boolean } | null {
  const name = /^[\w-]+/.exec(inner)?.[0];
  if (!name) return null;
  const attrs: Record<string, string> = {};
  let i = name.length;
  const space = (c: string | undefined) => c === " " || c === "\t" || c === "\n" || c === "\r" || c === "\f";
  while (i < inner.length) {
    while (i < inner.length && (space(inner[i]) || inner[i] === "/")) i++;
    const from = i;
    while (i < inner.length && !space(inner[i]) && inner[i] !== "=" && inner[i] !== "/") i++;
    const key = inner.slice(from, i).toLowerCase();
    if (!key) { i++; continue; }
    while (i < inner.length && space(inner[i])) i++;
    let value = "";
    if (inner[i] === "=") {
      i++;
      while (i < inner.length && space(inner[i])) i++;
      const quote = inner[i];
      if (quote === '"' || quote === "'") {
        const close = inner.indexOf(quote, i + 1);
        const stop = close < 0 ? inner.length : close;
        value = inner.slice(i + 1, stop);
        i = stop + 1;
      } else {
        const valueFrom = i;
        while (i < inner.length && !space(inner[i])) i++;
        value = inner.slice(valueFrom, i);
      }
    }
    if (/^[\w-]+$/.test(key) && !(key in attrs)) attrs[key] = decode(value);
  }
  return { name: name.toLowerCase(), attrs, selfClosing: inner.trimEnd().endsWith("/") };
}

/**
 * Parse the email HTML subset into canonical JSON. Scripts/styles, event handlers and unsupported attributes are
 * discarded (inline styles keep only literal text styles and alignment); never executes HTML. Reads in linear time:
 * a single pass over the input, quote-aware inside tags, so text inside attribute values is never taken for markup.
 * The result always passes `validateRichDoc`; input that cannot produce such a document throws a RangeError.
 */
export function fromHtml(html: string): RichDoc {
  if (html.length > 1_000_000) throw new RangeError("HTML exceeds the 1,000,000-character limit");
  const root: ElementNode = { tag: "root", attrs: {}, children: [] };
  const stack = [root];
  const lower = html.toLowerCase();
  const addText = (value: string) => { if (value) stack.at(-1)!.children.push(decode(value)); };
  const close = (name: string) => {
    const index = stack.map((node) => node.tag).lastIndexOf(name);
    if (index > 0) stack.length = index;
  };
  // Close the nearest element named `name` above `boundaries`, as the browser's implied end tags do.
  const closeInScope = (names: Set<string>, boundaries: Set<string>) => {
    for (let index = stack.length - 1; index > 0; index--) {
      if (names.has(stack[index]!.tag)) { stack.length = index; return; }
      if (boundaries.has(stack[index]!.tag)) return;
    }
  };
  let inHead = false;
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt < 0) { if (!inHead || html.slice(i).trim()) { inHead = false; addText(html.slice(i)); } break; }
    if (lt > i) {
      const chunk = html.slice(i, lt);
      if (inHead && !chunk.trim()) { i = lt; continue; }
      inHead = false;
      addText(chunk);
    }
    if (lower.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      if (end < 0) break;
      i = end + 3;
      continue;
    }
    const next = html[lt + 1] ?? "";
    if (!/[a-z/!?]/i.test(next)) { addText("<"); i = lt + 1; continue; }
    // Find the tag's end, skipping quoted attribute values. An unterminated tag or quote ends the input.
    let j = lt + 1;
    let gt = -1;
    while (j < html.length) {
      const c = html[j];
      if (c === ">") { gt = j; break; }
      if ((c === '"' || c === "'") && next !== "/") {
        const quote = html.indexOf(c, j + 1);
        if (quote < 0) break;
        j = quote + 1;
      } else j++;
    }
    if (gt < 0) { inHead = false; addText(html.slice(lt)); break; }
    i = gt + 1;
    const inner = html.slice(lt + 1, gt);
    if (next === "!" || next === "?") continue;
    if (next === "/") {
      const name = /^\/\s*([\w-]+)/.exec(inner)?.[1]?.toLowerCase();
      if (!name) continue;
      if (name === "head") { inHead = false; continue; }
      if (inHead && HEAD_CONTENT.has(name)) continue;
      inHead = false;
      close(name);
      continue;
    }
    const tag = readTag(inner);
    if (!tag) continue;
    if (RAW_TEXT.has(tag.name)) {
      if (tag.selfClosing) continue;
      const end = lower.indexOf(`</${tag.name}`, i);
      if (end < 0) break;
      const endGt = html.indexOf(">", end);
      i = endGt < 0 ? html.length : endGt + 1;
      continue;
    }
    if (tag.name === "head") { inHead = true; continue; }
    if (inHead && HEAD_CONTENT.has(tag.name)) continue;
    inHead = false;
    if (CLOSES_P.has(tag.name)) closeInScope(new Set(["p"]), P_SCOPE);
    if (HEADINGS.has(tag.name) && HEADINGS.has(stack.at(-1)!.tag)) stack.pop();
    if (tag.name === "li") closeInScope(new Set(["li"]), LIST_SCOPE);
    if (tag.name === "dd" || tag.name === "dt") closeInScope(new Set(["dd", "dt"]), LIST_SCOPE);
    const element: ElementNode = { tag: tag.name, attrs: tag.attrs, children: [] };
    stack.at(-1)!.children.push(element);
    if (!VOID.has(tag.name) && !tag.selfClosing) {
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
  // An inline element's own mark and style added to the marks around it. Links beyond the gate's limit keep their text.
  let links = 0;
  const marked = (marks: RichMark[], node: ElementNode): RichMark[] => {
    const type = ({ strong: "bold", b: "bold", em: "italic", i: "italic", u: "underline", s: "strike", strike: "strike", del: "strike", code: "code" } as Record<string, string>)[node.tag];
    const link = node.tag === "a" && isSafeRichUrl(node.attrs.href) && !marks.some((m) => m.type === "link") && links < MAX_LINKS;
    if (link) links++;
    const mark = link ? { type: "link", attrs: { href: node.attrs.href } } : type ? { type } : null;
    return styled(mark && !marks.some((m) => m.type === mark.type) ? [...marks, mark] : marks, node);
  };
  const text = (value: string, marks: RichMark[]): RichNode[] => value ? [{ type: "text", text: value, ...(marks.length ? { marks } : {}) }] : [];
  // Adjacent images keep their alt texts apart.
  const inline = (nodes: (ElementNode | string)[], marks: RichMark[] = [], pre = false): RichNode[] => nodes.flatMap((node, index): RichNode[] => {
    if (typeof node === "string") return text(pre ? node : node.replace(/[\t\r\n ]+/g, " "), marks);
    if (node.tag === "br") return [{ type: "hardBreak" }];
    if (node.tag === "img") {
      const previous = nodes[index - 1];
      return text(node.attrs.alt ? `${typeof previous !== "string" && previous?.tag === "img" ? " " : ""}${node.attrs.alt}` : "", marks);
    }
    return inline(node.children, marked(marks, node), pre);
  });
  // An inline or unknown element holding blocks (a styled <span> around paragraphs, <html>) keeps their breaks.
  const holdsBlocks = (node: ElementNode): boolean => node.children.some((child) => typeof child !== "string" && (blockTags.has(child.tag) || holdsBlocks(child)));
  const isBlock = (node: ElementNode | string): node is ElementNode => typeof node !== "string" && (blockTags.has(node.tag) || holdsBlocks(node));
  const hasContent = (content: RichNode[]) => content.some((node) => node.type !== "text" || node.text?.trim());
  // Trim the whitespace at the edges of a line of inline content.
  const trimmed = (content: RichNode[]): RichNode[] => {
    const out = content.map((node) => ({ ...node }));
    const texts = out.filter((node) => node.type === "text"), first = texts[0], last = texts.at(-1);
    if (first?.text) first.text = first.text.trimStart();
    if (last?.text) last.text = last.text.trimEnd();
    return out.filter((node) => node.type !== "text" || node.text);
  };
  // The text of blocks inside a table cell as one line, block boundaries becoming hard breaks.
  const flatten = (nodes: (ElementNode | string)[], marks: RichMark[]): RichNode[] => {
    const lines: RichNode[][] = [];
    let pending: (ElementNode | string)[] = [];
    const push = (content: RichNode[]) => { const line = trimmed(content); if (hasContent(line)) lines.push(line); };
    for (const node of nodes) {
      if (!isBlock(node)) { pending.push(node); continue; }
      push(inline(pending, marks));
      pending = [];
      if (node.tag === "table") for (const row of tableRows(node)) push(rowContent(row, styled(styled(marks, node), row)));
      else push(flatten(node.children, blockTags.has(node.tag) ? styled(marks, node) : marked(marks, node)));
    }
    push(inline(pending, marks));
    return lines.flatMap((line, index) => index ? [{ type: "hardBreak" }, ...line] : line);
  };
  const tableRows = (table: ElementNode): ElementNode[] => table.children.flatMap((child) => typeof child === "string" ? []
    : child.tag === "tr" || child.tag === "caption" ? [child]
    : ["thead", "tbody", "tfoot"].includes(child.tag) ? child.children.filter((row): row is ElementNode => typeof row !== "string" && row.tag === "tr") : []);
  // A table row becomes one line: its cells separated by " · " in the row's style (a caption is a line of its own).
  const CELL_SEPARATOR = " · ";
  const rowContent = (row: ElementNode, marks: RichMark[]): RichNode[] => row.tag === "caption" ? trimmed(flatten(row.children, marks))
    : row.children.filter((cell): cell is ElementNode => typeof cell !== "string" && (cell.tag === "td" || cell.tag === "th"))
      .map((cell) => trimmed(flatten(cell.children, styled(marks, cell)))).filter(hasContent)
      .flatMap((cell, index) => index ? [...text(CELL_SEPARATOR, marks), ...cell] : cell);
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
      if (!isBlock(node)) { pending.push(node); continue; }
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
      } else if (node.tag === "table") {
        for (const row of tableRows(node)) {
          const content = rowContent(row, styled(inner.marks, row));
          if (hasContent(content)) out.push(paragraph(elementAlignment(row.attrs) ?? inner.align, content));
        }
      } else if ((node.tag === "p" || HEADINGS.has(node.tag)) && !node.children.some(isBlock)) out.push(paragraph(inner.align, inline(node.children, inner.marks)));
      else out.push(...blocks(node.children, inner));
    }
    flush();
    return out;
  };
  const content = blocks(root.children);
  const doc: RichDoc = { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
  // Never hand out a document the server gate would refuse (for example one over its size or nesting limit).
  const result = validateRichDoc(doc);
  if (!result.ok) throw new RangeError(`HTML cannot be stored: ${result.reason}`);
  return doc;
}

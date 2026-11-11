import { allowsNode, applyEditorProfile, editorProfiles, type EditorProfileInput } from "../profiles";
import { isSafeRichUrl, validateRichDoc, type RichDoc, type RichMark, type RichNode } from "./schema";
import { elementAlignment, textStyleCss, textStyleFromCss } from "./text-style";
import { HTML_BLOCK_TAGS, readHtml, type OutElement, type OutNode, type OutText } from "./html-reader";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const isOutText = (node: OutNode): node is OutText => "text" in node;
export { HTML_BLOCK_TAGS };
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

const MAX_LINKS = 200;
const blockTags = HTML_BLOCK_TAGS;
const EMAIL_READING = { textStyle: true, alignment: true, allowsNode: (type: string) => allowsNode(editorProfiles.email, type), maxDepth: 100 };

/**
 * Parse HTML into the email subset as canonical JSON, the way a browser reads it (WHATWG parsing with parse5, the same
 * reader and rules as the editor's paste). Scripts, styles, event handlers and unsupported attributes are discarded;
 * inline styles keep only literal text styles and alignment; never executes HTML. Headings become paragraphs, each table
 * row a paragraph with its cells separated by " · ", images their alt text and rules paragraph breaks.
 *
 * Call it inside try/catch: it throws a RangeError for input over 1,000,000 characters ("HTML exceeds the
 * 1,000,000-character limit"), more than 100,000 start tags, more than 500 formatting elements left open, more than
 * 300,000 parsed nodes (see `HTML_LIMITS`, each with its own reason), elements nested deeper than 100 ("HTML is too
 * deeply nested"), or a document
 * `validateRichDoc` would refuse ("HTML cannot be stored: …", for example over 100,000 nodes). Links beyond 200 keep
 * their text. Whatever it returns passes `validateRichDoc`.
 */
export function fromHtml(html: string): RichDoc {
  if (html.length > 1_000_000) throw new RangeError("HTML exceeds the 1,000,000-character limit");
  const nodes = readHtml(html, EMAIL_READING);
  let links = 0;
  const textOf = (node: OutNode): string => isOutText(node) ? node.text : node.children.map(textOf).join("");
  // The marks an element adds: b/strong (unless Google Docs' normal-weight wrapper), em/i, u, s, code, a safe link and
  // the canonical text style the reader wrote on spans.
  const marked = (marks: RichMark[], node: OutElement): RichMark[] => {
    const style = node.attrs.find(([key]) => key === "style")?.[1] ?? "";
    const normalWeight = /(?:^|;)\s*font-weight\s*:\s*(?:normal|400)\s*(?:;|$)/i.test(style);
    const type = node.tag === "b" || node.tag === "strong" ? (normalWeight ? null : "bold")
      : ({ em: "italic", i: "italic", u: "underline", s: "strike", strike: "strike", del: "strike", code: "code" } as Record<string, string>)[node.tag] ?? null;
    const href = node.tag === "a" ? node.attrs.find(([key]) => key === "href")?.[1] : undefined;
    const link = href !== undefined && isSafeRichUrl(href) && !marks.some((mark) => mark.type === "link") && links < MAX_LINKS;
    if (link) links++;
    let next = marks;
    const mark = link ? { type: "link", attrs: { href } } : type ? { type } : null;
    if (mark && !next.some((m) => m.type === mark.type)) next = [...next, mark];
    const textStyle = node.tag === "span" ? textStyleFromCss(style) : {};
    if (Object.keys(textStyle).length) next = [...next.filter((m) => m.type !== "textStyle"), { type: "textStyle", attrs: textStyle }];
    return next;
  };
  const text = (value: string, marks: RichMark[]): RichNode[] => value ? [{ type: "text", text: value, ...(marks.length ? { marks } : {}) }] : [];
  const inline = (list: OutNode[], marks: RichMark[]): RichNode[] => list.flatMap((node): RichNode[] => {
    if (isOutText(node)) return text(node.text.replace(/[\t\r\n ]+/g, " "), marks);
    if (node.tag === "br") return [{ type: "hardBreak" }];
    return inline(node.children, marked(marks, node));
  });
  // Memoized: each element is examined once however deeply wrappers nest.
  const held = new Map<OutElement, boolean>();
  const holdsBlocks = (node: OutElement): boolean => {
    let value = held.get(node);
    if (value === undefined) {
      value = node.children.some((child) => !isOutText(child) && (blockTags.has(child.tag) || holdsBlocks(child)));
      held.set(node, value);
    }
    return value;
  };
  const isBlock = (node: OutNode): node is OutElement => !isOutText(node) && (blockTags.has(node.tag) || holdsBlocks(node));
  const paragraph = (node: OutElement | null, content: RichNode[]): RichNode => {
    const align = node ? elementAlignment({ style: node.attrs.find(([key]) => key === "style")?.[1] }) : null;
    return { type: "paragraph", ...(align ? { attrs: { textAlign: align } } : {}), content };
  };
  const item = (content: RichNode[]): RichNode => ({ type: "listItem", content: content[0]?.type === "paragraph" ? content : [{ type: "paragraph" }, ...content] });
  const blocks = (list: OutNode[], marks: RichMark[]): RichNode[] => {
    const out: RichNode[] = [];
    let pending: OutNode[] = [];
    const flush = () => {
      if (pending.some((node) => !isOutText(node) || node.text.trim())) out.push(paragraph(null, inline(pending, marks)));
      pending = [];
    };
    for (const node of list) {
      if (!isBlock(node)) { pending.push(node); continue; }
      flush();
      if (!blockTags.has(node.tag)) { for (const block of blocks(node.children, marked(marks, node))) out.push(block); continue; }
      if (node.tag === "ul" || node.tag === "ol") {
        // Items, a list nested directly in the list (Gmail) joining the item before it, and other content as an item.
        const items: RichNode[][] = [];
        for (const child of node.children) {
          if (isOutText(child)) { if (child.text.trim()) items.push([paragraph(null, inline([child], marks))]); continue; }
          if (child.tag === "li") items.push(blocks(child.children, marks));
          else if ((child.tag === "ul" || child.tag === "ol") && items.length) for (const block of blocks([child], marks)) items[items.length - 1]!.push(block);
          else { const content = blocks([child], marks); if (content.length) items.push(content); }
        }
        if (items.length) {
          const start = node.attrs.find(([key]) => key === "start")?.[1] ?? "";
          out.push({ type: node.tag === "ul" ? "bulletList" : "orderedList", ...(node.tag === "ol" ? { attrs: { start: /^\d+$/.test(start) && Number(start) > 0 ? Number(start) : 1 } } : {}), content: items.map(item) });
        }
      } else if (node.tag === "blockquote") { const content = blocks(node.children, marks); out.push({ type: "blockquote", content: content.length ? content : [{ type: "paragraph" }] }); }
      else if (node.tag === "pre") {
        const code = node.children.map((child) => isOutText(child) ? child.text : child.tag === "br" ? "\n" : textOf(child)).join("");
        out.push({ type: "codeBlock", ...(code ? { content: [{ type: "text", text: code }] } : {}) });
      } else if (node.tag === "p" && !node.children.some(isBlock)) out.push(paragraph(node, inline(node.children, marks)));
      else for (const block of blocks(node.children, marks)) out.push(block);
    }
    flush();
    return out;
  };
  const content = blocks(nodes, []);
  const doc: RichDoc = { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
  // Never hand out a document the server gate would refuse (for example one over its node or size limit).
  const result = validateRichDoc(doc);
  if (!result.ok) throw new RangeError(`HTML cannot be stored: ${result.reason}`);
  return doc;
}

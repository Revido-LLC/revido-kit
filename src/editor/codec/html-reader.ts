import { defaultTreeAdapter, parse, type DefaultTreeAdapterMap, type TreeAdapter } from "parse5";
import { declaration, elementAlignment, elementTextStyle, textStyleCss, type TextStyleAttrs } from "./text-style";

/**
 * The one HTML reader shared by the editor's paste and the server's `fromHtml`. HTML is parsed by parse5, a
 * WHATWG-compliant parser (the same tree a browser builds, entities and malformed markup included), and one walk turns
 * that tree into normalized content:
 * - block and inline elements pass their text style down (an inner value overrides the outer one, attribute by
 *   attribute), including `<body style>`; each styled text run gets one canonical `<span style>` and every other colour,
 *   font and alignment declaration is removed;
 * - block elements pass their alignment to the paragraphs and table cells inside them (only left, center, right or
 *   justify); loose text between blocks (also inside an inline wrapper such as `<span>`) becomes a paragraph, but a
 *   loose run of only line breaks never does;
 * - headings, images and horizontal rules the profile cannot hold become paragraphs, alt text and paragraph breaks;
 *   a table becomes one paragraph per row, its cells joined by {@link TABLE_CELL_SEPARATOR} and the blocks inside a
 *   cell by line breaks, keeping text and inline formatting.
 * When text style or alignment is not allowed, it is removed without degrading the rest. The parsed tree is only read:
 * the walk is linear in the size of the input.
 */

type Node = DefaultTreeAdapterMap["childNode"] | DefaultTreeAdapterMap["document"];
type Element = DefaultTreeAdapterMap["element"];

/** A node of normalized HTML. */
export type OutNode = OutElement | OutText;
export interface OutElement { tag: string; attrs: [string, string][]; children: OutNode[] }
export interface OutText { text: string; drop?: boolean }
const isText = (node: OutNode): node is OutText => "text" in node;
// Append without spreading: a spread of a huge array overflows the call stack.
const append = <T,>(target: T[], items: readonly T[]) => { for (const item of items) target.push(item); };

/** Elements that start a new block. */
export const HTML_BLOCK_TAGS: ReadonlySet<string> = new Set(["p", "div", "blockquote", "ul", "ol", "li", "pre", "h1", "h2", "h3", "h4", "h5", "h6", "table", "thead", "tbody", "tfoot", "tr", "td", "th", "hr", "center", "section", "article", "header", "footer", "main", "aside", "nav", "figure", "figcaption", "address", "dl", "dt", "dd", "form", "fieldset", "html", "body", "listing"]);
const BLOCKS = HTML_BLOCK_TAGS;
const TEXTBLOCKS = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6"]);
// Block-level HTML the editor schema has no node for; as divs they break lines.
const AS_DIV = new Set(["center", "section", "article", "header", "footer", "main", "aside", "nav", "figure", "figcaption", "address", "dl", "dt", "dd", "form", "fieldset"]);
// Containers whose loose content becomes an aligned paragraph even when they hold no blocks.
const CONTAINERS = new Set(["body", "div", "blockquote", "li", "td", "th"]);
// Structural elements whose loose children are never wrapped.
const STRUCTURE = new Set(["ul", "ol", "table", "thead", "tbody", "tfoot", "tr", "pre", "html"]);
// Never part of the content.
const SKIPPED = new Set(["script", "style", "template", "iframe", "embed", "title", "head", "noembed", "noframes", "noscript"]);
// Raw-text elements shown as preformatted text.
const RAW_PRE = new Set(["xmp", "plaintext"]);
/** Elements without content or end tag. */
export const VOID_TAGS: ReadonlySet<string> = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const STYLE_PROPERTIES = /(^|;)\s*(color|background-color|background|mso-highlight|font|font-size|font-family|font-weight|font-style|text-decoration|text-decoration-line|text-align)\s*:[^;]*/gi;
const SAFE_NAME = /^[a-z][a-z0-9:._-]*$/i;
const HTML_NS = "http://www.w3.org/1999/xhtml";
/** Cells of a table row that cannot stay a table are joined into one line with this separator. */
export const TABLE_CELL_SEPARATOR = " · ";

/**
 * Limits that keep reading linear and small on hostile input, in time and in memory (a Workers isolate has 128 MB, and
 * running out of memory cannot be caught). An HTML parser's handling of formatting elements (b, i, font, a, …) is
 * quadratic in the number left open and re-creates them in every new paragraph; its attribute handling is quadratic in
 * the attributes of one tag and of repeated <html>/<body> tags. So input is refused before parsing over 1,000,000
 * characters, 100,000 start or end tags, 256 attributes on one tag, 100,000 attributes in all, or 500 formatting
 * elements left open (counted per name), and while parsing once it creates more than 120,000 nodes or its open
 * elements nest deeper than the reader's depth. Long real mail threads stay below: a 600 KB Outlook thread has some
 * tens of thousands of tags and closes its formatting elements.
 */
export const HTML_LIMITS = { characters: 1_000_000, startTags: 100_000, endTags: 100_000, attributesPerTag: 256, attributes: 100_000, openFormatting: 500, nodes: 120_000 } as const;
const FORMATTING = new Set(["a", "b", "big", "code", "em", "font", "i", "nobr", "s", "small", "strike", "strong", "tt", "u"]);
// Elements whose content the tokenizer reads as text up to their end tag.
const RAW_TEXT = new Set(["script", "style", "textarea", "title", "xmp", "iframe", "noembed", "noframes"]);
const isSpace = (char: string | undefined) => char === " " || char === "\t" || char === "\n" || char === "\r" || char === "\f";
const isLetter = (char: string | undefined) => char !== undefined && ((char >= "a" && char <= "z") || (char >= "A" && char <= "Z"));

/**
 * A linear scan of the tags as the HTML tokenizer reads them (names, attributes and quoted values, comments and
 * raw-text elements), refusing input over {@link HTML_LIMITS} before the parser runs. Formatting elements are counted
 * open per name, closed only by an end tag of the same name; that is the number a parser keeps open.
 */
function prescan(html: string) {
  if (html.length > HTML_LIMITS.characters) throw new RangeError("HTML exceeds the 1,000,000-character limit");
  let startTags = 0, endTags = 0, attributes = 0, openFormatting = 0;
  const open = new Map<string, number>();
  const length = html.length;
  let index = html.indexOf("<");
  while (index >= 0) {
    let i = index + 1;
    if (html.startsWith("!--", i)) {
      const end = html.indexOf("-->", i + 3);
      if (end < 0) return;
      index = html.indexOf("<", end + 3);
      continue;
    }
    const closing = html[i] === "/";
    if (closing) i++;
    if (!isLetter(html[i])) { index = html.indexOf("<", index + 1); continue; }
    const nameStart = i;
    while (i < length && !isSpace(html[i]) && html[i] !== "/" && html[i] !== ">") i++;
    const name = i - nameStart <= 16 ? html.slice(nameStart, i).toLowerCase() : "";
    if (closing) {
      if (++endTags > HTML_LIMITS.endTags) throw new RangeError("HTML has more than 100,000 end tags");
      const count = open.get(name) ?? 0;
      if (count > 0) { open.set(name, count - 1); openFormatting--; }
    } else {
      if (++startTags > HTML_LIMITS.startTags) throw new RangeError("HTML has more than 100,000 tags");
      if (FORMATTING.has(name)) {
        open.set(name, (open.get(name) ?? 0) + 1);
        if (++openFormatting > HTML_LIMITS.openFormatting) throw new RangeError("HTML has more than 500 unclosed formatting elements");
      }
    }
    // Attributes to the end of the tag; a quoted value may hold ">" and "<".
    let tagAttributes = 0;
    while (i < length && html[i] !== ">") {
      if (isSpace(html[i]) || html[i] === "/") { i++; continue; }
      if (++tagAttributes > HTML_LIMITS.attributesPerTag) throw new RangeError("HTML has a tag with more than 256 attributes");
      if (++attributes > HTML_LIMITS.attributes) throw new RangeError("HTML has more than 100,000 attributes");
      i++;
      while (i < length && !isSpace(html[i]) && html[i] !== "/" && html[i] !== ">" && html[i] !== "=") i++;
      while (i < length && isSpace(html[i])) i++;
      if (html[i] !== "=") continue;
      i++;
      while (i < length && isSpace(html[i])) i++;
      const quote = html[i];
      if (quote === '"' || quote === "'") {
        const close = html.indexOf(quote, i + 1);
        if (close < 0) return;
        i = close + 1;
      } else while (i < length && !isSpace(html[i]) && html[i] !== ">") i++;
    }
    if (i >= length) return;
    if (!closing && name === "plaintext") return;
    if (!closing && RAW_TEXT.has(name)) {
      // Skip the text up to the matching end tag (compared without lowercasing the input, whose length could change).
      let end = html.indexOf("</", i + 1);
      while (end >= 0 && html.slice(end + 2, end + 2 + name.length).toLowerCase() !== name) end = html.indexOf("</", end + 2);
      if (end < 0) return;
      index = end;
      continue;
    }
    index = html.indexOf("<", i + 1);
  }
}

// parse5's default tree, bounding the work while it is built: nodes created, the open-element stack (which bounds
// the depth however the adoption agency re-parents elements) and attributes adopted onto <html> and <body>.
function limitedTreeAdapter(maxDepth: number): TreeAdapter<DefaultTreeAdapterMap> {
  let nodes = 0, open = 0;
  const count = () => { if (++nodes > HTML_LIMITS.nodes) throw new RangeError("HTML produces more than 120,000 nodes"); };
  return {
    ...defaultTreeAdapter,
    createElement: (tagName, namespaceURI, attrs) => { count(); return defaultTreeAdapter.createElement(tagName, namespaceURI, attrs); },
    createCommentNode: (data) => { count(); return defaultTreeAdapter.createCommentNode(data); },
    insertText: (parent, text) => { count(); defaultTreeAdapter.insertText(parent, text); },
    insertTextBefore: (parent, text, reference) => { count(); defaultTreeAdapter.insertTextBefore(parent, text, reference); },
    onItemPush: () => { if (++open > maxDepth) throw new RangeError("HTML is too deeply nested"); },
    onItemPop: () => { open--; },
    adoptAttributes: (recipient, attrs) => {
      const room = HTML_LIMITS.attributesPerTag - recipient.attrs.length;
      if (room > 0) defaultTreeAdapter.adoptAttributes(recipient, attrs.slice(0, room));
    },
  };
}

export interface HtmlReadOptions {
  /** Keep literal text style (the profile allows the `textStyle` mark). */
  textStyle: boolean;
  /** Keep paragraph alignment (the profile allows alignment). */
  alignment: boolean;
  /** Whether the profile allows a node; headings, tables, images and rules it cannot hold become paragraphs and text. */
  allowsNode?: (type: string) => boolean;
  /** Deepest element nesting below the body; deeper input throws a RangeError("HTML is too deeply nested"). */
  maxDepth?: number;
}

const isSeparator = (char: string) => char === ";" || char === " " || char === "\t" || char === "\n" || char === "\r" || char === "\f";
// Trim spaces and semicolons without a regular expression, so long runs stay linear.
const trimDeclarations = (style: string) => {
  let start = 0, end = style.length;
  while (start < end && isSeparator(style[start]!)) start++;
  while (end > start && isSeparator(style[end - 1]!)) end--;
  return style.slice(start, end);
};
const isElement = (node: Node): node is Element => "tagName" in node;
const attribute = (element: Element, name: string) => element.attrs.find((attr) => attr.name === name)?.value ?? null;
const children = (element: Element) => element.childNodes.filter(isElement);

/**
 * Read `html` into normalized content. Throws a RangeError past {@link HTML_LIMITS} or for nesting deeper than
 * `maxDepth`. Scripting is off, as in a mail client: `<noscript>` content is markup, and it is skipped.
 */
export function readHtml(html: string, options: HtmlReadOptions): OutNode[] {
  prescan(html);
  // html and body sit on the open-element stack above the content; the content's depth counts from the body.
  const document = parse(html, { scriptingEnabled: false, treeAdapter: limitedTreeAdapter((options.maxDepth ?? 10_000) + 2) });
  const root = document.childNodes.find((node): node is Element => isElement(node) && node.tagName === "html");
  const body = root && children(root).find((node) => node.tagName === "body");
  if (!body) return [];
  const blocked = (type: string) => options.allowsNode?.(type) === false;
  const tablesBlocked = blocked("table"), headingsBlocked = blocked("heading"), imagesBlocked = blocked("image"), rulesBlocked = blocked("horizontalRule");
  const maxDepth = options.maxDepth ?? Infinity;

  const ownStyle = (element: Element) => elementTextStyle(element.tagName, { style: attribute(element, "style"), color: attribute(element, "color"), face: attribute(element, "face") });
  // The style text inside an element: its own over the inherited one. A block's background is not a highlight (Chrome
  // copies white page backgrounds), and a link shows its own colour, never its paragraph's.
  const inherit = (style: TextStyleAttrs, element: Element): TextStyleAttrs => {
    const { backgroundColor, ...rest } = ownStyle(element);
    const own = BLOCKS.has(element.tagName) ? rest : { ...rest, ...(backgroundColor ? { backgroundColor } : {}) };
    if (element.tagName !== "a" || own.color) return { ...style, ...own };
    const { color: _color, ...withoutColor } = style;
    return { ...withoutColor, ...own };
  };
  // Marks an element's CSS adds, as the tags that carry them: bold, italic, underline and strike-through.
  const cssMarks = (element: Element): string[] => {
    const style = attribute(element, "style");
    if (!style) return [];
    const weight = declaration(style, "font-weight")?.trim().toLowerCase() ?? "";
    const fontStyle = declaration(style, "font-style")?.trim().toLowerCase() ?? "";
    const decoration = `${declaration(style, "text-decoration") ?? ""} ${declaration(style, "text-decoration-line") ?? ""}`.toLowerCase();
    return [
      ...(/^(bold|bolder|[6-9]00)\b/.test(weight) && element.tagName !== "b" && element.tagName !== "strong" ? ["strong"] : []),
      ...(/^(italic|oblique)\b/.test(fontStyle) ? ["em"] : []),
      ...(decoration.includes("underline") ? ["u"] : []),
      ...(decoration.includes("line-through") ? ["s"] : []),
    ];
  };
  // A <b> or <strong> whose CSS weight is normal (Google Docs' wrapper) is not bold.
  const normalWeight = (element: Element) => (element.tagName === "b" || element.tagName === "strong") &&
    /^(normal|lighter|[1-4]00)\b/.test(declaration(attribute(element, "style"), "font-weight")?.trim().toLowerCase() ?? "");
  // Wrap content in the elements for its CSS marks; returns the outer nodes and the innermost children array.
  const wrapMarks = (marks: string[], content: OutNode[]): OutNode[] => marks.reduceRight<OutNode[]>((inner, tag) => [{ tag, attrs: [], children: inner }], content);
  // Push a chain of mark elements into `target` and return the innermost children array to write into.
  const innermost = (chain: OutNode[], target: OutNode[]): OutNode[] => {
    if (!chain.length) return target;
    append(target, chain);
    let node = chain[0] as OutElement;
    while (node.children.length) node = node.children[0] as OutElement;
    return node.children;
  };
  const ownAlignment = (element: Element) => elementAlignment({ style: attribute(element, "style"), align: attribute(element, "align") });
  const css = (style: TextStyleAttrs) => options.textStyle ? textStyleCss(style) : "";
  const styledText = (value: string, style: TextStyleAttrs): OutNode => {
    const declarations = css(style);
    return declarations ? { tag: "span", attrs: [["style", declarations]], children: [{ text: value }] } : { text: value };
  };
  const alignStyle = (align: string | null) => options.alignment && align ? `text-align: ${align}` : "";
  // An element without colour, font and alignment presentation; `extra` adds normalized declarations.
  const shell = (element: Element, name: string, extra = ""): OutElement => {
    const attrs: [string, string][] = [];
    for (const { name: key, value } of element.attrs) {
      if (key === "style" || key === "align" || !SAFE_NAME.test(key) || (element.tagName === "font" && (key === "color" || key === "face"))) continue;
      attrs.push([key, value]);
    }
    const style = [trimDeclarations((attribute(element, "style") ?? "").replace(STYLE_PROPERTIES, "$1")), extra].filter(Boolean).join("; ");
    if (style) attrs.push(["style", style]);
    if (element.namespaceURI !== HTML_NS) return { tag: "span", attrs: [], children: [] };
    return { tag: SAFE_NAME.test(name) ? name : "span", attrs, children: [] };
  };
  const altText = (image: Element, previous: Node | null) => {
    const alt = attribute(image, "alt") ?? "";
    return alt ? `${previous && isElement(previous) && previous.tagName === "img" ? " " : ""}${alt}` : "";
  };
  // SVG and MathML keep their text (as plain inline content); their scripts, styles and titles are skipped.
  const skipped = (element: Element) => SKIPPED.has(element.tagName);
  const rawText = (element: Element) => element.childNodes.map((child) => child.nodeName === "#text" ? (child as DefaultTreeAdapterMap["textNode"]).value : "").join("");
  const tableRows = (element: Element) => {
    const rows: Element[] = [];
    for (const child of children(element)) {
      if (child.tagName === "tr" || child.tagName === "caption") rows.push(child);
      else if (["thead", "tbody", "tfoot"].includes(child.tagName)) for (const row of children(child)) if (row.tagName === "tr") rows.push(row);
    }
    return rows;
  };
  const cellsOf = (row: Element) => row.tagName === "caption" ? [row] : children(row).filter((cell) => cell.tagName === "td" || cell.tagName === "th");

  // A table cell's content as one line: blocks become line breaks between the content around them, spaces at line
  // edges go. One depth-first pass with placeholders, so it stays linear however deeply the cell nests.
  const flatten = (nodes: Node[], style: TextStyleAttrs, depth: number): { nodes: OutNode[]; content: boolean } => {
    const out: OutNode[] = [];
    const state = { pending: false, seen: false, texts: 0, spaces: [] as OutText[], prefix: null as OutNode | null };
    const text = (target: OutNode[], node: OutNode) => {
      if (state.pending) target.push({ tag: "br", attrs: [], children: [] });
      if (state.prefix) { target.push(state.prefix); state.prefix = null; }
      target.push(node);
      state.texts++;
      state.pending = false;
      state.seen = true;
      state.spaces = [];
    };
    const boundary = () => {
      for (const space of state.spaces) space.drop = true;
      state.spaces = [];
      state.pending = state.seen;
    };
    const walk = (list: Node[], target: OutNode[], style: TextStyleAttrs, depth: number) => {
      if (depth > maxDepth) throw new RangeError("HTML is too deeply nested");
      let previous: Node | null = null;
      for (const node of list) {
        if (!isElement(node)) {
          if (node.nodeName === "#text") {
            const value = (node as DefaultTreeAdapterMap["textNode"]).value;
            if (value.trim()) text(target, styledText(value, style));
            else if (state.seen && !state.pending) { const space: OutText = { text: value }; target.push(space); state.spaces.push(space); }
          }
        } else if (!skipped(node)) {
          const tag = node.tagName;
          if (tag === "br") target.push({ tag: "br", attrs: [], children: [] });
          else if (tag === "img" && imagesBlocked) { const alt = altText(node, previous); if (alt) text(target, styledText(alt, style)); }
          else if (tag === "table") {
            const tableStyle = inherit(style, node);
            for (const row of tableRows(node)) {
              boundary();
              const rowStyle = inherit(tableStyle, row);
              let rowHasText = false;
              // Cells with text are joined by the separator, written just before the next cell's first text.
              for (const cell of cellsOf(row)) {
                if (rowHasText) state.prefix = styledText(TABLE_CELL_SEPARATOR, rowStyle);
                const textsBefore = state.texts;
                walk(cell.childNodes, target, inherit(rowStyle, cell), depth + 1);
                if (state.texts > textsBefore) rowHasText = true;
                state.prefix = null;
              }
              boundary();
            }
          } else if (RAW_PRE.has(tag)) {
            boundary();
            if (rawText(node).trim()) text(target, styledText(rawText(node), inherit(style, node)));
            boundary();
          } else if (BLOCKS.has(tag)) {
            boundary();
            if (tag !== "hr") {
              const marks = wrapMarks(cssMarks(node), []);
              const inner = innermost(marks, target);
              walk(node.childNodes, inner, inherit(style, node), depth + 1);
            }
            boundary();
          } else if (VOID_TAGS.has(tag)) text(target, shell(node, tag));
          else {
            const element = shell(node, tag === "object" || normalWeight(node) ? "span" : tag);
            target.push(element);
            walk(node.childNodes, innermost(wrapMarks(cssMarks(node), []), element.children), inherit(style, node), depth + 1);
          }
        }
        previous = node;
      }
    };
    walk(nodes, out, style, depth);
    for (const space of state.spaces) space.drop = true;
    const line = prune(out);
    // A line starts and ends with its text, not with the spaces around it.
    const texts: OutText[] = [];
    const collect = (list: OutNode[]) => { for (const node of list) if (isText(node)) texts.push(node); else collect(node.children); };
    collect(line);
    if (texts.length) { texts[0]!.text = texts[0]!.text.trimStart(); texts.at(-1)!.text = texts.at(-1)!.text.trimEnd(); }
    return { nodes: line, content: state.seen };
  };

  // A table that cannot stay a table: one paragraph per row (a caption is a row of its own), cells joined by the separator.
  const table = (element: Element, style: TextStyleAttrs, align: string | null, depth: number): Result => {
    const tableStyle = inherit(style, element), tableAlign = ownAlignment(element) ?? align;
    const nodes: OutNode[] = [];
    for (const row of tableRows(element)) {
      const rowStyle = inherit(tableStyle, row), rowAlign = row.tagName === "caption" ? tableAlign : ownAlignment(row) ?? tableAlign;
      const cells = cellsOf(row).map((cell) => ({ ...flatten(cell.childNodes, inherit(rowStyle, cell), depth + 2), marks: cssMarks(cell) })).filter((cell) => cell.content);
      if (!cells.length) continue;
      const alignment = alignStyle(rowAlign);
      const paragraph: OutElement = { tag: "p", attrs: alignment ? [["style", alignment]] : [], children: [] };
      // A row's and a cell's CSS bold, italic, underline and strike-through stay on their text.
      const line: OutNode[] = [];
      cells.forEach((cell, index) => {
        if (index) line.push(styledText(TABLE_CELL_SEPARATOR, rowStyle));
        append(line, wrapMarks(cell.marks, cell.nodes));
      });
      paragraph.children = wrapMarks(cssMarks(row), line);
      nodes.push(paragraph);
    }
    return { nodes, block: true, content: nodes.length > 0 };
  };

  interface Result { nodes: OutNode[]; block: boolean; content: boolean }
  const visit = (element: Element, style: TextStyleAttrs, inheritedAlign: string | null, depth: number): Result => {
    if (depth > maxDepth) throw new RangeError("HTML is too deeply nested");
    const tag = element.tagName;
    if (skipped(element)) return { nodes: [], block: false, content: false };
    if (tag === "table" && tablesBlocked) return table(element, style, inheritedAlign, depth);
    if (tag === "hr" && rulesBlocked) return { nodes: [], block: true, content: false };
    if (RAW_PRE.has(tag)) {
      const value = rawText(element);
      return { nodes: [{ tag: "pre", attrs: [], children: value ? [{ text: value }] : [] }], block: true, content: Boolean(value.trim()) };
    }
    // Fallback content of <object> shows as plain content (ProseMirror would drop the element).
    let name = AS_DIV.has(tag) ? "div" : /^h[1-6]$/.test(tag) && headingsBlocked ? "p" : tag === "listing" ? "pre" : tag === "object" || normalWeight(element) ? "span" : tag;
    const own = inherit(style, element);
    const align = BLOCKS.has(tag) ? (ownAlignment(element) ?? inheritedAlign) : inheritedAlign;
    if (VOID_TAGS.has(tag)) return { nodes: [shell(element, name)], block: BLOCKS.has(tag), content: tag !== "br" };

    // Whitespace between blocks is not content; whitespace inside a paragraph or inline element is.
    const inlineContext = !BLOCKS.has(name) || TEXTBLOCKS.has(name);
    const results: Result[] = [];
    let previous: Node | null = null;
    for (const child of element.childNodes) {
      if (!isElement(child)) {
        if (child.nodeName === "#text") {
          const value = (child as DefaultTreeAdapterMap["textNode"]).value;
          const visible = Boolean(value.trim());
          results.push({ nodes: [visible || inlineContext ? styledText(value, own) : { text: value }], block: false, content: visible });
        }
      } else if (child.tagName === "img" && imagesBlocked) {
        const alt = altText(child, previous);
        results.push({ nodes: alt ? [styledText(alt, own)] : [], block: false, content: Boolean(alt) });
      } else results.push(visit(child, own, align, depth + 1));
      previous = child;
    }
    const holdsBlocks = results.some((result) => result.block);
    // A paragraph that holds blocks (a table in a quirks-mode paragraph) is a container, so no paragraph nests in one.
    if (TEXTBLOCKS.has(name) && holdsBlocks) name = "div";
    const nodes: OutNode[] = [];
    const aligned = options.alignment ? align : null;
    if (!STRUCTURE.has(name) && !TEXTBLOCKS.has(name) && ((CONTAINERS.has(name) && aligned) || holdsBlocks)) {
      // Loose content between blocks becomes a paragraph keeping the alignment; a run of only line breaks stays as it is.
      let run: Result[] = [];
      const flush = () => {
        const runNodes = run.flatMap((result) => result.nodes);
        if (run.some((result) => result.content)) nodes.push({ tag: "p", attrs: aligned ? [["style", `text-align: ${aligned}`]] : [], children: runNodes });
        else append(nodes, runNodes);
        run = [];
      };
      for (const result of results) {
        if (result.block) { flush(); append(nodes, result.nodes); } else run.push(result);
      }
      flush();
    } else for (const result of results) append(nodes, result.nodes);
    const content = results.some((result) => result.content);
    if (tag === "body") return { nodes, block: true, content };
    const shownAlign = TEXTBLOCKS.has(name) || name === "td" || name === "th" ? alignStyle(align) : "";
    const out = shell(element, name, shownAlign);
    // CSS bold, italic, underline and strike-through become the tags that carry them, read alike by both paths.
    out.children = wrapMarks(cssMarks(element), nodes);
    return { nodes: [out], block: BLOCKS.has(tag) || holdsBlocks, content };
  };
  return visit(body, {}, null, 0).nodes;
}

// Remove the whitespace placeholders a flattened cell decided to drop.
function prune(nodes: OutNode[]): OutNode[] {
  return nodes.filter((node) => !(isText(node) && node.drop)).map((node) => isText(node) ? node : { ...node, children: prune(node.children) });
}

const escapeText = (value: string) => value.replace(/[&<> ]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", " ": "&nbsp;" })[c]!);
const escapeAttribute = (value: string) => value.replace(/[&"<>]/g, (c) => ({ "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" })[c]!);

/** Serialize normalized content back to HTML. */
export function serializeHtml(nodes: OutNode[]): string {
  let html = "";
  const write = (node: OutNode) => {
    if (isText(node)) { html += escapeText(node.text); return; }
    html += `<${node.tag}${node.attrs.map(([key, value]) => ` ${key}="${escapeAttribute(value)}"`).join("")}>`;
    if (VOID_TAGS.has(node.tag)) return;
    // A parser drops one newline right after <pre>; write it again so a leading blank line survives the round trip.
    const first = node.children[0];
    if (node.tag === "pre" && first && isText(first) && first.text.startsWith("\n")) html += "\n";
    for (const child of node.children) write(child);
    html += `</${node.tag}>`;
  };
  for (const node of nodes) write(node);
  return html;
}

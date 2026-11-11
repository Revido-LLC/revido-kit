import { HTML_BLOCK_TAGS } from "./codec/html";
import { elementAlignment, elementTextStyle, textStyleCss, type TextStyleAttrs } from "./codec/text-style";

/** Block elements; the same set the server's `fromHtml` treats as blocks. */
const BLOCKS = new Set([...HTML_BLOCK_TAGS].map((tag) => tag.toUpperCase()));
const TEXTBLOCKS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6"]);
// Block-level HTML the editor schema has no node for; as divs they break lines in the editor as they do in fromHtml.
const AS_DIV = new Set(["CENTER", "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "ASIDE", "NAV", "FIGURE", "FIGCAPTION", "ADDRESS", "DL", "DT", "DD", "FORM", "FIELDSET"]);
// Containers whose loose content becomes an aligned paragraph even when they hold no blocks.
const CONTAINERS = new Set(["BODY", "DIV", "BLOCKQUOTE", "LI", "TD", "TH"]);
// Structural elements whose loose children are never wrapped.
const STRUCTURE = new Set(["UL", "OL", "TABLE", "THEAD", "TBODY", "TFOOT", "TR", "PRE", "HTML"]);
const STYLE_PROPERTIES = /(^|;)\s*(color|background-color|background|mso-highlight|font|font-size|font-family|text-align)\s*:[^;]*/gi;
/** Cells of a table row the profile cannot hold as a table are joined into one line with this separator, as in `fromHtml`. */
export const TABLE_CELL_SEPARATOR = " · ";

export interface PasteStyleOptions {
  /** Keep literal text style (the profile allows the `textStyle` mark). */
  textStyle: boolean;
  /** Keep paragraph alignment (the profile allows alignment). */
  alignment: boolean;
  /** Whether the profile allows a node; headings, tables, images and rules it cannot hold become paragraphs and text. */
  allowsNode?: (type: string) => boolean;
}

const isSeparator = (char: string) => char === ";" || char === " " || char === "\t" || char === "\n" || char === "\r" || char === "\f";
// Trim spaces and semicolons without a regular expression, so long runs stay linear.
const trimDeclarations = (style: string) => {
  let start = 0, end = style.length;
  while (start < end && isSeparator(style[start]!)) start++;
  while (end > start && isSeparator(style[end - 1]!)) end--;
  return style.slice(start, end);
};
const holdsBlocks = (element: Element): boolean => [...element.children].some((child) => BLOCKS.has(child.tagName) || holdsBlocks(child));
// Content that makes a line: an element other than a line break, or text that is not only whitespace.
const meaningful = (node: Node) => (node.nodeType === 1 && node.nodeName !== "BR") || (node.nodeType === 3 && Boolean(node.textContent?.trim()));

/**
 * Normalize pasted HTML before the editor parses it, with the same rules as the server's `fromHtml`:
 * - block and inline elements pass their text style down (an inner value overrides the outer one, attribute by
 *   attribute), including `<body style>`; each styled text run is wrapped in one canonical `<span style>` and every
 *   other colour, font and alignment declaration is removed;
 * - block elements pass their alignment to the paragraphs inside them; loose text between blocks (also inside an inline
 *   wrapper such as `<span>`) becomes a paragraph, but a loose run of only line breaks never does;
 * - headings, images and horizontal rules the profile cannot hold become paragraphs, alt text and paragraph breaks;
 *   a table becomes one paragraph per row, its cells joined by {@link TABLE_CELL_SEPARATOR} and the blocks inside a
 *   cell by line breaks, keeping text and inline formatting.
 * When the profile does not allow text style or alignment, they are removed without degrading the rest of the paste.
 * Runs in an inert document.
 */
export function normalizePastedHtml(html: string, options: PasteStyleOptions): string {
  const document = new DOMParser().parseFromString(html, "text/html");
  const blocked = (type: string) => options.allowsNode?.(type) === false;
  const all = (selector: string) => [...document.body.querySelectorAll(selector)];
  const copy = (from: Element, to: Element, names: string[]) => {
    for (const name of names) { const value = from.getAttribute(name); if (value) to.setAttribute(name, value); }
    return to;
  };
  const rename = (element: Element, tag: string) => {
    const next = copy(element, document.createElement(tag), [...element.attributes].map((attribute) => attribute.name));
    next.append(...element.childNodes);
    element.replaceWith(next);
  };
  // An inline wrapper that keeps a block's text style (and a <font>'s legacy attributes) for its content.
  const carrier = (element: Element) => copy(element, document.createElement("span"), ["style"]);
  // The content of `nodes` as lines: block boundaries split lines, and each line keeps the style of its block.
  const lines = (nodes: ChildNode[]): Node[][] => {
    const out: Node[][] = [];
    let current: Node[] = [];
    const push = (line: Node[]) => { if (line.some(meaningful)) out.push(line); };
    for (const node of nodes) {
      const element = node.nodeType === 1 ? node as Element : null;
      if (!element || !(BLOCKS.has(element.tagName) || holdsBlocks(element))) { current.push(node); continue; }
      push(current);
      current = [];
      for (const line of lines([...element.childNodes])) {
        const wrapper = BLOCKS.has(element.tagName) ? carrier(element) : element.cloneNode(false) as Element;
        wrapper.append(...line);
        push([wrapper]);
      }
    }
    push(current);
    return out;
  };
  const joined = (groups: Node[][], separator: () => Node) => groups.flatMap((group, index) => index ? [separator(), ...group] : group);

  for (const element of all([...AS_DIV].join(","))) rename(element, "div");
  if (blocked("heading")) for (const element of all("h1,h2,h3,h4,h5,h6")) rename(element, "p");
  if (blocked("image")) {
    // Adjacent images keep their alt texts apart.
    const images = all("img").map((image) => [image, image.previousSibling?.nodeName === "IMG"] as const);
    for (const [image, spaced] of images) image.replaceWith(document.createTextNode(image.getAttribute("alt") ? `${spaced ? " " : ""}${image.getAttribute("alt")}` : ""));
  }
  if (blocked("table")) {
    // Innermost tables first, so a nested table is already lines when its cell is flattened.
    for (const table of all("table").reverse()) {
      const block = copy(table, document.createElement("div"), ["style", "align"]);
      const rows = [...table.querySelectorAll(":scope > caption, :scope > tr, :scope > thead > tr, :scope > tbody > tr, :scope > tfoot > tr")];
      for (const row of rows) {
        const cells = row.tagName === "CAPTION" ? [row] : [...row.children].filter((cell) => cell.tagName === "TD" || cell.tagName === "TH");
        const content = cells.map((cell) => {
          const wrapper = carrier(cell);
          wrapper.append(...joined(lines([...cell.childNodes]), () => document.createElement("br")));
          return wrapper;
        }).filter((wrapper) => wrapper.childNodes.length > 0);
        if (!content.length) continue;
        const paragraph = copy(row, document.createElement("p"), row.tagName === "CAPTION" ? [] : ["style", "align"]);
        paragraph.append(...joined(content.map((cell) => [cell]), () => document.createTextNode(TABLE_CELL_SEPARATOR)));
        block.append(paragraph);
      }
      table.replaceWith(block);
    }
  }

  // Visit bottom-up: returns whether the element is a block or holds one, so wrapping needs no rescans.
  const visit = (element: Element, inherited: TextStyleAttrs, inheritedAlign: string | null): boolean => {
    const tag = element.tagName;
    const style = { ...inherited, ...elementTextStyle(tag, { style: element.getAttribute("style"), color: element.getAttribute("color"), face: element.getAttribute("face") }) };
    const align = BLOCKS.has(tag) ? (elementAlignment({ style: element.getAttribute("style"), align: element.getAttribute("align") }) ?? inheritedAlign) : inheritedAlign;
    const remaining = trimDeclarations((element.getAttribute("style") ?? "").replace(STYLE_PROPERTIES, "$1"));
    if (remaining) element.setAttribute("style", remaining);
    else element.removeAttribute("style");
    element.removeAttribute("align");
    if (tag === "FONT") { element.removeAttribute("color"); element.removeAttribute("face"); }
    if (options.alignment && align && TEXTBLOCKS.has(tag)) element.setAttribute("style", `${remaining ? `${remaining}; ` : ""}text-align: ${align}`);

    const css = options.textStyle ? textStyleCss(style) : "";
    // Whitespace between blocks is not content; whitespace inside a paragraph or inline element is.
    const inlineContext = !BLOCKS.has(tag) || TEXTBLOCKS.has(tag);
    const blockChildren = new Set<Node>();
    for (const child of [...element.childNodes]) {
      if (child.nodeType === 1) { if (visit(child as Element, style, align)) blockChildren.add(child); }
      else if (child.nodeType === 3 && css && (inlineContext ? child.textContent : child.textContent?.trim())) {
        const span = document.createElement("span");
        span.setAttribute("style", css);
        child.replaceWith(span);
        span.append(child);
      }
    }
    const aligned = options.alignment ? align : null;
    if (!STRUCTURE.has(tag) && !TEXTBLOCKS.has(tag) && ((CONTAINERS.has(tag) && aligned) || blockChildren.size)) wrapLoose(element, blockChildren, aligned);
    return BLOCKS.has(tag) || blockChildren.size > 0;
  };
  // Loose content between blocks becomes a paragraph keeping the alignment; a run of only line breaks stays as it is.
  const wrapLoose = (element: Element, blockChildren: Set<Node>, align: string | null) => {
    let run: ChildNode[] = [];
    const flush = (before: ChildNode | null) => {
      if (run.some(meaningful)) {
        const paragraph = document.createElement("p");
        if (align) paragraph.setAttribute("style", `text-align: ${align}`);
        element.insertBefore(paragraph, before);
        paragraph.append(...run);
      }
      run = [];
    };
    for (const child of [...element.childNodes]) {
      if (blockChildren.has(child)) flush(child);
      else if (child.nodeType === 1 || child.nodeType === 3) run.push(child);
    }
    flush(null);
  };
  visit(document.body, {}, null);
  if (blocked("horizontalRule")) for (const element of all("hr")) element.remove();
  return document.body.innerHTML;
}

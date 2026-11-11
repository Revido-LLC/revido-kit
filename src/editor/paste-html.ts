import { HTML_BLOCK_TAGS } from "./codec/html";
import { elementAlignment, elementTextStyle, textStyleCss, type TextStyleAttrs } from "./codec/text-style";

/** Block elements; the same set the server's `fromHtml` treats as blocks. */
const BLOCKS = new Set([...HTML_BLOCK_TAGS].map((tag) => tag.toUpperCase()));
const TEXTBLOCKS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6"]);
// Block-level HTML the editor schema has no node for; as divs they break lines in the editor as they do in fromHtml.
const AS_DIV = new Set(["CENTER", "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "ASIDE", "NAV", "FIGURE", "FIGCAPTION", "ADDRESS", "DL", "DT", "DD", "FORM", "FIELDSET"]);
// Containers whose loose phrasing content becomes a paragraph when they also hold blocks or carry an alignment.
const CONTAINERS = new Set(["BODY", "DIV", "BLOCKQUOTE", "LI", "TD", "TH"]);
const STYLE_PROPERTIES = /(^|;)\s*(color|background-color|background|mso-highlight|font|font-size|font-family|text-align)\s*:[^;]*/gi;

export interface PasteStyleOptions {
  /** Keep literal text style (the profile allows the `textStyle` mark). */
  textStyle: boolean;
  /** Keep paragraph alignment (the profile allows alignment). */
  alignment: boolean;
  /** Whether the profile allows a node; headings, tables, images and rules it cannot hold become paragraphs and text. */
  allowsNode?: (type: string) => boolean;
}

const holdsBlocks = (element: Element): boolean => [...element.children].some((child) => BLOCKS.has(child.tagName) || holdsBlocks(child));

/**
 * Normalize pasted HTML before the editor parses it, with the same rules as the server's `fromHtml`:
 * - block and inline elements pass their text style down (an inner value overrides the outer one, attribute by
 *   attribute), including `<body style>`; each styled text run is wrapped in one canonical `<span style>` and every
 *   other colour, font and alignment declaration is removed;
 * - block elements pass their alignment to the paragraphs inside them;
 * - headings, tables, images and horizontal rules the profile cannot hold become paragraphs, one per cell, alt text and
 *   paragraph breaks, keeping their text and inline formatting.
 * When the profile does not allow text style or alignment, they are removed without degrading the rest of the paste.
 * Runs in an inert document.
 */
export function normalizePastedHtml(html: string, options: PasteStyleOptions): string {
  const document = new DOMParser().parseFromString(html, "text/html");
  const blocked = (type: string) => options.allowsNode?.(type) === false;
  const rename = (element: Element, tag: string) => {
    const next = document.createElement(tag);
    for (const { name, value } of [...element.attributes]) next.setAttribute(name, value);
    next.append(...element.childNodes);
    element.replaceWith(next);
  };
  const each = (selector: string, change: (element: Element) => void) => document.body.querySelectorAll(selector).forEach(change);

  each([...AS_DIV].join(","), (element) => rename(element, "div"));
  if (blocked("heading")) each("h1,h2,h3,h4,h5,h6", (element) => rename(element, "p"));
  if (blocked("table")) {
    each("td,th,caption", (element) => rename(element, "div"));
    each("table,thead,tbody,tfoot,tr,colgroup", (element) => element.replaceWith(...[...element.childNodes].filter((child) => child.nodeName !== "COL")));
  }
  if (blocked("image")) each("img", (element) => element.replaceWith(document.createTextNode(element.getAttribute("alt") ?? "")));

  const visit = (element: Element, inherited: TextStyleAttrs, inheritedAlign: string | null) => {
    const tag = element.tagName;
    const style = { ...inherited, ...elementTextStyle(tag, { style: element.getAttribute("style"), color: element.getAttribute("color"), face: element.getAttribute("face") }) };
    const align = BLOCKS.has(tag) ? (elementAlignment({ style: element.getAttribute("style"), align: element.getAttribute("align") }) ?? inheritedAlign) : inheritedAlign;
    const remaining = (element.getAttribute("style") ?? "").replace(STYLE_PROPERTIES, "$1").replace(/^[\s;]+|[\s;]+$/g, "");
    if (remaining) element.setAttribute("style", remaining);
    else element.removeAttribute("style");
    element.removeAttribute("align");
    if (tag === "FONT") { element.removeAttribute("color"); element.removeAttribute("face"); }
    if (options.alignment && align && TEXTBLOCKS.has(tag)) element.setAttribute("style", `${remaining ? `${remaining}; ` : ""}text-align: ${align}`);

    const css = options.textStyle ? textStyleCss(style) : "";
    // Whitespace between blocks is not content; whitespace inside a paragraph or inline element is.
    const inlineContext = !BLOCKS.has(tag) || TEXTBLOCKS.has(tag);
    for (const child of [...element.childNodes]) {
      if (child.nodeType === 1) visit(child as Element, style, align);
      else if (child.nodeType === 3 && css && (inlineContext ? child.textContent : child.textContent?.trim())) {
        const span = document.createElement("span");
        span.setAttribute("style", css);
        child.replaceWith(span);
        span.append(child);
      }
    }
    const aligned = options.alignment ? align : null;
    if (CONTAINERS.has(tag) && (aligned || holdsBlocks(element))) wrapLoosePhrasing(element, aligned);
  };
  // Loose text and inline elements between blocks become a paragraph, keeping the container's alignment.
  const wrapLoosePhrasing = (element: Element, align: string | null) => {
    let run: ChildNode[] = [];
    const flush = (before: ChildNode | null) => {
      if (run.some((node) => node.nodeType === 1 || node.textContent?.trim())) {
        const paragraph = document.createElement("p");
        if (align) paragraph.setAttribute("style", `text-align: ${align}`);
        element.insertBefore(paragraph, before);
        paragraph.append(...run);
      }
      run = [];
    };
    for (const child of [...element.childNodes]) {
      const isBlock = child.nodeType === 1 && (BLOCKS.has((child as Element).tagName) || holdsBlocks(child as Element));
      if (isBlock) flush(child);
      else if (child.nodeType === 1 || child.nodeType === 3) run.push(child);
    }
    flush(null);
  };
  visit(document.body, {}, null);
  if (blocked("horizontalRule")) each("hr", (element) => element.remove());
  return document.body.innerHTML;
}

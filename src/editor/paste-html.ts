import { elementAlignment, elementTextStyle, textStyleCss, type TextStyleAttrs } from "./codec/text-style";

/** Block elements; the same set the server's `fromHtml` treats as blocks. */
const BLOCKS = new Set(["P", "DIV", "BLOCKQUOTE", "UL", "OL", "LI", "PRE", "H1", "H2", "H3", "H4", "H5", "H6", "TABLE", "THEAD", "TBODY", "TFOOT", "TR", "TD", "TH"]);
const TEXTBLOCKS = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6"]);
// Containers whose loose inline content becomes an aligned paragraph.
const CONTAINERS = new Set(["DIV", "BLOCKQUOTE", "LI", "TD", "TH"]);
const STYLE_PROPERTIES = /(^|;)\s*(color|background-color|font-size|font-family|text-align)\s*:[^;]*/gi;

export interface PasteStyleOptions {
  /** Keep literal text style (the profile allows the `textStyle` mark). */
  textStyle: boolean;
  /** Keep paragraph alignment (the profile allows alignment). */
  alignment: boolean;
}

/**
 * Normalize pasted HTML before the editor parses it, with the same rules as the server's `fromHtml`: block and inline
 * elements pass their text style down (an inner value overrides the outer one, attribute by attribute), and block
 * elements pass their alignment to the paragraphs inside them. Each styled text run is wrapped in one canonical
 * `<span style>`; every other colour, font and alignment declaration is removed. When the profile does not allow text
 * style or alignment, they are removed without degrading the rest of the paste. Runs in an inert document.
 */
export function normalizePastedHtml(html: string, options: PasteStyleOptions): string {
  const document = new DOMParser().parseFromString(html, "text/html");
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
    if (options.alignment && align && CONTAINERS.has(tag)) wrapLooseInline(element, align);
  };
  // Loose text and inline elements in an aligned container become a paragraph that keeps the alignment.
  const wrapLooseInline = (element: Element, align: string) => {
    let run: ChildNode[] = [];
    const flush = (before: ChildNode | null) => {
      if (run.some((node) => node.nodeType === 1 || node.textContent?.trim())) {
        const paragraph = document.createElement("p");
        paragraph.setAttribute("style", `text-align: ${align}`);
        element.insertBefore(paragraph, before);
        paragraph.append(...run);
      }
      run = [];
    };
    for (const child of [...element.childNodes]) {
      if (child.nodeType === 1 && BLOCKS.has((child as Element).tagName)) flush(child);
      else if (child.nodeType === 1 || child.nodeType === 3) run.push(child);
    }
    flush(null);
  };
  for (const child of [...document.body.children]) visit(child, {}, null);
  return document.body.innerHTML;
}

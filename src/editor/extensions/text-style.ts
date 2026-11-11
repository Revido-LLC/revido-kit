import { Mark } from "@tiptap/core";
import type { Mark as ProseMirrorMark } from "@tiptap/pm/model";
import { TEXT_STYLE_PROPERTIES, textStyleFromFont, type TextStyleAttribute } from "../codec/text-style";

/** Values for `setTextStyle`; null clears that attribute. */
export type TextStyleInput = Partial<Record<TextStyleAttribute, string | null>>;

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textStyle: {
      /** Set or clear (null) text style attributes on the selection. Refuses the whole call if any value is unsafe. */
      setTextStyle: (attrs: TextStyleInput) => ReturnType;
      /** Remove `textStyle` marks without any attribute from the selection and the stored marks. */
      removeEmptyTextStyle: () => ReturnType;
    };
  }
}

// Inline wrappers a pasted style may come from; block elements never pass their style on.
const INLINE = new Set(["SPAN", "FONT", "A", "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "DEL", "CODE", "SUB", "SUP", "SMALL", "BIG"]);

/** The element's own safe value, else the nearest inline ancestor's: an inner value overrides the outer one. */
function inherited(element: HTMLElement, key: TextStyleAttribute): string | null {
  const { css, safe } = TEXT_STYLE_PROPERTIES[key];
  for (let current: HTMLElement | null = element; current && INLINE.has(current.tagName); current = current.parentElement) {
    const legacy = current.tagName === "FONT" ? textStyleFromFont({ color: current.getAttribute("color"), face: current.getAttribute("face") }) : {};
    const value = safe(current.style.getPropertyValue(css)) ?? legacy[key as keyof typeof legacy] ?? null;
    if (value) return value;
  }
  return null;
}
const hasStyle = (element: HTMLElement) => (Object.keys(TEXT_STYLE_PROPERTIES) as TextStyleAttribute[]).some((key) => inherited(element, key));
const isEmpty = (mark: ProseMirrorMark) => Object.values(mark.attrs).every((value) => value == null);

/**
 * Literal text style, as TipTap's `textStyle` mark with `color`, `backgroundColor`, `fontSize` and `fontFamily`
 * attributes. Pasted or loaded styles show while editing, and text typed inside a styled run keeps its style (the mark
 * is inclusive). Only values passing the codec grammar are parsed or rendered; spans without one are ignored.
 */
export const TextStyle = Mark.create({
  name: "textStyle",
  // TipTap's TextStyle priority: the styled span wraps the other marks.
  priority: 101,
  addAttributes() {
    return Object.fromEntries(
      (Object.entries(TEXT_STYLE_PROPERTIES) as [TextStyleAttribute, (typeof TEXT_STYLE_PROPERTIES)[TextStyleAttribute]][]).map(([key, { css, safe }]) => [
        key,
        {
          default: null,
          parseHTML: (element: HTMLElement) => inherited(element, key),
          renderHTML: (attrs: Record<string, unknown>) => {
            const value = safe(attrs[key]);
            return value ? { style: `${css}: ${value}` } : {};
          },
        },
      ]),
    );
  },
  parseHTML() {
    return [
      { tag: "span[style]", consuming: false, getAttrs: (element) => (hasStyle(element) ? {} : false) },
      { tag: "font", consuming: false, getAttrs: (element) => (hasStyle(element) ? {} : false) },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ["span", HTMLAttributes, 0];
  },
  addCommands() {
    return {
      setTextStyle:
        (attrs) =>
        ({ chain }) => {
          const next: Record<string, string | null> = {};
          for (const [key, value] of Object.entries(attrs)) {
            if (!(key in TEXT_STYLE_PROPERTIES)) return false;
            const safe = value == null ? null : TEXT_STYLE_PROPERTIES[key as TextStyleAttribute].safe(value);
            if (value != null && !safe) return false;
            next[key] = safe;
          }
          return chain().setMark(this.name, next).removeEmptyTextStyle().run();
        },
      removeEmptyTextStyle:
        () =>
        ({ tr }) => {
          const { from, to, empty, $from } = tr.selection;
          if (empty) {
            const stored = (tr.storedMarks ?? $from.marks()).find((mark) => mark.type === this.type);
            if (stored && isEmpty(stored)) tr.removeStoredMark(this.type);
            return true;
          }
          tr.doc.nodesBetween(from, to, (node, pos) => {
            const mark = node.isText ? node.marks.find((candidate) => candidate.type === this.type) : undefined;
            if (mark && isEmpty(mark)) tr.removeMark(Math.max(pos, from), Math.min(pos + node.nodeSize, to), this.type);
          });
          return true;
        },
    };
  },
});

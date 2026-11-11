import { Mark } from "@tiptap/core";
import type { Mark as ProseMirrorMark } from "@tiptap/pm/model";
import { TEXT_STYLE_PROPERTIES, elementTextStyle, isTextStyleAttribute, type TextStyleAttribute } from "../codec/text-style";

/** Values for `setTextStyle`; null clears that attribute. */
export type TextStyleInput = Partial<Record<TextStyleAttribute, string | null>>;

export interface TextStyleOptions {
  /** Whether the current profile allows text style; `setTextStyle` refuses otherwise. */
  isAllowed: () => boolean;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textStyle: {
      /** Set or clear (null) text style attributes on the selection. Refuses the whole call if any value is unsafe or the profile does not allow text style. */
      setTextStyle: (attrs: TextStyleInput) => ReturnType;
      /** Remove `textStyle` marks without any attribute from the selection and the stored marks. */
      removeEmptyTextStyle: () => ReturnType;
    };
  }
}

const own = (element: HTMLElement) =>
  elementTextStyle(element.tagName, { style: element.getAttribute("style"), color: element.getAttribute("color"), face: element.getAttribute("face") });
// Pasted and dropped HTML is normalized first (paste-html.ts): every styled run is already wrapped in one span carrying
// its full, inherited style, so each element's own style is read alone, from the raw style text like `fromHtml`.
const hasStyle = (element: HTMLElement) => Object.keys(own(element)).length > 0;
const isEmpty = (mark: ProseMirrorMark) => Object.values(mark.attrs).every((value) => value == null);

/**
 * Literal text style, as TipTap's `textStyle` mark with `color`, `backgroundColor`, `fontSize` and `fontFamily`
 * attributes. Pasted or loaded styles show while editing, and text typed inside a styled run keeps its style (the mark
 * is inclusive). Only values passing the codec grammar are parsed or rendered; spans without one are ignored.
 */
export const TextStyle = Mark.create<TextStyleOptions>({
  name: "textStyle",
  // TipTap's TextStyle priority: the styled span wraps the other marks.
  priority: 101,
  addOptions() {
    return { isAllowed: () => true };
  },
  addAttributes() {
    return Object.fromEntries(
      (Object.entries(TEXT_STYLE_PROPERTIES) as [TextStyleAttribute, (typeof TEXT_STYLE_PROPERTIES)[TextStyleAttribute]][]).map(([key, { css, safe }]) => [
        key,
        {
          default: null,
          parseHTML: (element: HTMLElement) => own(element)[key] ?? null,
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
          if (!this.options.isAllowed()) return false;
          const next: Record<string, string | null> = {};
          for (const [key, value] of Object.entries(attrs)) {
            if (!isTextStyleAttribute(key)) return false;
            const safe = value == null ? null : TEXT_STYLE_PROPERTIES[key].safe(value);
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

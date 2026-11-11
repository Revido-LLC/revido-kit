import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { hasDisallowedContent, allowsMark, type EditorProfile } from "../profiles";
import type { RichDoc } from "../codec/schema";
import { elementAlignment } from "../codec/text-style";

/** Final transaction boundary covers shortcuts, consumer commands and programmatic insertions. */
export function profileExtension(getProfile: () => EditorProfile) {
  return Extension.create({
    name: "kit-channel-profile",
    addProseMirrorPlugins() {
      return [new Plugin({ filterTransaction: (transaction) => (!transaction.storedMarks?.some((mark) => !allowsMark(getProfile(), mark.type.name))) && (!transaction.docChanged || !hasDisallowedContent(transaction.doc.toJSON() as RichDoc, getProfile())) })];
    },
    addGlobalAttributes() {
      return [{ types: ["paragraph"], attributes: { textAlign: {
        default: null,
        // text-align or the legacy align attribute, only left/center/right/justify (as `fromHtml` reads it).
        parseHTML: (element) => elementAlignment({ style: element.getAttribute("style"), align: element.getAttribute("align") }),
        renderHTML: (attrs) => ["left", "center", "right", "justify"].includes(attrs.textAlign) ? { style: `text-align: ${attrs.textAlign}` } : {},
      } } }];
    },
  });
}

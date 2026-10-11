import { mergeAttributes } from "@tiptap/core";
import Mention from "@tiptap/extension-mention";
/** Keep the stored kind/id/label contract; providers and routing belong to apps. */
export const Mentions = Mention.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      kind: {
        default: "user",
        parseHTML: (el) => el.getAttribute("data-kind"),
      },
      avatar: { default: null },
    };
  },
  addProseMirrorPlugins() {
    return [];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-type": "mention",
        "data-kind": node.attrs.kind,
        "data-id": node.attrs.id,
        "data-label": node.attrs.label,
        class: "rounded-control bg-primary-subtle px-1 text-primary-text",
      }),
      `@${String(node.attrs.label ?? node.attrs.id)}`,
    ];
  },
});

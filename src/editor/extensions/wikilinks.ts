import { Node, mergeAttributes } from "@tiptap/core";
/** Immutable document identity, retaining unresolved legacy targets for round-trips. */
export const Wikilinks = Node.create({
  name: "wikilink",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes() {
    return {
      id: { default: null },
      target: { default: null },
      label: { default: "" },
      alias: { default: null },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'a[data-wikilink="true"]',
        getAttrs: (el) => ({
          id: el.getAttribute("data-doc-id"),
          target: el.getAttribute("data-target"),
          label: el.textContent,
          alias: el.getAttribute("data-alias"),
        }),
      },
    ];
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      "a",
      mergeAttributes(HTMLAttributes, {
        "data-wikilink": "true",
        "data-doc-id": node.attrs.id,
        "data-target": node.attrs.target,
        "data-alias": node.attrs.alias,
        href: `#doc:${encodeURIComponent(
          String(node.attrs.id ?? node.attrs.target)
        )}`,
        class:
          "text-primary-text underline decoration-border underline-offset-2",
      }),
      String(node.attrs.label),
    ];
  },
});

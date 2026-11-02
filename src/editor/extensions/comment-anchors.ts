import { Extension, Mark, mergeAttributes } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { EditorProps } from "../types";
const key = new PluginKey<DecorationSet>("kit-comment-anchors");
const highlight = "rounded-sm bg-warning-subtle text-foreground";
/** Persisted marks and supplied selection ranges use the same highlight treatment. */
export const CommentAnchor = Mark.create({
  name: "commentAnchor",
  inclusive: false,
  addAttributes() {
    return { id: { default: null } };
  },
  parseHTML() {
    return [
      {
        tag: "mark[data-comment-anchor]",
        getAttrs: (el) => ({ id: el.getAttribute("data-comment-anchor") }),
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "mark",
      mergeAttributes(HTMLAttributes, {
        "data-comment-anchor": HTMLAttributes.id,
        class: highlight,
      }),
      0,
    ];
  },
});
/** Map supplied ranges through edits instead of leaving highlights at stale offsets. */
export function commentAnchorExtension(
  get: () => EditorProps["commentAnchors"]
) {
  return Extension.create({
    name: "kit-comment-ranges",
    addProseMirrorPlugins() {
      const decorations = (doc: Parameters<typeof DecorationSet.create>[0]) =>
        DecorationSet.create(
          doc,
          (get()?.anchors ?? []).flatMap((a) =>
            a.from >= 0 && a.to > a.from && a.to <= doc.content.size
              ? [
                  Decoration.inline(a.from, a.to, {
                    "data-comment-anchor": a.id,
                    class: highlight,
                  }),
                ]
              : []
          )
        );
      return [
        new Plugin({
          key,
          state: {
            init: (_, state) => decorations(state.doc),
            apply: (tr, set) =>
              tr.getMeta(key)
                ? decorations(tr.doc)
                : set.map(tr.mapping, tr.doc),
          },
          props: {
            decorations: (state) => key.getState(state),
            handleClick: (_, __, event) => {
              const id = (event.target as Element | null)
                ?.closest("[data-comment-anchor]")
                ?.getAttribute("data-comment-anchor");
              if (!id) return false;
              get()?.onAnchorClick?.(id);
              return true;
            },
          },
        }),
      ];
    },
  });
}
export const commentAnchorKey = key;

import { Extension } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import {
  Plugin,
  PluginKey,
  type EditorState,
  type Transaction,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

/** A heading a create drawer prefilled from a description template. */
export interface TemplateHeading {
  heading: string;
  prompt?: string | null;
}

const templateHeadingsKey = new PluginKey("templateHeadings");

const PLACEHOLDER_CLASS =
  "before:content-[attr(data-placeholder)] before:text-foreground-tertiary before:float-left before:h-0 before:pointer-events-none";

function headingKey(text: string): string {
  return text.trim().toLocaleLowerCase("en-US");
}

function lockedHeadingCounts(
  doc: ProseMirrorNode,
  locked: ReadonlyMap<string, TemplateHeading>,
): Map<string, number> {
  const counts = new Map<string, number>();
  doc.forEach((node) => {
    if (node.type.name !== "heading") return;
    const key = headingKey(node.textContent);
    if (locked.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return counts;
}

/** True when `after` lost (deleted, renamed or unwrapped) a template heading. */
export function removesTemplateHeading(
  before: ProseMirrorNode,
  after: ProseMirrorNode,
  locked: ReadonlyMap<string, TemplateHeading>,
): boolean {
  const remaining = lockedHeadingCounts(after, locked);
  for (const [key, count] of lockedHeadingCounts(before, locked)) {
    if ((remaining.get(key) ?? 0) < count) return true;
  }
  return false;
}

/**
 * Inserts an empty paragraph under each template heading that has nothing
 * under it, so every section has a line to type on. Markdown can't store an
 * empty paragraph, so this has to happen in the editor.
 */
export function templateSpacingTransaction(
  state: EditorState,
  locked: ReadonlyMap<string, TemplateHeading>,
): Transaction | null {
  const positions: number[] = [];
  const { doc } = state;
  doc.forEach((node, offset, index) => {
    if (node.type.name !== "heading" || !locked.has(headingKey(node.textContent))) {
      return;
    }
    const next = index + 1 < doc.childCount ? doc.child(index + 1) : null;
    if (!next || next.type.name === "heading") positions.push(offset + node.nodeSize);
  });
  const paragraph = state.schema.nodes.paragraph;
  if (positions.length === 0 || !paragraph) return null;
  const tr = state.tr;
  // Back to front, so earlier positions stay valid.
  for (const pos of positions.reverse()) {
    tr.insert(pos, paragraph.create());
  }
  return tr.setMeta("addToHistory", false);
}

/**
 * Create-mode guard for template headings: they can't be deleted or renamed,
 * each keeps a line to type on, and that line shows the section's guidance
 * while it is empty. Programmatic loads (`setContent` without an update) pass.
 */
export function createTemplateHeadingsExtension(headings: readonly TemplateHeading[]) {
  const locked = new Map(headings.map((h) => [headingKey(h.heading), h]));

  return Extension.create({
    name: "templateHeadings",

    onCreate() {
      const tr = templateSpacingTransaction(this.editor.state, locked);
      if (tr) this.editor.view.dispatch(tr.setMeta("preventUpdate", true));
    },

    addProseMirrorPlugins() {
      return [
        new Plugin({
          key: templateHeadingsKey,
          filterTransaction(tr, state) {
            if (!tr.docChanged || tr.getMeta("preventUpdate")) return true;
            return !removesTemplateHeading(state.doc, tr.doc, locked);
          },
          appendTransaction(transactions, _oldState, newState) {
            if (!transactions.some((tr) => tr.docChanged)) return null;
            return templateSpacingTransaction(newState, locked);
          },
          props: {
            decorations(state) {
              const decorations: Decoration[] = [];
              const { doc } = state;
              doc.forEach((node, offset, index) => {
                if (node.type.name !== "heading") return;
                const section = locked.get(headingKey(node.textContent));
                const prompt = section?.prompt?.trim();
                if (!prompt || index + 1 >= doc.childCount) return;
                const next = doc.child(index + 1);
                if (next.type.name !== "paragraph" || next.content.size > 0) return;
                const from = offset + node.nodeSize;
                decorations.push(
                  Decoration.node(from, from + next.nodeSize, {
                    class: PLACEHOLDER_CLASS,
                    "data-placeholder": prompt,
                  }),
                );
              });
              return DecorationSet.create(doc, decorations);
            },
          },
        }),
      ];
    },
  });
}

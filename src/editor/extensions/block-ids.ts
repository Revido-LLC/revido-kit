import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import { RICH_BLOCK_TYPES, type RichDoc, type RichNode } from "../codec/schema";

const blockTypes = new Set<string>(RICH_BLOCK_TYPES);
let counter = 0;
const newId = () => typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
  ? crypto.randomUUID() : `block-${Date.now().toString(36)}-${(++counter).toString(36)}`;

/** Assign missing or copied IDs without changing caller-owned canonical JSON. */
export function withBlockIds(doc: RichDoc, current?: RichDoc): RichDoc {
  const seen = new Set<string>();
  const copy = (node: RichNode, currentNode?: RichNode): RichNode => {
    let attrs = node.attrs;
    if (blockTypes.has(node.type)) {
      const previous = typeof attrs?.blockId === "string" && attrs.blockId ? attrs.blockId
        : currentNode?.type === node.type && typeof currentNode.attrs?.blockId === "string" ? currentNode.attrs.blockId : null;
      const blockId = previous && !seen.has(previous) ? previous : newId();
      seen.add(blockId);
      attrs = { ...attrs, blockId };
    }
    return { ...node, ...(attrs ? { attrs } : {}), ...(node.content ? { content: node.content.map((child, index) => copy(child, currentNode?.content?.[index])) } : {}) };
  };
  return copy(doc, current) as RichDoc;
}

/** Splits/pastes can duplicate attributes; normalize identities in the same transaction cycle. */
export const BlockIds = Extension.create({
  name: "kitBlockIds",
  addGlobalAttributes() {
    return [{ types: [...blockTypes], attributes: {
      blockId: { default: null, parseHTML: () => null, renderHTML: () => ({}) },
    } }];
  },
  addProseMirrorPlugins() {
    return [new Plugin({
      appendTransaction(transactions, _oldState, state) {
        if (!transactions.some((transaction) => transaction.docChanged)) return null;
        const seen = new Set<string>();
        const tr = state.tr;
        state.doc.descendants((node, pos) => {
          if (!blockTypes.has(node.type.name)) return;
          const previous = typeof node.attrs.blockId === "string" && node.attrs.blockId ? node.attrs.blockId : null;
          const blockId = previous && !seen.has(previous) ? previous : newId();
          seen.add(blockId);
          if (previous !== blockId) tr.setNodeMarkup(pos, undefined, { ...node.attrs, blockId });
        });
        return tr.docChanged ? tr.setMeta("addToHistory", false).setMeta("kit-block-ids", true) : null;
      },
    })];
  },
});

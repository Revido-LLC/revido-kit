/** Optional rich-text entry. Core Kit imports never load the editor engine.
 * JSON preserves identities, media, marks and anchors. Derived Markdown is
 * portable for integrations, search, email and diffs. Codecs are server-safe.
 */
export { Editor } from "./editor";
export { EditorComposer } from "./composer";
export { EditorReadOnly } from "./read-only";
export type { EditorProps, MentionItem, SlashCommand } from "./types";
export { RICH_SCHEMA, validateRichDoc } from "./codec/schema";
export type { RichDoc, RichNode, RichMark } from "./codec/schema";
export { toMarkdown } from "./codec/to-markdown";
export { fromMarkdown } from "./codec/from-markdown";

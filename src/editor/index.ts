/** Optional rich-text entry. Core Kit imports never load the editor engine.
 * JSON preserves identities, media, marks and anchors. Derived Markdown is
 * portable for integrations, search, email and diffs. Codecs are server-safe.
 */
export { EditorProvider } from "./reference-provider";
export { Editor } from "./editor";
export { EditorComposer } from "./composer";
export { EditorReadOnly } from "./read-only";
export { EditorAgentTarget } from "./agent-target";
export type { EditorAgentConfig } from "./agent-target";
export type {
  EditorProps,
  ReferenceAttrs,
  ReferenceItem,
  ReferenceSource,
  ReferenceFilter,
  ReferenceTriggerMenu,
  MediaUploader,
  MediaSrcResolver,
  UploadedMedia,
  SlashCommand,
} from "./types";
export { RICH_SCHEMA, richDocSchema, validateRichDoc } from "./codec/schema";
export type { RichDoc, RichNode, RichMark } from "./codec/schema";
export { toMarkdown } from "./codec/to-markdown";
export { fromMarkdown } from "./codec/from-markdown";

export type { TemplateHeading } from "./extensions/template-headings";
export { toHtml, fromHtml } from "./codec/html";
export { toWhatsAppMarkup, fromWhatsAppMarkup } from "./codec/whatsapp";
export { editorProfiles, type EditorProfile, type EditorProfileInput } from "./profiles";
export type { EditorHandle } from "./types";

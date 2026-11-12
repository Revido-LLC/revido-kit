/**
 * Server-safe rich text codec (`@revido-llc/kit/editor/codec`): pure JSON ⇄
 * Markdown with no React or TipTap, so API routes, server actions and backfill
 * scripts can validate and convert content without loading the editor.
 * Private media retains durable relative storage paths in JSON and Markdown.
 * MCP and other consumers resolve those paths through their own authorized storage.
 */
export { fromMarkdown } from "./from-markdown";
export { toMarkdown } from "./to-markdown";
export {
  RICH_SCHEMA,
  richDocSchema,
  isSafeRichUrl,
  migrateRichDocReferences,
  validateRichDoc,
  type ReferenceAttrs,
  type RichDoc,
  type RichMark,
  type RichNode,
} from "./schema";
export { safeTextColor, safeFontSize, safeFontFamily, FONT_SIZE_PRESETS, FONT_FAMILY_PRESETS } from "./text-style";
export { toHtml, fromHtml } from "./html";
export { toWhatsAppMarkup, fromWhatsAppMarkup } from "./whatsapp";
export { editorProfiles, resolveEditorProfile, applyEditorProfile, type EditorProfile, type EditorProfileInput } from "../profiles";

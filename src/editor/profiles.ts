import { RICH_SCHEMA, type RichDoc, type RichNode } from "./codec/schema";

/** Channel policy shared by the editing surfaces and server codecs. Missing lists allow the full schema. */
export interface EditorProfile {
  allowedMarks?: readonly string[];
  allowedNodes?: readonly string[];
  /** Markdown-style typing rules. Defaults to true. */
  inputRules?: boolean;
  /** Automatic paste formatting. Defaults to inputRules. */
  pasteRules?: boolean;
  /** Paragraph alignment controls and attributes. Defaults to true for custom profiles. */
  alignment?: boolean;
}
const channelNodes = ["doc", "paragraph", "text", "hardBreak", "bulletList", "orderedList", "listItem", "blockquote", "codeBlock"] as const;
const whatsapp: EditorProfile = { allowedMarks: ["bold", "italic", "strike", "code"], allowedNodes: channelNodes, alignment: false };
/** Ready-to-use channel policies. The literal profile keeps typed markup unchanged. */
export const editorProfiles = {
  email: { allowedMarks: ["bold", "italic", "underline", "strike", "link", "code", "textStyle"], allowedNodes: channelNodes, alignment: true },
  whatsapp,
  "whatsapp-markup-literal": { ...whatsapp, inputRules: false, pasteRules: false },
} satisfies Record<string, EditorProfile>;
/** A built-in policy name or a custom policy using canonical TipTap node/mark names. */
export type EditorProfileInput = keyof typeof editorProfiles | EditorProfile;
/** Resolve a policy without browser globals; omitted policy preserves the existing editor. */
export function resolveEditorProfile(profile?: EditorProfileInput): EditorProfile {
  return typeof profile === "string" ? editorProfiles[profile] : profile ?? {};
}
/** Structural nodes needed for a valid document are always available. Lists include their item node. */
export function allowsNode(profile: EditorProfile, type: string): boolean {
  if (["doc", "paragraph", "text", "hardBreak"].includes(type)) return true;
  if (type === "listItem") return !profile.allowedNodes || profile.allowedNodes.some((node) => ["bulletList", "orderedList", "listItem"].includes(node));
  if (["tableRow", "tableHeader", "tableCell"].includes(type)) return !profile.allowedNodes || profile.allowedNodes.includes("table") || profile.allowedNodes.includes(type);
  if (type === "taskItem") return !profile.allowedNodes || profile.allowedNodes.includes("taskList");
  if (type === "imageUpload") type = "image";
  if (type === "videoUpload") type = "video";
  return !profile.allowedNodes || profile.allowedNodes.includes(type);
}
/** Whether a canonical mark is enabled for this channel. Text style is opt-in: only profiles that list it allow it. */
export function allowsMark(profile: EditorProfile, type: string): boolean {
  if (type === "textStyle") return Boolean(profile.allowedMarks?.includes(type));
  return !profile.allowedMarks || profile.allowedMarks.includes(type);
}
/** Plain text fallback retains block boundaries and accessible media/reference labels. */
export function richText(node: RichNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  if (node.type === "image") return String(node.attrs?.alt ?? "");
  if (node.type === "reference") return String(node.attrs?.label ?? "");
  if (node.type === "video") return String(node.attrs?.title ?? node.attrs?.src ?? "");
  return (node.content ?? []).map(richText).join(["paragraph", "heading", "codeBlock"].includes(node.type) ? "" : "\n");
}
/** Detect content requiring degradation, including paragraph alignment. */
export function hasDisallowedContent(node: RichNode, profile: EditorProfile): boolean {
  return !allowsNode(profile, node.type) || Boolean(node.marks?.some((mark) => !allowsMark(profile, mark.type))) ||
    Boolean(profile.alignment === false && node.attrs?.textAlign && node.attrs.textAlign !== "left") ||
    Boolean(node.content?.some((child) => hasDisallowedContent(child, profile)));
}
/** Degrade unsupported blocks to plain paragraphs and strip unsupported marks without mutating input. */
export function applyEditorProfile(doc: RichDoc, input?: EditorProfileInput): RichDoc {
  const profile = resolveEditorProfile(input);
  const clean = (node: RichNode): RichNode | null => {
    if (!allowsNode(profile, node.type)) {
      const text = richText(node);
      if (["image", "reference"].includes(node.type)) return text ? { type: "text", text } : null;
      return { type: "paragraph", ...(text ? { content: [{ type: "text", text }] } : {}) };
    }
    const marks = node.marks?.filter((mark) => allowsMark(profile, mark.type));
    const attrs = node.attrs ? { ...node.attrs } : undefined;
    if (attrs && profile.alignment === false) delete attrs.textAlign;
    const { marks: _marks, ...rest } = node;
    return { ...rest, ...(attrs ? { attrs } : {}), ...(marks?.length ? { marks } : {}), ...(node.content ? { content: node.content.map(clean).filter((child): child is RichNode => child !== null) } : {}) };
  };
  return { type: "doc", content: doc.content.length ? doc.content.map(clean).filter((child): child is RichNode => child !== null) : [{ type: "paragraph" }] };
}
/** Names of extensions whose automatic rules are allowed by the channel. */
export function profileRuleNames(profile: EditorProfile): string[] {
  return [...RICH_SCHEMA.nodes.filter((name) => allowsNode(profile, name)), ...RICH_SCHEMA.marks.filter((name) => allowsMark(profile, name)), ...(!profile.allowedNodes && !profile.allowedMarks ? ["typography"] : [])];
}
/** Built-in slash command mapping; unknown consumer commands remain available and transactions are still checked. */
export function allowsSlashCommand(profile: EditorProfile, id: string): boolean {
  const node = id.startsWith("heading-") ? "heading" : ({ text: "paragraph", bullet: "bulletList", numbered: "orderedList", task: "taskList", quote: "blockquote", "code-block": "codeBlock", divider: "horizontalRule", table: "table", image: "image", video: "video", "upload-video": "video" } as Record<string, string>)[id];
  return !node || allowsNode(profile, node);
}

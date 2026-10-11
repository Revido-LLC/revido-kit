/** Canonical TipTap JSON, shared by browser editors and server save paths. */
export interface RichMark {
  type: string;
  attrs?: Record<string, unknown>;
}
/** A node in the portable editor schema; attributes are JSON values. */
export interface RichNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichNode[];
  text?: string;
  marks?: RichMark[];
}
/** Lossless rich text. Markdown is derived from this document, never canonical. */
export type RichDoc = { type: "doc"; content: RichNode[] };
/** Nodes and marks accepted by both the editor engine and server validation. */
export const RICH_SCHEMA = {
  nodes: [
    "doc",
    "paragraph",
    "text",
    "heading",
    "blockquote",
    "bulletList",
    "orderedList",
    "listItem",
    "taskList",
    "taskItem",
    "codeBlock",
    "hardBreak",
    "horizontalRule",
    "image",
    "mention",
    "wikilink",
    "table",
    "tableRow",
    "tableHeader",
    "tableCell",
  ],
  marks: [
    "bold",
    "italic",
    "underline",
    "strike",
    "code",
    "link",
    "highlight",
    "commentAnchor",
  ],
} as const;

/** URLs supported by rich text. Protocol-relative and executable URLs are refused. */
export function isSafeRichUrl(url: unknown): url is string {
  if (
    typeof url !== "string" ||
    !url ||
    /[\u0000-\u0020\u007f\\]/.test(url) ||
    url.startsWith("//")
  )
    return false;
  if (!/^[a-z][a-z\d+.-]*:/i.test(url)) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:")
      return Boolean(parsed.hostname);
    return (
      parsed.protocol === "mailto:" && /^[^@]+@[^@]+$/.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}
const inline = new Set(["text", "hardBreak", "mention", "wikilink", "image"]);
const blocks = new Set([
  "paragraph",
  "heading",
  "blockquote",
  "bulletList",
  "orderedList",
  "taskList",
  "codeBlock",
  "horizontalRule",
  "table",
]);
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** Reject malformed or unknown schema content before persisting untrusted JSON. */
export function validateRichDoc(
  doc: unknown
): { ok: true; doc: RichDoc } | { ok: false; reason: string } {
  const seen = new WeakSet<object>();
  let count = 0;
  function check(
    value: unknown,
    parent: string | null,
    depth: number
  ): string | null {
    if (!object(value) || typeof value.type !== "string")
      return "Node requires a type";
    if (++count > 100000 || depth > 100 || seen.has(value))
      return "Document is too deeply nested or cyclic";
    seen.add(value);
    const type = value.type;
    if (!(RICH_SCHEMA.nodes as readonly string[]).includes(type))
      return `Unknown node: ${type}`;
    if (!parent && type !== "doc") return "Root must be a doc";
    if (parent) {
      const allowed =
        parent === "doc" ||
        parent === "blockquote" ||
        parent === "listItem" ||
        parent === "taskItem" ||
        parent === "tableCell" ||
        parent === "tableHeader"
          ? blocks
          : parent === "paragraph" || parent === "heading"
          ? inline
          : parent === "codeBlock"
          ? new Set(["text"])
          : parent === "bulletList" || parent === "orderedList"
          ? new Set(["listItem"])
          : parent === "taskList"
          ? new Set(["taskItem"])
          : parent === "table"
          ? new Set(["tableRow"])
          : parent === "tableRow"
          ? new Set(["tableHeader", "tableCell"])
          : new Set();
      if (!allowed.has(type)) return `Invalid ${type} inside ${parent}`;
    }
    if (value.attrs !== undefined && !object(value.attrs))
      return `Invalid attributes on ${type}`;
    const attrs = object(value.attrs) ? value.attrs : {};
    if (type === "text" && (typeof value.text !== "string" || !value.text))
      return "Text requires non-empty text";
    if (type === "heading" && ![1, 2, 3, 4, 5, 6].includes(Number(attrs.level)))
      return "Heading level must be 1–6";
    if (type === "image" && !isSafeRichUrl(attrs.src))
      return "Invalid image URL";
    if (
      type === "mention" &&
      (typeof attrs.id !== "string" ||
        !attrs.id ||
        typeof attrs.label !== "string" ||
        typeof attrs.kind !== "string")
    )
      return "Mention requires id, label and kind";
    if (
      type === "wikilink" &&
      typeof attrs.target !== "string" &&
      typeof attrs.id !== "string"
    )
      return "Wikilink requires a target or id";
    if (value.marks !== undefined) {
      if (!Array.isArray(value.marks)) return "Marks must be an array";
      const markTypes = new Set<unknown>();
      for (const mark of value.marks) {
        if (
          !object(mark) ||
          !(RICH_SCHEMA.marks as readonly unknown[]).includes(mark.type)
        )
          return `Unknown mark: ${
            object(mark) ? String(mark.type) : "invalid"
          }`;
        if (mark.attrs !== undefined && !object(mark.attrs))
          return "Invalid mark attributes";
        if (
          mark.type === "link" &&
          (!object(mark.attrs) || !isSafeRichUrl(mark.attrs.href))
        )
          return "Invalid link URL";
        if (markTypes.has(mark.type))
          return `Duplicate mark: ${String(mark.type)}`;
        markTypes.add(mark.type);
      }
      if (parent === "codeBlock" && value.marks.length)
        return "Code blocks do not allow marks";
    }
    if (value.content !== undefined && !Array.isArray(value.content))
      return "Content must be an array";
    if (
      [
        "doc",
        "blockquote",
        "bulletList",
        "orderedList",
        "taskList",
        "listItem",
        "taskItem",
        "table",
        "tableRow",
        "tableHeader",
        "tableCell",
      ].includes(type) &&
      (!Array.isArray(value.content) || value.content.length === 0)
    )
      return `${type} requires content`;
    if (
      ["listItem", "taskItem"].includes(type) &&
      (!Array.isArray(value.content) ||
        !object(value.content[0]) ||
        value.content[0].type !== "paragraph")
    )
      return `${type} must begin with a paragraph`;
    for (const child of (value.content as unknown[] | undefined) ?? []) {
      const error = check(child, type, depth + 1);
      if (error) return error;
    }
    return null;
  }
  const reason = check(doc, null, 0);
  return reason ? { ok: false, reason } : { ok: true, doc: doc as RichDoc };
}

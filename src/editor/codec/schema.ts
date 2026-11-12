import { hasSensitiveUrlParameters, isSafeMediaUrl, parseVideoUrl } from "../media-url";
import type { JSONSchema7 } from "../../manifest/types";
import { isValidTextStyleAttrs } from "./text-style";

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
/** One portable identity across configured reference sources and server codecs. */
export interface ReferenceAttrs extends Record<string, unknown> {
  type: string;
  id: string;
  label: string;
  /** Legacy document targets retain their original Markdown spelling. */
  target?: string | null;
  alias?: string | null;
}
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
    "reference",
    "video",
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
    "textStyle",
  ],
} as const;

/** URLs supported by rich text. Protocol-relative and executable URLs are refused. */
export function isSafeRichUrl(url: unknown): url is string {
  if (
    typeof url !== "string" ||
    !url ||
    /[\u0000-\u0020\u007f\\]/.test(url) ||
    hasSensitiveUrlParameters(url) ||
    url.startsWith("//")
  )
    return false;
  if (!/^[a-z][a-z\d+.-]*:/i.test(url)) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:")
      return /^https?:\/\/[^/?#@]+([/?#]|$)/i.test(url) && Boolean(parsed.hostname) &&
        !parsed.username && !parsed.password;
    return (
      parsed.protocol === "mailto:" && /^[^@]+@[^@]+$/.test(parsed.pathname)
    );
  } catch {
    return false;
  }
}
const inline = new Set([
  "text",
  "hardBreak",
  "reference",
  "mention",
  "wikilink",
  "image",
]);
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
  "video",
]);
/** All structural blocks carry identity; inline text, media and references do not. */
export const RICH_BLOCK_TYPES = RICH_SCHEMA.nodes.filter((type) =>
  !["doc", "text", "hardBreak", "image", "reference"].includes(type),
);

const childTypes = (parent: string): readonly string[] =>
  ["doc", "blockquote", "listItem", "taskItem", "tableCell", "tableHeader"].includes(parent)
    ? [...blocks]
    : ["paragraph", "heading"].includes(parent) ? [...inline].filter((type) => !["mention", "wikilink"].includes(type))
    : parent === "codeBlock" ? ["text"]
    : ["bulletList", "orderedList"].includes(parent) ? ["listItem"]
    : parent === "taskList" ? ["taskItem"]
    : parent === "table" ? ["tableRow"]
    : parent === "tableRow" ? ["tableHeader", "tableCell"] : [];

const nodeSchema = (type: string): JSONSchema7 => {
  const children = childTypes(type);
  const required = ["type", ...(type === "doc" ? ["content"] : type === "text" ? ["text"] : [])];
  return {
    type: "object", required, additionalProperties: false,
    properties: {
      type: { const: type },
      ...(type === "text" ? { text: { type: "string", minLength: 1 } as JSONSchema7 } : {}),
      attrs: { type: "object", properties: {
        ...(RICH_BLOCK_TYPES.includes(type as typeof RICH_BLOCK_TYPES[number]) ? { blockId: { type: "string" as const } } : {}),
        ...(type === "heading" ? { level: { type: "integer" as const, enum: [1, 2, 3, 4, 5, 6] } } : {}),
        ...(type === "image" || type === "video" ? { src: { type: "string" as const }, width: { type: "number" as const }, height: { type: "number" as const } } : {}),
        ...(type === "reference" ? { type: { type: "string" as const }, id: { type: "string" as const }, label: { type: "string" as const } } : {}),
      }, additionalProperties: true },
      ...(children.length ? { content: { type: "array" as const, items: { anyOf: children.map((name) => ({ $ref: `#/definitions/${name}` })) } } } : {}),
      marks: { type: "array", items: { $ref: "#/definitions/mark" } },
    },
  };
};

/** Recursive document format for agents; URL safety and bounds share the runtime codec. */
export const richDocSchema: JSONSchema7 = {
  $schema: "http://json-schema.org/draft-07/schema#",
  ...nodeSchema("doc"),
  "x-kit-codec": "richDoc",
  definitions: {
    node: { anyOf: RICH_SCHEMA.nodes.map((name) => ({ $ref: `#/definitions/${name}` })) },
    ...Object.fromEntries(RICH_SCHEMA.nodes.map((name) => [name, nodeSchema(name)])),
    mark: { type: "object", required: ["type"], additionalProperties: false, properties: {
      type: { type: "string", enum: [...RICH_SCHEMA.marks] },
      attrs: { type: "object", additionalProperties: true },
    } },
  },
};
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function referenceNode(node: RichNode): RichNode {
  const attrs = node.attrs ?? {};
  if (node.type === "mention") {
    const { kind, ...identity } = attrs;
    return { ...node, type: "reference", attrs: {
      ...identity, type: kind ?? attrs.type, label: attrs.label ?? attrs.displayName,
    } };
  }
  if (node.type !== "wikilink") return node;
  const target = String(
    attrs.target ?? (attrs.id ? `id:${String(attrs.id)}` : (attrs.label ?? "")),
  );
  const id =
    typeof attrs.id === "string" && attrs.id
      ? attrs.id
      : target.startsWith("id:")
        ? target.slice(3)
        : target;
  const label = String(attrs.label ?? attrs.alias ?? target);
  const alias = attrs.alias ?? (attrs.target ? null : attrs.label);
  return {
    ...node,
    type: "reference",
    attrs: {
      type: "doc",
      id,
      label,
      ...(target === `id:${id}` && alias === label
        ? {}
        : { target, alias: alias ?? null }),
    },
  };
}

/** Normalize previously stored mention/wiki nodes; caller-owned JSON is never mutated. */
export function migrateRichDocReferences(doc: RichDoc): RichDoc {
  const migrate = (node: RichNode): RichNode => {
    const next = referenceNode(node);
    return {
      ...next,
      ...(next.content ? { content: next.content.map(migrate) } : {}),
    };
  };
  return { type: "doc", content: doc.content.map(migrate) };
}

/** Check completed video attrs for both server validation and Markdown directives. */
export function isValidVideoAttrs(
  attrs: unknown,
): attrs is Record<string, unknown> {
  if (!object(attrs) || !isSafeMediaUrl(attrs.src) || !isSafeRichUrl(attrs.src)) return false;
  if (attrs.title != null && typeof attrs.title !== "string") return false;
  if (!validMediaDimensions(attrs)) return false;
  if (attrs.provider === "file") return true;
  const parsed = parseVideoUrl(attrs.src);
  return Boolean(
    parsed && (attrs.provider == null || attrs.provider === parsed.provider),
  );
}

function validMediaDimensions(attrs: Record<string, unknown>): boolean {
  return ["width", "height"].every(
    (key) =>
      attrs[key] == null ||
      (typeof attrs[key] === "number" &&
        Number.isFinite(attrs[key]) &&
        Number(attrs[key]) > 0),
  );
}

/** Reject malformed or unknown schema content before persisting untrusted JSON. */
export function validateRichDoc(
  doc: unknown,
): { ok: true; doc: RichDoc } | { ok: false; reason: string } {
  const seen = new WeakSet<object>();
  let count = 0;
  let links = 0;
  let legacyFound = false;
  function check(
    value: unknown,
    parent: string | null,
    depth: number,
  ): string | null {
    if (!object(value) || typeof value.type !== "string")
      return "Node requires a type";
    if (++count > 100000) return "Document has more than 100,000 nodes";
    if (depth > 100 || seen.has(value))
      return "Document is too deeply nested or cyclic";
    seen.add(value);
    const type = value.type;
    if (type === "mention" || type === "wikilink") legacyFound = true;
    if (
      !(RICH_SCHEMA.nodes as readonly string[]).includes(type) &&
      type !== "mention" &&
      type !== "wikilink"
    )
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
    if (type === "image" && (!isSafeMediaUrl(attrs.src) || !isSafeRichUrl(attrs.src)))
      return "Invalid image URL";
    if (
      type === "image" &&
      (!validMediaDimensions(attrs) ||
        ["alt", "title", "caption"].some(
          (key) => attrs[key] != null && typeof attrs[key] !== "string",
        ))
    )
      return "Invalid image metadata";
    if (type === "video" && !isValidVideoAttrs(attrs))
      return "Invalid video metadata";
    // `align` is TipTap's table-cell alignment; both are rendered into CSS, so both take only these values.
    if ((attrs.textAlign != null && !["left", "center", "right", "justify"].includes(attrs.textAlign as string)) ||
      (attrs.align != null && !["left", "center", "right", "justify"].includes(attrs.align as string)))
      return "Invalid text alignment";
    if (
      type === "reference" &&
      (typeof attrs.type !== "string" ||
        !/^[\w-]+$/.test(attrs.type) ||
        typeof attrs.id !== "string" ||
        !attrs.id ||
        typeof attrs.label !== "string" ||
        ["target", "alias"].some(
          (key) => attrs[key] != null && typeof attrs[key] !== "string",
        ))
    )
      return "Reference requires type, id and label";
    if (
      type === "mention" &&
      (typeof attrs.id !== "string" ||
        !attrs.id ||
        typeof (attrs.label ?? attrs.displayName) !== "string" ||
        typeof (attrs.kind ?? attrs.type) !== "string")
    )
      return "Mention requires id, label and kind";
    if (
      type === "wikilink" &&
      typeof attrs.target !== "string" &&
      typeof attrs.id !== "string"
    )
      return "Wikilink requires a target or id";
    if (type === "wikilink" ||
      (type === "reference" && attrs.type === "doc") ||
      (type === "mention" && (attrs.kind ?? attrs.type) === "doc")) links++;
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
        if (mark.type === "textStyle" && !isValidTextStyleAttrs(mark.attrs))
          return "Text style requires a literal color, font size or font family";
        if (markTypes.has(mark.type))
          return `Duplicate mark: ${String(mark.type)}`;
        markTypes.add(mark.type);
        if (mark.type === "link") links++;
      }
      if (parent === "codeBlock" && value.marks.length)
        return "Code blocks do not allow marks";
    }
    if (links > 200) return "Document has too many links";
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
  if (reason) return { ok: false, reason };
  // Check after walking so cyclic input never reaches JSON.stringify.
  if (new TextEncoder().encode(JSON.stringify(doc)).byteLength > 1000000)
    return { ok: false, reason: "Document exceeds the 1,000,000-byte limit" };
  const migrated = migrateRichDocReferences(doc as RichDoc);
  // Legacy data is checked again in its canonical shape before a server stores it.
  if (legacyFound) return validateRichDoc(migrated);
  return { ok: true, doc: migrated };
}

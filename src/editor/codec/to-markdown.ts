import type { ReferenceAttrs, RichDoc, RichNode } from "./schema";
/** Pure consumer-defined export rules keyed by the reference source identity. */
export interface ToMarkdownOptions {
  referenceSerializers?: Record<string, (attrs: ReferenceAttrs) => string>;
}
const escaped = (text: string) => text.replace(/([\\`*_\[\]<>~|=])/g, "\\$1");
const label = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/\]/g, "\\]");
const title = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
const attr = (node: RichNode, key: string, fallback = "") =>
  String(node.attrs?.[key] ?? fallback);
function inline(node: RichNode, options: ToMarkdownOptions): string {
  let text = "";
  if (node.type === "text") {
    const code = node.marks?.some((m) => m.type === "code");
    if (code) {
      const ticks = "`".repeat(
        Math.max(
          1,
          ...(node.text?.match(/`+/g) ?? []).map((s) => s.length + 1),
        ),
      );
      const padding =
        /^`|`$|^ .* $/.test(node.text ?? "") && !/^ +$/.test(node.text ?? "")
          ? " "
          : "";
      text = `${ticks}${padding}${node.text ?? ""}${padding}${ticks}`;
    } else text = escaped(node.text ?? "");
  } else if (node.type === "hardBreak") return "  \n";
  else if (node.type === "reference") {
    const attrs = node.attrs as ReferenceAttrs;
    const custom = options.referenceSerializers?.[attrs.type];
    if (custom) text = custom(attrs);
    else if (attrs.type === "doc") {
      const target = attrs.target ?? `id:${attrs.id}`;
      const alias = attrs.target != null ? attrs.alias : attrs.label;
      text = `[[${target}${alias ? `|${String(alias)}` : ""}]]`;
    } else text = `@[${label(attrs.label)}](${attrs.type}:${attrs.id})`;
  } else if (node.type === "mention")
    text = `@[${label(attr(node, "label"))}](${attr(
      node,
      "kind",
      "user",
    )}:${attr(node, "id")})`;
  else if (node.type === "wikilink") {
    const target = attr(
      node,
      "target",
      node.attrs?.id ? `id:${attr(node, "id")}` : attr(node, "label"),
    );
    const alias =
      node.attrs?.alias ?? (node.attrs?.target ? null : node.attrs?.label);
    text = `[[${target}${alias ? `|${String(alias)}` : ""}]]`;
  } else if (node.type === "image")
    text = `![${label(attr(node, "alt"))}](${attr(node, "src")}${
      node.attrs?.title ? ` "${title(attr(node, "title"))}"` : ""
    })`;
  for (const mark of [...(node.marks ?? [])].reverse()) {
    // Spaces at the ends stay outside the mark: Markdown does not read `** bold **`.
    const whole = text;
    if (mark.type !== "code") text = whole.trim();
    if (!text) {
      text = whole;
      continue;
    }
    const start = whole.indexOf(text);
    const end = start + text.length;
    switch (mark.type) {
      case "bold":
        text = `**${text}**`;
        break;
      case "italic":
        text = `_${text}_`;
        break;
      case "strike":
        text = `~~${text}~~`;
        break;
      case "underline":
        text = `<u>${text}</u>`;
        break;
      case "highlight":
        text = `==${text}==`;
        break;
      case "link":
        text = `[${text}](${String(mark.attrs?.href ?? "")}${
          mark.attrs?.title ? ` "${title(String(mark.attrs.title))}"` : ""
        })`;
        break;
    }
    text = `${whole.slice(0, start)}${text}${whole.slice(end)}`;
  }
  return text;
}
function inlineContent(node: RichNode, options: ToMarkdownOptions): string {
  // PM merges equal adjacent text runs; imported JSON may not yet be normalized.
  const runs: RichNode[] = [];
  for (const child of node.content ?? []) {
    const previous = runs.at(-1);
    if (
      previous?.type === "text" &&
      child.type === "text" &&
      JSON.stringify(previous.marks ?? []) === JSON.stringify(child.marks ?? [])
    )
      previous.text = (previous.text ?? "") + (child.text ?? "");
    else runs.push({ ...child });
  }
  return runs.map((run) => inline(run, options)).join("");
}
function block(node: RichNode, options: ToMarkdownOptions): string {
  switch (node.type) {
    case "paragraph":
      return inlineContent(node, options)
        .replace(/^([ \t]*)(#{1,6}|[-+])(?=\s)/gm, "$1\\$2")
        .replace(/^([ \t]*\d+)([.)])(?=\s)/gm, "$1\\$2");
    case "heading":
      return `${"#".repeat(Number(node.attrs?.level ?? 1))} ${inlineContent(
        node,
        options,
      )}`;
    case "blockquote":
      return (node.content ?? [])
        .map((child) => block(child, options))
        .join("\n\n")
        .split("\n")
        .map((line) => `>${line ? ` ${line}` : ""}`)
        .join("\n");
    case "codeBlock": {
      const text = (node.content ?? []).map((c) => c.text ?? "").join("");
      const fence = "`".repeat(
        Math.max(3, ...(text.match(/`+/g) ?? []).map((s) => s.length + 1)),
      );
      return `${fence}${attr(node, "language")}\n${text}\n${fence}`;
    }
    case "horizontalRule":
      return "---";
    case "video": {
      // §3.6: JSON is canonical. A fenced directive preserves explicit embed intent,
      // unlike an ordinary video link, and keeps URL/title/provider readable to agents.
      const attrs = node.attrs ?? {};
      const portable = Object.fromEntries(
        ["src", "title", "provider", "width", "height"]
          .filter((key) => attrs[key] !== undefined)
          .map((key) => [key, attrs[key]]),
      );
      return `\`\`\`video\n${JSON.stringify(portable)}\n\`\`\``;
    }
    case "bulletList":
    case "orderedList":
    case "taskList":
      return (node.content ?? [])
        .map((item, i) => {
          const prefix =
            node.type === "taskList"
              ? `- [${item.attrs?.checked ? "x" : " "}] `
              : node.type === "orderedList"
                ? `${Number(node.attrs?.start ?? 1) + i}. `
                : "- ";
          const parts = item.content ?? [];
          const first = parts[0] ? block(parts[0], options) : "";
          const indent = " ".repeat(
            node.type === "orderedList" ? prefix.length : 2,
          );
          return `${prefix}${first.replace(/\n/g, `\n${indent}`)}${parts
            .slice(1)
            .map(
              (child) =>
                `${child.type.endsWith("List") ? "\n" : "\n\n"}${block(
                  child,
                  options,
                )
                  .split("\n")
                  .map((line) => (line ? indent + line : ""))
                  .join("\n")}`,
            )
            .join("")}`;
        })
        .join(
          (node.content ?? []).some((item) =>
            item.content
              ?.slice(1)
              .some((child) => !child.type.endsWith("List")),
          )
            ? "\n\n"
            : "\n",
        );
    case "table": {
      const rows = node.content ?? [];
      if (!rows.length) return "";
      const row = (r: RichNode) =>
        `| ${(r.content ?? [])
          .map((c) =>
            (c.content ?? [])
              .map((child) => block(child, options))
              .join(" ")
              .replace(/\n/g, " ")
              .replace(/(?<!\\)\|/g, "\\|"),
          )
          .join(" | ")} |`;
      const separator = `| ${(rows[0]!.content ?? [])
        .map(
          (c) =>
            (
              ({ left: ":---", center: ":---:", right: "---:" }) as Record<
                string,
                string
              >
            )[attr(c, "textAlign")] ?? "---",
        )
        .join(" | ")} |`;
      return [row(rows[0]!), separator, ...rows.slice(1).map(row)].join("\n");
    }
    case "image":
      // The existing image dialect has no size/caption attrs; lossless JSON keeps them.
      return inline(node, options);
    case "imageUpload":
    case "videoUpload":
      return "";
    default:
      return inlineContent(node, options);
  }
}
/** Derive portable Markdown from canonical JSON; no browser globals are used. */
export function toMarkdown(
  doc: RichDoc,
  options: ToMarkdownOptions = {},
): string {
  return doc.content
    .map((node) => block(node, options))
    .join("\n\n")
    .trim();
}

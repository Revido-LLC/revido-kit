import { applyEditorProfile } from "../profiles";
import type { RichDoc, RichMark, RichNode } from "./schema";

const escape = (text: string) => text.replace(/([\\*_~`])/g, "\\$1");
const unescape = (text: string) => text.replace(/\\([\\*_~`>\-.])/g, "$1");
const delimiters: Record<string, string> = { bold: "*", italic: "_", strike: "~", code: "`" };
/** WhatsApp transport markup with explicit escaping for literal delimiters and block prefixes. Unsupported content becomes plain text. */
export function toWhatsAppMarkup(doc: RichDoc): string {
  const inline = (node: RichNode): string => {
    if (node.type === "hardBreak") return "\n";
    if (node.type === "text" && node.text?.includes("\n")) return node.text.split("\n").map((text) => text ? inline({ ...node, text }) : "").join("\n");
    let text = node.type === "text" ? (node.marks?.some((mark) => mark.type === "code") ? (node.text ?? "").replace(/([\\`])/g, "\\$1") : escape(node.text ?? "")) : (node.content ?? []).map(inline).join("");
    const marks = [...(node.marks ?? [])].sort((a, b) => ["bold", "italic", "strike", "code"].indexOf(a.type) - ["bold", "italic", "strike", "code"].indexOf(b.type));
    for (const mark of marks.reverse()) if (delimiters[mark.type]) text = `${delimiters[mark.type]}${text}${delimiters[mark.type]}`;
    return text;
  };
  const block = (node: RichNode): string => {
    if (node.type === "codeBlock") return `\`\`\`\n${(node.content ?? []).map((child) => child.text ?? "").join("").replace(/^\\*```$/gm, (line) => "\\" + line)}\n\`\`\``;
    if (node.type === "blockquote") return (node.content ?? []).map(block).join("\n\n").split("\n").map((line) => `> ${line}`).join("\n");
    if (["bulletList", "orderedList"].includes(node.type)) return (node.content ?? []).map((item, index) => {
      const prefix = node.type === "bulletList" ? "- " : `${Number(node.attrs?.start ?? 1) + index}. `;
      const content = (item.content ?? []).map(block).join("\n\n").split("\n");
      return prefix + content.map((line, i) => i ? " ".repeat(prefix.length) + line : line).join("\n");
    }).join("\n");
    return inline(node).replace(/^( *)([->])(?=\s)|^( *\d+)(\.)(?=\s)/gm, (_raw, indent, char, digits, dot) => digits !== undefined ? `${digits}\\${dot}` : `${indent}\\${char}`);
  };
  return applyEditorProfile(doc, "whatsapp").content.map(block).join("\n\n");
}

function parseInline(text: string, marks: RichMark[] = []): RichNode[] {
  const out: RichNode[] = [];
  const push = (value: string) => {
    if (!value) return;
    const previous = out.at(-1);
    if (previous?.type === "text" && JSON.stringify(previous.marks ?? []) === JSON.stringify(marks)) previous.text += value;
    else out.push({ type: "text", text: value, ...(marks.length ? { marks } : {}) });
  };
  for (let i = 0; i < text.length;) {
    if (text[i] === "\\" && /[\\*_~`>\-.]/.test(text[i + 1] ?? "")) { push(text[i + 1]!); i += 2; continue; }
    if (text[i] === "\n") { out.push({ type: "hardBreak" }); i++; continue; }
    const fence = text.startsWith("```", i) ? "```" : text[i]!;
    const type = ({ "*": "bold", _: "italic", "~": "strike", "`": "code", "```": "code" } as Record<string, string>)[fence];
    if (type && !marks.some((mark) => mark.type === type)) {
      let end = i + fence.length;
      for (; end < text.length; end++) {
        if (text[end] === "\\") { end++; continue; }
        // Emphasized code is valid canonical JSON. Delimiters inside its raw
        // code span must never close an outer bold/italic/strike mark.
        if (type !== "code" && text[end] === "`") {
          const codeFence = text.startsWith("```", end) ? "```" : "`";
          let codeEnd = end + codeFence.length;
          for (; codeEnd < text.length; codeEnd++) {
            if (text[codeEnd] === "\\") { codeEnd++; continue; }
            if (text.startsWith(codeFence, codeEnd)) break;
          }
          if (codeEnd < text.length) { end = codeEnd + codeFence.length - 1; continue; }
        }
        if (text.startsWith(fence, end)) break;
      }
      if (end < text.length && end > i + fence.length) {
        const inner = text.slice(i + fence.length, end);
        out.push(...(type === "code" ? [{ type: "text", text: unescape(inner), marks: [...marks, { type }] }] : parseInline(inner, [...marks, { type }])));
        i = end + fence.length;
        continue;
      }
    }
    push(text[i]!); i++;
  }
  return out;
}
/** Read WhatsApp's single-delimiter marks, monospace fences, lists and quotes. Backslash escapes retain literal markup. */
export function fromWhatsAppMarkup(text: string): RichDoc {
  if (text.length > 1_000_000) throw new RangeError("Markup exceeds the 1,000,000-character limit");
  const parse = (lines: string[], depth = 0): RichNode[] => {
    if (depth > 100) throw new RangeError("Markup is too deeply nested");
    const out: RichNode[] = [];
    for (let i = 0; i < lines.length;) {
      const line = lines[i]!;
      if (!line) {
        const start = i;
        while (i < lines.length && !lines[i]) i++;
        const count = Math.floor((i - start) / 2) + (start === 0 && i === lines.length ? 1 : 0);
        for (let empty = 0; empty < count; empty++) out.push({ type: "paragraph" });
        continue;
      }
      if (line === "```") {
        const end = lines.indexOf("```", i + 1);
        if (end >= 0) { const code = lines.slice(i + 1, end).join("\n").replace(/^\\+```$/gm, (line) => line.slice(1)); out.push({ type: "codeBlock", ...(code ? { content: [{ type: "text", text: code }] } : {}) }); i = end + 1; continue; }
      }
      if (/^>(?: |$)/.test(line)) {
        const quoted: string[] = [];
        while (i < lines.length && /^>(?: |$)/.test(lines[i]!)) quoted.push(lines[i++]!.replace(/^> ?/, ""));
        out.push({ type: "blockquote", content: parse(quoted, depth + 1) }); continue;
      }
      const list = /^(- |(\d+)\. )(.*)$/.exec(line);
      if (list) {
        const ordered = list[2] !== undefined;
        const items: RichNode[] = [];
        while (i < lines.length) {
          const item = /^(- |(\d+)\. )(.*)$/.exec(lines[i]!);
          if (!item || (item[2] !== undefined) !== ordered) break;
          const indent = item[1]!.length;
          const body = [item[3]!]; i++;
          while (i < lines.length && (lines[i]!.startsWith(" ".repeat(indent)) || (!lines[i] && lines[i + 1]?.startsWith(" ".repeat(indent))))) body.push(lines[i++]!.slice(indent));
          const content = parse(body, depth + 1);
          items.push({ type: "listItem", content: content[0]?.type === "paragraph" ? content : [{ type: "paragraph" }, ...content] });
        }
        out.push({ type: ordered ? "orderedList" : "bulletList", ...(ordered ? { attrs: { start: Number(list[2]) } } : {}), content: items }); continue;
      }
      const paragraph = [line]; i++;
      while (i < lines.length && lines[i] && !/^(?:>(?: |$)|- |\d+\. |```$)/.test(lines[i]!)) paragraph.push(lines[i++]!);
      out.push({ type: "paragraph", content: parseInline(paragraph.join("\n")) });
    }
    return out.length ? out : [{ type: "paragraph" }];
  };
  return { type: "doc", content: parse(text.replace(/\r\n?/g, "\n").split("\n")) };
}

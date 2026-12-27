import { Lexer, Marked, type Token, type TokenizerExtension } from "marked";
import { isSafeMediaUrl, parseVideoUrl } from "../media-url";
import {
  isSafeRichUrl,
  isValidVideoAttrs,
  migrateRichDocReferences,
  type RichDoc,
  type RichMark,
  type RichNode,
} from "./schema";

interface MdToken {
  type: string;
  raw: string;
  text?: string;
  tokens?: MdToken[];
  attrs?: Record<string, unknown>;
  depth?: number;
  lang?: string;
  href?: string;
  title?: string | null;
  items?: (MdToken & { task?: boolean; checked?: boolean })[];
  ordered?: boolean;
  start?: number;
  header?: { tokens: MdToken[] }[];
  rows?: { tokens: MdToken[] }[][];
  align?: (string | null)[];
}
// Each character fits only one of the choices: a text full of brackets would otherwise take for ever to refuse.
const mention =
  /^@\[((?:\\.|[^[\]\\\n]|\[[^\]\\\n]*(?:\]|(?=\\|\]\()))*)\]\(([\w-]+):([^)\s]+)\)/;
const wiki = /^\[\[([^\]|]+?)(?:\|([^\]]+?))?\]\]/;
/** Longer than any name and address of a mention or a wiki link, so one that never ends is given up soon. */
const LINK_LIMIT = 2048;
/** Where the last search for a marker ended, as the length of the text that was left, and whether the marker is there. */
interface Search { left: number; found: boolean }
/**
 * `marked` reads one text in pieces and asks each time where a marker comes next. Every piece is the end of that same
 * text, so an answer holds until the text has been read up to it. A text inside another one, such as a link's, has its own.
 */
class InlineLexer extends Lexer {
  searches = new Map<string, Search>();
  override inlineTokens(src: string, tokens?: Token[]): Token[] {
    const around = this.searches;
    this.searches = new Map();
    try {
      return super.inlineTokens(src, tokens);
    } finally {
      this.searches = around;
    }
  }
}
/**
 * Where a marker comes next, looking only as far as `marked` reads plain text: it stops by itself at these characters.
 * Looking through the whole text again for each piece would take minutes in a long one. Markers that start with such a
 * character need no search at all.
 */
const nextMarker = (marker: string) => {
  const stop = "\\\\<!\\[`*~_\\n";
  const near = new RegExp(`^[\`~]*[^${stop}]*?(${marker}|(?=[${stop}]|$))`);
  return function (this: { lexer: Lexer }, src: string) {
    const { searches } = this.lexer as InlineLexer;
    let last = searches.get(marker);
    if (!last || src.length < last.left || (src.length === last.left && !last.found)) {
      const [read, found] = near.exec(src)!;
      last = { left: src.length - read.length + found!.length, found: found !== "" };
      searches.set(marker, last);
    }
    return last.found ? src.length - last.left : undefined;
  };
};
const extensions: TokenizerExtension[] = [
  {
    name: "mention",
    level: "inline",
    start: nextMarker("@\\["),
    tokenizer(src) {
      const m = mention.exec(src.slice(0, LINK_LIMIT));
      if (m)
        return {
          type: "mention",
          raw: m[0],
          attrs: {
            label: m[1]!.replace(/\\([\s\S])/g, "$1"),
            kind: m[2],
            id: m[3],
          },
        };
    },
  },
  {
    name: "wikilink",
    level: "inline",
    tokenizer(src) {
      const m = wiki.exec(src.slice(0, LINK_LIMIT));
      if (m)
        return {
          type: "wikilink",
          raw: m[0],
          attrs: {
            target: m[1],
            id: m[1]!.startsWith("id:") ? m[1]!.slice(3) : null,
            label: m[2] ?? m[1],
            alias: m[2] ?? null,
          },
        };
    },
  },
  ...["highlight", "underline"].map(
    (name): TokenizerExtension => ({
      name,
      level: "inline",
      start: name === "highlight" ? nextMarker("==") : undefined,
      tokenizer(src) {
        const m = (
          name === "highlight" ? /^==(.+?)==/ : /^<u>([\s\S]+?)<\/u>/
        ).exec(src);
        if (m)
          return {
            type: name,
            raw: m[0],
            tokens: this.lexer.inlineTokens(m[1]!),
          };
      },
    }),
  ),
];
// An isolated lexer keeps our GFM and break settings out of other consumers.
const { defaults } = new Marked({ gfm: true, breaks: true, extensions });
const lex = (md: string) => new InlineLexer(defaults).lex(md) as unknown as MdToken[];
const decode = (text: string) =>
  text.replace(
    /&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,
    (raw, entity: string) => {
      if (entity[0] === "#") {
        const code =
          entity[1]?.toLowerCase() === "x"
            ? parseInt(entity.slice(2), 16)
            : Number(entity.slice(1));
        return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : raw;
      }
      return (
        (
          {
            amp: "&",
            lt: "<",
            gt: ">",
            quot: '"',
            apos: "'",
            nbsp: " ",
          } as Record<string, string>
        )[entity.toLowerCase()] ?? raw
      );
    },
  );
function inlineNodes(tokens: MdToken[], marks: RichMark[] = []): RichNode[] {
  return tokens.flatMap((t): RichNode[] => {
    if (["strong", "em", "del", "highlight", "underline"].includes(t.type)) {
      const type =
        (
          { strong: "bold", em: "italic", del: "strike" } as Record<
            string,
            string
          >
        )[t.type] ?? t.type;
      return inlineNodes(t.tokens ?? [], [...marks, { type }]);
    }
    if (t.type === "link")
      return inlineNodes(
        t.tokens ?? [],
        isSafeRichUrl(t.href)
          ? [
              ...marks,
              { type: "link", attrs: { href: t.href, title: t.title ?? null } },
            ]
          : marks,
      );
    if (t.type === "mention" || t.type === "wikilink")
      return [
        { type: t.type, attrs: t.attrs, ...(marks.length ? { marks } : {}) },
      ];
    if (t.type === "image" && isSafeMediaUrl(t.href))
      return [
        {
          type: "image",
          attrs: { src: t.href, alt: t.text ?? "", title: t.title ?? null },
        },
      ];
    if (t.type === "br") return [{ type: "hardBreak" }];
    if (t.tokens) return inlineNodes(t.tokens, marks);
    const text =
      t.type === "codespan" ? (t.text ?? "") : decode(t.text ?? t.raw);
    return text
      ? [
          {
            type: "text",
            text,
            ...(t.type === "codespan"
              ? { marks: [...marks, { type: "code" }] }
              : marks.length
                ? { marks }
                : {}),
          },
        ]
      : [];
  });
}
const paragraph = (content: RichNode[]): RichNode => ({
  type: "paragraph",
  content,
});
// The previous ERP editor stored a video as this HTML block inside Markdown.
const LEGACY_VIDEO_EMBED =
  /^<div\b[^>]*\bdata-video-embed=(["'])true\1[^>]*>\s*<iframe\b[^>]*?\bsrc=(["'])([^"'<>]*)\2[^>]*>\s*<\/iframe>\s*<\/div>/i;
/**
 * A legacy video embed becomes a validated video node when its source is an
 * allowlisted provider, and a plain link when it is not. No HTML is kept, and
 * an unsafe source leaves the block literal text, as any other HTML is.
 */
function legacyVideoEmbed(html: string): RichNode[] | null {
  const raw = html.trim();
  const match = LEGACY_VIDEO_EMBED.exec(raw);
  if (!match) return null;
  const src = decode(match[3]!);
  const provider = parseVideoUrl(src)?.provider;
  const attrs = { src, provider };
  let node: RichNode;
  if (provider && isValidVideoAttrs(attrs)) node = { type: "video", attrs };
  else if (isSafeRichUrl(src))
    node = paragraph([
      { type: "text", text: src, marks: [{ type: "link", attrs: { href: src, title: null } }] },
    ]);
  else return null;
  // An HTML block runs to the next blank line, so Markdown can follow the embed.
  const rest = raw.slice(match[0].length).trim();
  return [node, ...(rest ? blocks(lex(rest)) : [])];
}
function blocks(tokens: MdToken[]): RichNode[] {
  return tokens.flatMap((t): RichNode[] => {
    switch (t.type) {
      case "space":
      case "checkbox":
        return [];
      case "heading":
        return [
          {
            type: "heading",
            attrs: { level: t.depth ?? 1 },
            content: inlineNodes(t.tokens ?? []),
          },
        ];
      case "paragraph":
      case "text":
        return [
          paragraph(inlineNodes(t.tokens ?? [{ ...t, tokens: undefined }])),
        ];
      case "blockquote":
        return [{ type: "blockquote", content: blocks(t.tokens ?? []) }];
      case "code": {
        if (t.lang === "video") {
          try {
            const attrs: unknown = JSON.parse(t.text ?? "");
            if (isValidVideoAttrs(attrs)) return [{ type: "video", attrs }];
          } catch {
            // Invalid directives stay literal code instead of becoming executable embeds.
          }
        }
        return [
          {
            type: "codeBlock",
            attrs: { language: t.lang ?? null },
            content: t.text ? [{ type: "text", text: t.text }] : [],
          },
        ];
      }
      case "hr":
        return [{ type: "horizontalRule" }];
      case "html":
        return (
          legacyVideoEmbed(t.raw) ?? [paragraph([{ type: "text", text: t.raw }])]
        );
      case "list": {
        // Mixed checkbox/bullet runs must retain both item kinds in valid PM lists.
        const lists: RichNode[] = [];
        for (const item of t.items ?? []) {
          const type = item.task
            ? "taskList"
            : t.ordered
              ? "orderedList"
              : "bulletList";
          let list = lists.at(-1);
          if (list?.type !== type) {
            list = {
              type,
              ...(t.ordered
                ? {
                    attrs: {
                      start:
                        (t.start ?? 1) +
                        lists.reduce((n, l) => n + (l.content?.length ?? 0), 0),
                    },
                  }
                : {}),
              content: [],
            };
            lists.push(list);
          }
          const content = blocks(item.tokens ?? []);
          list!.content!.push({
            type: item.task ? "taskItem" : "listItem",
            ...(item.task ? { attrs: { checked: item.checked ?? false } } : {}),
            content:
              content[0]?.type === "paragraph"
                ? content
                : [paragraph([]), ...content],
          });
        }
        return lists;
      }
      case "table":
        return [
          {
            type: "table",
            content: [
              {
                type: "tableRow",
                content: (t.header ?? []).map((c, i) => ({
                  type: "tableHeader",
                  attrs: { textAlign: t.align?.[i] ?? null },
                  content: [paragraph(inlineNodes(c.tokens))],
                })),
              },
              ...(t.rows ?? []).map((row) => ({
                type: "tableRow",
                content: row.map((c, i) => ({
                  type: "tableCell",
                  attrs: { textAlign: t.align?.[i] ?? null },
                  content: [paragraph(inlineNodes(c.tokens))],
                })),
              })),
            ],
          },
        ];
      default:
        return [paragraph([{ type: "text", text: t.raw }])];
    }
  });
}
/** Port of the legacy missing-separator table rule; fences remain literal. */
function normalizeTables(md: string): string {
  const lines = md.split("\n");
  const out: string[] = [];
  let fence: string | null = null;
  const row = (s: string | undefined) => !!s && /^\s*\|.*\|\s*$/.test(s);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) {
      if (!fence) fence = marker[0]!;
      else if (marker[0] === fence) fence = null;
      out.push(line);
      continue;
    }
    out.push(line);
    if (
      !fence &&
      row(line) &&
      row(lines[i + 1]) &&
      !/^\s*\|[\s\-:|]+\|\s*$/.test(lines[i + 1]!)
    ) {
      out.push(
        `|${" --- |".repeat(
          line
            .trim()
            .slice(1, -1)
            .split(/(?<!\\)\|/).length,
        )}`,
      );
      while (row(lines[i + 1])) out.push(lines[++i]!);
    } else if (
      !fence &&
      row(line) &&
      /^\s*\|[\s\-:|]+\|\s*$/.test(lines[i + 1] ?? "")
    ) {
      out.push(lines[++i]!);
      while (row(lines[i + 1])) out.push(lines[++i]!);
    }
  }
  return out.join("\n");
}
/** Parse legacy Markdown directly into canonical JSON without HTML or a DOM. */
export function fromMarkdown(md: string): RichDoc {
  const content = blocks(lex(normalizeTables(md.replace(/\r\n/g, "\n"))));
  return migrateRichDocReferences({
    type: "doc",
    content: content.length ? content : [paragraph([])],
  });
}

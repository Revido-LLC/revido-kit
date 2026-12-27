// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { fromMarkdown } from "./from-markdown";
import { toMarkdown } from "./to-markdown";
import { isSafeRichUrl, migrateRichDocReferences, validateRichDoc } from "./schema";
import { isSafeMediaUrl, parseVideoUrl } from "../media-url";

const fixtures = new URL("./fixtures/", import.meta.url);
const fixtureNames = readdirSync(fixtures).filter((name) =>
  name.endsWith(".md"),
);
const normalize = (md: string) => md.replace(/\r\n/g, "\n").trim();

describe("JSON Markdown codec", () => {
  it("round-trips durable relative image and video paths without storage credentials", () => {
    const doc = fromMarkdown("![Private](attachments/org/asset/shot.png)");
    doc.content.push({ type: "video", attrs: { src: "attachments/org/asset/clip.mp4", provider: "file" } });
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(fromMarkdown(toMarkdown(doc))).toEqual(doc);
    expect(toMarkdown(doc)).toContain("![Private](attachments/org/asset/shot.png)");
    expect(toMarkdown(doc)).not.toContain("token=");
  });
  it.each(fixtureNames)(
    "round-trips %s markdown → json → markdown unchanged",
    (name) => {
      const md = readFileSync(fileURLToPath(new URL(name, fixtures)), "utf8");
      expect(toMarkdown(fromMarkdown(md))).toBe(normalize(md));
      expect(validateRichDoc(fromMarkdown(md)).ok).toBe(true);
    },
  );
  it("keeps mention metadata in JSON and a stable token in Markdown", () => {
    const doc = fromMarkdown("Ping @[Ana](user:u1) about [[id:doc-7|Spec]]");
    expect(JSON.stringify(doc)).toContain('"id":"u1"');
    expect(toMarkdown(doc)).toBe(
      "Ping @[Ana](user:u1) about [[id:doc-7|Spec]]",
    );
    expect(
      doc.content[0]?.content?.filter((n) => n.type === "reference"),
    ).toEqual([
      { type: "reference", attrs: { type: "user", id: "u1", label: "Ana" } },
      { type: "reference", attrs: { type: "doc", id: "doc-7", label: "Spec" } },
    ]);
  });
  it("round-trips every configured reference type without needing a provider", () => {
    const md =
      "@[REG-12](issue:i12) and @[Portal](project:p2) and @[API](service:s1)";
    const doc = fromMarkdown(md);
    expect(
      doc.content[0]?.content
        ?.filter((n) => n.type === "reference")
        .map((n) => n.attrs?.type),
    ).toEqual(["issue", "project", "service"]);
    expect(toMarkdown(doc)).toBe(md);
    expect(validateRichDoc(doc).ok).toBe(true);
  });
  it("lets consumers derive custom reference Markdown without changing canonical JSON", () => {
    const doc = fromMarkdown("@[REG-12](issue:i12)");
    expect(
      toMarkdown(doc, {
        referenceSerializers: { issue: (attrs) => `#${attrs.label}` },
      }),
    ).toBe("#REG-12");
    expect(doc.content[0]?.content?.[0]?.attrs).toEqual({
      type: "issue",
      id: "i12",
      label: "REG-12",
    });
  });
  it("derives portable image Markdown while retaining dimensions and captions in JSON", () => {
    const doc = {
      type: "doc" as const,
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "image",
              attrs: {
                src: "/uploads/plan.png",
                alt: "Plan",
                width: 640,
                height: 480,
                caption: "Approved plan",
              },
            },
          ],
        },
      ],
    };
    expect(validateRichDoc(doc)).toEqual({ ok: true, doc });
    expect(toMarkdown(doc)).toBe("![Plan](/uploads/plan.png)");
    expect(doc.content[0]?.content?.[0]?.attrs.caption).toBe("Approved plan");
  });
  it("round-trips video embeds and uploaded videos with their explicit intent and metadata", () => {
    for (const attrs of [
      {
        src: "https://youtu.be/dQw4w9WgXcQ",
        title: "Walkthrough",
        provider: "youtube",
      },
      {
        src: "https://www.loom.com/share/0123456789abcdef0123456789abcdef",
        title: 'Review "one"',
        provider: "loom",
      },
      {
        src: "/uploads/review.mp4",
        title: "Team review",
        provider: "file",
        width: 1280,
        height: 720,
      },
    ]) {
      const doc = { type: "doc" as const, content: [{ type: "video", attrs }] };
      const md = toMarkdown(doc);
      expect(md.startsWith("```video\n")).toBe(true);
      expect(fromMarkdown(md)).toEqual(doc);
      expect(validateRichDoc(doc).ok).toBe(true);
    }
  });
  it("treats malformed or unsafe video directives as literal fenced code", () => {
    for (const body of [
      "not JSON",
      '{"src":"javascript:alert(1)","provider":"file"}',
      '{"src":"https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ","provider":"youtube"}',
    ]) {
      const md = `\`\`\`video\n${body}\n\`\`\``;
      expect(fromMarkdown(md).content[0]?.type).toBe("codeBlock");
      expect(toMarkdown(fromMarkdown(md))).toBe(md);
    }
  });
  it("excludes transient upload previews from derived Markdown", () => {
    const doc = {
      type: "doc" as const,
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Before " },
            {
              type: "imageUpload",
              attrs: { src: "blob:local-image", progress: 30 },
            },
            {
              type: "videoUpload",
              attrs: { src: "blob:local-video", progress: 70 },
            },
            { type: "text", text: "after" },
          ],
        },
      ],
    };
    expect(toMarkdown(doc)).toBe("Before after");
  });
  it("accepts legacy nested labels and escapes them on save", () => {
    expect(toMarkdown(fromMarkdown("@[[FE] Login](task:t1)"))).toBe(
      "@[[FE\\] Login](task:t1)",
    );
  });
  it("preserves unresolvable wikilink identities instead of discarding their targets", () => {
    for (const md of ["[[Title]]", "[[slug:spec|Design]]", "[[id:d7]]"])
      expect(toMarkdown(fromMarkdown(md))).toBe(md);
  });
  it("does not parse mention, wikilink or highlight syntax inside code", () => {
    const md = "`@[Ana](user:u1) [[Title]] ==literal==`";
    expect(toMarkdown(fromMarkdown(md))).toBe(md);
    expect(JSON.stringify(fromMarkdown(md))).not.toContain('"type":"mention"');
  });
  it("normalizes legacy tables missing their separator without touching fenced code", () => {
    expect(toMarkdown(fromMarkdown("| Name | State |\n| Ana | Ready |"))).toBe(
      "| Name | State |\n| --- | --- |\n| Ana | Ready |",
    );
  });
  it("preserves GFM cell alignment and escaped pipes", () => {
    const md = "| Name | State |\n| :--- | ---: |\n| A\\|B | Ready |";
    expect(toMarkdown(fromMarkdown(md))).toBe(md);
  });
  it("runs without a DOM (server-safe)", () => {
    expect(typeof document).toBe("undefined");
    expect(fromMarkdown("# Title").content[0]?.type).toBe("heading");
  });
  it("returns an editable empty paragraph for empty markdown", () => {
    expect(toMarkdown(fromMarkdown(""))).toBe("");
    expect(fromMarkdown("").content[0]?.type).toBe("paragraph");
  });
  it("preserves literal Markdown punctuation, entities in code, and legacy heading levels", () => {
    for (const md of [
      "\\# literal heading",
      "\\- literal bullet",
      "1\\. literal number",
      "\\=\\=literal\\=\\=",
      "`&amp;`",
      "#### Existing subsection",
    ]) {
      expect(toMarkdown(fromMarkdown(md))).toBe(md);
    }
  });
  it("preserves formatted spaces and adjacent text with the same mark", () => {
    const doc = {
      type: "doc" as const,
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "one", marks: [{ type: "bold" }] },
            { type: "text", text: " two ", marks: [{ type: "bold" }] },
            { type: "text", text: "three" },
          ],
        },
      ],
    };
    expect(toMarkdown(doc)).toBe("**one two** three");
    expect(
      fromMarkdown(toMarkdown(doc)).content[0]?.content?.[0]?.marks,
    ).toEqual([{ type: "bold" }]);
  });
  it("keeps legacy HTTP references and escapes quoted link titles", () => {
    for (const md of [
      "[site](http://example.com)",
      "![photo](http://example.com/a.png)",
      '[site](https://example.com "A \\"quote\\"")',
    ]) {
      expect(toMarkdown(fromMarkdown(md))).toBe(md);
    }
  });
  it("preserves relative paths while refusing executable or protocol-relative destinations", () => {
    for (const md of [
      "[Spec](guides/spec.md)",
      "![Diagram](uploads/diagram.png)",
    ])
      expect(toMarkdown(fromMarkdown(md))).toBe(md);
    for (const href of ["javascript:alert(1)", "//example.com/spec"])
      expect(toMarkdown(fromMarkdown(`[Spec](${href})`))).not.toContain(href);
  });
  it("preserves emphasis around inline code from existing Markdown", () => {
    const md = "**`code`**";
    const doc = fromMarkdown(md);
    expect(validateRichDoc(doc).ok).toBe(true);
    expect(toMarkdown(doc)).toBe(md);
  });
  it("preserves wikilinks and code pipes inside table cells", () => {
    for (const cell of ["[[id:doc-7\\|Spec]]", "`a\\|b`", "A\\|B"]) {
      const md = `| Links |\n| --- |\n| ${cell} |`;
      const output = toMarkdown(fromMarkdown(md));
      expect(output).toBe(md);
      expect(fromMarkdown(output)).toEqual(fromMarkdown(md));
    }
  });
  it("retains multiple paragraphs in loose list items", () => {
    const md = "- First paragraph\n\n  Second paragraph\n\n- Next item";
    expect(toMarkdown(fromMarkdown(md))).toBe(md);
    expect(fromMarkdown(md).content[0]?.content?.[0]?.content).toHaveLength(2);
  });
});

describe("legacy video embeds", () => {
  // The previous ERP editor stored a video as this HTML block in Markdown.
  const embed = (src: string) =>
    `<div data-video-embed="true" class="video-embed"><iframe src="${src}" frameborder="0" allowfullscreen style="width:100%;aspect-ratio:16/9;border-radius:8px;"></iframe></div>`;

  it.each([
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "youtube"],
    ["https://player.vimeo.com/video/76979871", "vimeo"],
    ["https://www.loom.com/embed/0123456789abcdef0123456789abcdef", "loom"],
  ])("reads %s back as a %s video", (src, provider) => {
    const doc = fromMarkdown(`Intro\n\n${embed(src)}\n\nAfter`);
    expect(doc.content).toEqual([
      { type: "paragraph", content: [{ type: "text", text: "Intro" }] },
      { type: "video", attrs: { src, provider } },
      { type: "paragraph", content: [{ type: "text", text: "After" }] },
    ]);
    expect(validateRichDoc(doc).ok).toBe(true);
    // A save writes the portable directive, never the iframe again.
    expect(toMarkdown(doc)).not.toContain("<iframe");
  });

  it("keeps an embed from another host as a link, not markup", () => {
    const src = "https://cap.so/embed/abc123";
    expect(fromMarkdown(embed(src)).content).toEqual([
      {
        type: "paragraph",
        content: [
          { type: "text", text: src, marks: [{ type: "link", attrs: { href: src, title: null } }] },
        ],
      },
    ]);
  });

  it("leaves an embed with an unsafe source as literal text", () => {
    const md = embed("javascript:alert(1)");
    expect(fromMarkdown(md).content).toEqual([
      { type: "paragraph", content: [{ type: "text", text: md }] },
    ]);
  });

  it("reads Markdown that follows the embed without a blank line", () => {
    const src = "https://www.youtube.com/embed/dQw4w9WgXcQ";
    const doc = fromMarkdown(`${embed(src)}\n**Next** step`);
    expect(doc.content[0]).toEqual({ type: "video", attrs: { src, provider: "youtube" } });
    expect(doc.content[1]).toMatchObject({ type: "paragraph" });
    expect(doc.content).toHaveLength(2);
  });

  it("still keeps any other HTML as literal text", () => {
    const md = '<div class="note">Hi</div>';
    expect(fromMarkdown(md).content).toEqual([
      { type: "paragraph", content: [{ type: "text", text: md }] },
    ]);
  });
});

describe("validateRichDoc", () => {
  it("migrates stored mention and wikilink nodes without mutating the caller", () => {
    const legacy = {
      type: "doc" as const,
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "mention",
              attrs: { kind: "user", id: "u1", label: "Ana" },
            },
            {
              type: "wikilink",
              attrs: {
                target: "id:doc-7",
                id: "doc-7",
                label: "Spec",
                alias: "Spec",
              },
            },
            {
              type: "wikilink",
              attrs: {
                target: "Legacy title",
                id: null,
                label: "Legacy title",
                alias: null,
              },
            },
          ],
        },
      ],
    };
    const snapshot = JSON.stringify(legacy);
    const result = validateRichDoc(legacy);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.doc.content[0]?.content).toEqual([
      { type: "reference", attrs: { type: "user", id: "u1", label: "Ana" } },
      { type: "reference", attrs: { type: "doc", id: "doc-7", label: "Spec" } },
      {
        type: "reference",
        attrs: {
          type: "doc",
          id: "Legacy title",
          label: "Legacy title",
          target: "Legacy title",
          alias: null,
        },
      },
    ]);
    expect(toMarkdown(result.doc)).toBe(
      "@[Ana](user:u1)[[id:doc-7|Spec]][[Legacy title]]",
    );
    expect(JSON.stringify(legacy)).toBe(snapshot);
    expect(migrateRichDocReferences(result.doc)).toEqual(result.doc);
  });
  it.each([
    "data:image/png;base64,AAAA",
    "blob:local",
    "mailto:user@example.com",
  ])("rejects ephemeral or non-media image sources: %s", (src) => {
    const doc = {
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "image", attrs: { src } }] },
      ],
    };
    expect(validateRichDoc(doc).ok).toBe(false);
  });
  it.each(["imageUpload", "videoUpload"])(
    "never persists transient %s nodes",
    (type) => {
      expect(
        validateRichDoc({
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [{ type, attrs: { src: "blob:preview" } }],
            },
          ],
        }).ok,
      ).toBe(false);
    },
  );
  it.each([
    { type: "reference", attrs: { type: "user", id: "", label: "Ana" } },
    { type: "reference", attrs: { type: "issue", id: "i1" } },
    {
      type: "reference",
      attrs: { type: "bad:type", id: "i1", label: "Issue" },
    },
    { type: "image", attrs: { src: "/valid.png", width: -1 } },
    { type: "image", attrs: { src: "/valid.png", height: Infinity } },
    { type: "image", attrs: { src: "/valid.png", caption: 42 } },
  ])("rejects invalid reference and image metadata %j", (node) => {
    expect(
      validateRichDoc({
        type: "doc",
        content: [{ type: "paragraph", content: [node] }],
      }).ok,
    ).toBe(false);
  });
  it.each([
    { src: "blob:preview", provider: "file" },
    { src: "data:video/mp4;base64,AAAA", provider: "file" },
    { src: "https://example.com/video", provider: "youtube" },
    { src: "https://youtu.be/dQw4w9WgXcQ", provider: "vimeo" },
    { src: "https://example.com/video", provider: "unknown" },
    { src: "/video.mp4", provider: "file", title: 123 },
  ])("rejects invalid video metadata %j", (attrs) => {
    expect(
      validateRichDoc({ type: "doc", content: [{ type: "video", attrs }] }).ok,
    ).toBe(false);
  });
  it("rejects nodes outside the schema", () => {
    expect(
      validateRichDoc({ type: "doc", content: [{ type: "script" }] }),
    ).toEqual({ ok: false, reason: expect.stringContaining("script") });
  });
  it.each([
    null,
    {},
    { type: "paragraph" },
    { type: "doc", content: "bad" },
    { type: "doc", content: [{ type: "text" }] },
    {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "x", marks: [{ type: "script" }] }],
        },
      ],
    },
  ])("rejects malformed input %j", (doc) => {
    expect(validateRichDoc(doc).ok).toBe(false);
  });
  it("rejects unsafe URLs and invalid block nesting", () => {
    expect(
      validateRichDoc({
        type: "doc",
        content: [{ type: "image", attrs: { src: "javascript:alert(1)" } }],
      }).ok,
    ).toBe(false);
    expect(
      validateRichDoc({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "heading", attrs: { level: 1 } }],
          },
        ],
      }).ok,
    ).toBe(false);
  });
  it.each([
    {
      type: "doc",
      content: [{ type: "image", attrs: { src: "https://example.com/a.png" } }],
    },
    { type: "doc", content: [{ type: "bulletList", content: [] }] },
    {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [{ type: "heading", attrs: { level: 1 } }],
            },
          ],
        },
      ],
    },
    {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "x",
              marks: [{ type: "bold" }, { type: "bold" }],
            },
          ],
        },
      ],
    },
  ])("rejects JSON incompatible with the configured engine: %j", (doc) => {
    expect(validateRichDoc(doc).ok).toBe(false);
  });
});


describe("shared rich text SQL safety corpus", () => {
  const corpus = JSON.parse(readFileSync(new URL("./rich-text-safety.fixtures.json", import.meta.url), "utf8")) as Array<{ name: string; safe: boolean; doc: unknown; normalized?: unknown }>;
  it.each(corpus)("$name is safe=$safe", ({ doc, safe, normalized }) => {
    const result = validateRichDoc(doc);
    expect(result.ok).toBe(safe);
    if (result.ok && normalized !== undefined)
      expect(result.doc).toEqual(normalized);
  });
  it("accepts compact JSON above 500k characters within the byte budget", () => {
    expect(validateRichDoc({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "x".repeat(600000) }] }] }).ok).toBe(true);
  });
  it.each(["x", "é", "🙂"])("bounds UTF-8 compact JSON bytes for %s text", (character) => {
    const documentWith = (text: string) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
    const overhead = Buffer.byteLength(JSON.stringify(documentWith("")), "utf8");
    const remaining = 1000000 - overhead;
    const width = Buffer.byteLength(character, "utf8");
    const text = character.repeat(Math.floor(remaining / width)) + "x".repeat(remaining % width);
    const atLimit = documentWith(text);
    expect(Buffer.byteLength(JSON.stringify(atLimit), "utf8")).toBe(1000000);
    expect(validateRichDoc(atLimit).ok).toBe(true);
    const overLimit = documentWith(text + "x");
    expect(Buffer.byteLength(JSON.stringify(overLimit), "utf8")).toBe(1000001);
    expect(validateRichDoc(overLimit).ok).toBe(false);
  });
  it("normalizes historical ERP mention identity for canonical Markdown reads", () => {
    const legacy = corpus.find(({ name }) => name === "legacy ERP mention")!;
    const result = validateRichDoc(legacy.doc);
    expect(result.ok).toBe(true);
    if (result.ok) expect(toMarkdown(result.doc)).toBe("@[Jane](user:user-1)");
  });
});

describe("a long line that marked reads in many pieces", () => {
  const mail = "ana@example.com, ";
  it("finds the marker behind them, and one in a text inside a link", () => {
    const { content } = fromMarkdown(`${mail.repeat(3)}==now== [see @[Ana](user:1) ==here==](https://example.com) ==then==`).content![0]!;
    const marked = (type: string) => content!.filter((node) => node.marks?.some((mark) => mark.type === type)).map((node) => node.text);
    expect(marked("highlight")).toEqual(["now", "here", "then"]);
    expect(content!.filter((node) => node.type === "reference").map((node) => node.attrs?.label)).toEqual(["Ana"]);
  });
  it("takes about four times as long for four times the text, not sixteen times", () => {
    // The best of three, so one pause on a busy machine does not count.
    const time = (pieces: number) => Math.min(...[1, 2, 3].map(() => {
      const start = performance.now();
      fromMarkdown(mail.repeat(pieces));
      return performance.now() - start;
    }));
    time(500);
    expect(time(8000)).toBeLessThan(Math.max(time(2000), 15) * 10);
  });
});

describe("isSafeMediaUrl", () => {
  it.each([
    "https:///example.com/media",
    "https://@example.com/media",
    "https://%zz/media",
  ])("refuses malformed durable media %s", (src) => {
    expect(isSafeMediaUrl(src)).toBe(false);
  });
  it.each([
    "https://storage.example.com/media?token=secret",
    "https://storage.example.com/media?X-Amz-Signature=secret",
  ])("allows resolved media to display but refuses persisting credentials %s", (src) => {
    expect(isSafeMediaUrl(src)).toBe(true);
    expect(isSafeRichUrl(src)).toBe(false);
  });
});

describe("parseVideoUrl", () => {
  it.each([
    "https://youtube.com/watch?v=abcdefghijk&access_token=secret",
    "https://youtu.be/abcdefghijk#client_secret=secret",
    "https://vimeo.com/123#section&X-Amz-Signature=secret",
  ])("refuses credential-bearing provider URL %s", (src) => {
    expect(parseVideoUrl(src)).toBeNull();
  });
});

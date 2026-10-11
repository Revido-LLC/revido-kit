// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { fromMarkdown } from "./from-markdown";
import { toMarkdown } from "./to-markdown";
import { validateRichDoc } from "./schema";

const fixtures = new URL("./fixtures/", import.meta.url);
const fixtureNames = readdirSync(fixtures).filter((name) =>
  name.endsWith(".md")
);
const normalize = (md: string) => md.replace(/\r\n/g, "\n").trim();

describe("JSON Markdown codec", () => {
  it.each(fixtureNames)(
    "round-trips %s markdown → json → markdown unchanged",
    (name) => {
      const md = readFileSync(fileURLToPath(new URL(name, fixtures)), "utf8");
      expect(toMarkdown(fromMarkdown(md))).toBe(normalize(md));
      expect(validateRichDoc(fromMarkdown(md)).ok).toBe(true);
    }
  );
  it("keeps mention metadata in JSON and a stable token in Markdown", () => {
    const doc = fromMarkdown("Ping @[Ana](user:u1) about [[id:doc-7|Spec]]");
    expect(JSON.stringify(doc)).toContain('"id":"u1"');
    expect(toMarkdown(doc)).toBe(
      "Ping @[Ana](user:u1) about [[id:doc-7|Spec]]"
    );
  });
  it("accepts legacy nested labels and escapes them on save", () => {
    expect(toMarkdown(fromMarkdown("@[[FE] Login](task:t1)"))).toBe(
      "@[[FE\\] Login](task:t1)"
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
      "| Name | State |\n| --- | --- |\n| Ana | Ready |"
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
      fromMarkdown(toMarkdown(doc)).content[0]?.content?.[0]?.marks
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

describe("validateRichDoc", () => {
  it("rejects nodes outside the schema", () => {
    expect(
      validateRichDoc({ type: "doc", content: [{ type: "script" }] })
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
      }).ok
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
      }).ok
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

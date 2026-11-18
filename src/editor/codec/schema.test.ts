import { describe, expect, it } from "vitest";
import { RICH_SCHEMA, richDocSchema, validateRichDoc } from "./schema";
import { toMarkdown } from "./to-markdown";
import { fromMarkdown } from "./from-markdown";

describe("richDocSchema", () => {
  it("describes every portable node and mark with recursive draft-7 references", () => {
    expect(richDocSchema.$schema).toBe("http://json-schema.org/draft-07/schema#");
    expect(richDocSchema.definitions?.node?.anyOf?.map((node) => node.$ref)).toEqual(RICH_SCHEMA.nodes.map((name) => `#/definitions/${name}`));
    for (const name of RICH_SCHEMA.nodes) expect(richDocSchema.definitions?.[name]?.properties?.type?.const).toBe(name);
    expect(richDocSchema.definitions?.mark?.properties?.type?.enum).toEqual([...RICH_SCHEMA.marks]);
    expect(richDocSchema.properties?.content?.items?.anyOf?.[0]?.$ref).toMatch(/^#\/definitions\//);
    expect(JSON.stringify(richDocSchema)).toContain('"blockId"');
  });
  it("keeps stable block IDs in canonical JSON while omitting them from Markdown", () => {
    const doc = { type: "doc", content: [{ type: "paragraph", attrs: { blockId: "block-1" }, content: [{ type: "text", text: "Portable" }] }] };
    expect(validateRichDoc(doc)).toEqual({ ok: true, doc });
    expect(toMarkdown(doc as Parameters<typeof toMarkdown>[0])).toBe("Portable");
  });
});

describe("validateRichDoc text style and alignment", () => {
  const styled = (attrs: unknown) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Styled", marks: [{ type: "textStyle", attrs }] }] }] });
  const aligned = (textAlign: unknown) => ({ type: "doc", content: [{ type: "paragraph", attrs: { textAlign }, content: [{ type: "text", text: "Aligned" }] }] });

  it("lists the textStyle mark in the portable schema", () => {
    expect(RICH_SCHEMA.marks).toContain("textStyle");
    expect(richDocSchema.definitions?.mark?.properties?.type?.enum).toContain("textStyle");
  });

  it.each([
    { color: "#ff0000" },
    { backgroundColor: "rgba(0, 0, 0, 0.5)" },
    { fontSize: "14px" },
    { fontFamily: "Times New Roman, serif" },
    { color: "#000", backgroundColor: null, fontSize: "10pt", fontFamily: "Arial" },
    { fontFamily: '"Font 3", sans-serif' },
  ])("accepts the literal text style %j", (attrs) => {
    expect(validateRichDoc(styled(attrs)).ok).toBe(true);
  });

  it.each([
    undefined,
    {},
    { color: null, backgroundColor: null, fontSize: null, fontFamily: null },
    { color: "transparent" },
    { color: "url(https://example.com/x)" },
    { fontSize: "2em" },
    { fontSize: "0px" },
    { fontFamily: "Arial; background: url(x)" },
    { fontFamily: "inherit" },
    { lineHeight: "2" },
    // The server gate takes only canonical values; normalizing is for parsing HTML, never for validation.
    { fontFamily: "Arial, </span><script>alert(1)</script>" },
    { fontFamily: "Arial, x;background:url(https://evil.example/t.gif)" },
    { color: "red !important" },
    { fontSize: "9999px" },
    { color: "red" },
    { color: "#ABC" },
    { color: "rgb(1,2,3)" },
    { fontSize: "100px" },
    { fontSize: "14.0px" },
    { fontSize: "14.6667px" },
    { fontFamily: "Arial, inherit" },
    { fontFamily: '"Times New Roman", serif' },
  ])("refuses the text style %j", (attrs) => {
    expect(validateRichDoc(styled(attrs))).toEqual({ ok: false, reason: "Text style requires a literal color, font size or font family" });
  });

  it.each(["left", "center", "right", "justify", null])("accepts alignment %s", (textAlign) => {
    expect(validateRichDoc(aligned(textAlign)).ok).toBe(true);
  });

  it.each(["start", "middle", "center; color: red", 1, { value: "left" }])("refuses alignment %j", (textAlign) => {
    expect(validateRichDoc(aligned(textAlign))).toEqual({ ok: false, reason: "Invalid text alignment" });
  });

  it.each(['{"toString":"x"}', '{"constructor":"x"}', '{"__proto__":"x"}', '{"hasOwnProperty":1}', '{"color":"#fff","constructor":null}'])(
    "returns a refusal, never a crash, for the inherited object key in %s", (json) => {
      const doc = styled(JSON.parse(json));
      expect(() => validateRichDoc(doc)).not.toThrow();
      expect(validateRichDoc(doc)).toEqual({ ok: false, reason: "Text style requires a literal color, font size or font family" });
    },
  );

  it("refuses an invalid table-cell alignment", () => {
    const cell = (textAlign: unknown) => ({ type: "doc", content: [{ type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", attrs: { textAlign }, content: [{ type: "paragraph", content: [{ type: "text", text: "Cell" }] }] }] }] }] });
    expect(validateRichDoc(cell("center")).ok).toBe(true);
    expect(validateRichDoc(cell(null)).ok).toBe(true);
    expect(validateRichDoc(cell("middle"))).toEqual({ ok: false, reason: "Invalid text alignment" });
  });

  it("refuses a table-cell align attribute outside left, center, right and justify", () => {
    const cell = (align: unknown) => ({ type: "doc", content: [{ type: "table", content: [{ type: "tableRow", content: [{ type: "tableCell", attrs: { align }, content: [{ type: "paragraph", content: [{ type: "text", text: "Cell" }] }] }] }] }] });
    expect(validateRichDoc(cell("left; background-image: url(https://attacker.example/pixel.gif)"))).toEqual({ ok: false, reason: "Invalid text alignment" });
    expect(validateRichDoc(cell("right")).ok).toBe(true);
    expect(validateRichDoc(cell(null)).ok).toBe(true);
  });

  it("names the node limit apart from nesting and cycles", () => {
    const many = { type: "doc", content: Array.from({ length: 50_001 }, () => ({ type: "paragraph", content: [{ type: "text", text: "x" }] })) };
    expect(validateRichDoc(many)).toEqual({ ok: false, reason: "Document has more than 100,000 nodes" });
    let deep: Record<string, unknown> = { type: "paragraph" };
    for (let i = 0; i < 101; i++) deep = { type: "blockquote", content: [deep] };
    expect(validateRichDoc({ type: "doc", content: [deep] })).toEqual({ ok: false, reason: "Document is too deeply nested or cyclic" });
  });

  it("keeps Markdown table column alignment valid", () => {
    const doc = fromMarkdown("| A | B |\n| :-: | --- |\n| 1 | 2 |");
    expect(validateRichDoc(doc).ok).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { RICH_SCHEMA, richDocSchema, validateRichDoc } from "./schema";
import { toMarkdown } from "./to-markdown";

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

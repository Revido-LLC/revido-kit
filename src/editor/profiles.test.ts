import { describe, expect, it } from "vitest";
import { applyEditorProfile, allowsNode, hasDisallowedContent, resolveEditorProfile } from "./profiles";
import { fromMarkdown } from "./codec/from-markdown";
import { validateRichDoc } from "./codec/schema";

describe("applyEditorProfile", () => {
  it("does not mutate input and keeps inline fallback labels structurally valid", () => {
    const doc = fromMarkdown("**Keep** ![Photo](/photo.png) @[Ana](user:ana)\n\n# Title\n\n- [x] Done");
    const before = JSON.stringify(doc);
    const result = applyEditorProfile(doc, "whatsapp");
    expect(validateRichDoc(result).ok).toBe(true);
    expect(JSON.stringify(doc)).toBe(before);
    expect(JSON.stringify(result)).not.toContain('"image"');
    expect(JSON.stringify(result)).toContain("Photo");
    expect(JSON.stringify(result)).toContain("Ana");
  });
  it("keeps the default editor vocabulary and resolves structural dependencies for custom profiles", () => {
    const full = fromMarkdown("# Heading\n\n- [x] Task\n\n| A | B |\n|---|---|\n| C | D |");
    expect(applyEditorProfile(full)).toEqual(full);
    const custom = resolveEditorProfile({ allowedNodes: ["table", "taskList", "bulletList"] });
    for (const type of ["tableRow", "tableCell", "tableHeader", "taskItem", "listItem", "paragraph", "text"]) expect(allowsNode(custom, type)).toBe(true);
    expect(allowsNode(custom, "heading")).toBe(false);
  });
});
describe("hasDisallowedContent", () => {
  it("rejects nested forbidden marks and alignment while accepting the channel subset", () => {
    const profile = resolveEditorProfile("whatsapp");
    expect(hasDisallowedContent(fromMarkdown("> **Allowed**"), profile)).toBe(false);
    expect(hasDisallowedContent(fromMarkdown("> <u>Forbidden</u>"), profile)).toBe(true);
    expect(hasDisallowedContent({ type: "paragraph", attrs: { textAlign: "center" } }, profile)).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import registry from "../generated/registry.json";

describe("Editor generated docs", () => {
  // The Editor's JSDoc must sit directly on `export function Editor`, or the docs build loses it.
  it("keeps the Editor component description in the generated registry", () => {
    const entry = (registry as { components: { component: string; docs?: string }[] }).components.find((component) => component.component === "Editor");
    expect(entry?.docs).toMatch(/^Channel-aware rich text with selection formatting/);
  });

  it("shows fromHtml inside try/catch and documents its limits", () => {
    const docs = readFileSync(new URL("../generated/docs/editor.md", import.meta.url), "utf8");
    expect(docs).toContain("try { restored = fromHtml(html); } catch (error)");
    expect(docs).toContain("Call fromHtml inside try/catch: it throws a RangeError");
    expect(docs).toMatch(/100,000 nodes/);
  });
});

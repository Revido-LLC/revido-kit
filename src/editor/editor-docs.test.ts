import { describe, expect, it } from "vitest";
import registry from "../generated/registry.json";

describe("Editor generated docs", () => {
  // The Editor's JSDoc must sit directly on `export function Editor`, or the docs build loses it.
  it("keeps the Editor component description in the generated registry", () => {
    const entry = (registry as { components: { component: string; docs?: string }[] }).components.find((component) => component.component === "Editor");
    expect(entry?.docs).toMatch(/^Channel-aware rich text with selection formatting/);
  });
});

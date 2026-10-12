import { describe, expect, it } from "vitest";
import { componentImportPath, extractComponentTypes, loadExamples, renderAllDocs } from "./build-docs";

describe("componentImportPath", () => {
  it.each([
    "src/editor/editor.examples.tsx",
    "src/editor/blocks/table/table.examples.tsx",
    "src\\editor\\blocks\\table.examples.tsx",
  ])("uses the optional editor entry for %s", (source) => {
    expect(componentImportPath(source)).toBe("@revido-llc/kit/editor");
  });

  it.each([
    "src/components/button/button.examples.tsx",
    "src/components/editor/editor.examples.tsx",
    "src/editorial/editorial.examples.tsx",
  ])("keeps core imports for %s", (source) => {
    expect(componentImportPath(source)).toBe("@revido-llc/kit");
  });
});

describe("canvas preview coverage", () => {
  it("every core component supplies an explicit compact preview", async () => {
    for (const { meta } of await loadExamples()) {
      expect(typeof meta.preview, meta.component).toBe("function");
    }
  });

  it("publishes preview availability without serializing render functions", async () => {
    const files = await renderAllDocs();
    const registry = JSON.parse(files["registry.json"]!);
    for (const component of registry.components.filter((entry: { source: string }) => entry.source.startsWith("src/components/"))) {
      expect(component.hasPreview, component.component).toBe(true);
      expect(component.preview).toBeUndefined();
    }
    expect(files["examples.ts"]).toContain('preview?: () => ReactNode');
  }, 120_000);
});


describe("option model documentation", () => {
  it("extracts the exported DTO fields separately from component props", () => {
    const types = extractComponentTypes(["Option", "OptionItemContent"]);
    const option = types.get("Option")!;
    expect(option.isTypeOnly).toBe(true);
    expect(option.props.map((prop) => prop.name)).toEqual(expect.arrayContaining(["id", "label", "leading", "keywords", "disabledReason"]));
    expect(types.get("OptionItemContent")?.isTypeOnly).not.toBe(true);
  });
  it("generates a type-only model import and publishes its fields", async () => {
    const files = await renderAllDocs();
    expect(files["docs/option.md"]).toContain('import { type Option, OptionItemContent');
    expect(files["docs/option.md"]).toContain("`leading`");
    const registry = JSON.parse(files["registry.json"]!);
    expect(registry.components.find((component: { component: string }) => component.component === "Option").isTypeOnly).toBe(true);
  });
});

import { beforeAll, describe, expect, it } from "vitest";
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

// One render serves every test below. It compiles the whole Kit with TypeScript and imports every
// examples module, which took 15 s under the full parallel suite; the first test to pay for it (or for
// the examples import alone, 5 s) used to time out. The tests themselves only read its output; the
// hook gets the same 120 s headroom as the other full renders (coverage.test.ts, build-manifest).
let files: Record<string, string>;
let coreExamples: Awaited<ReturnType<typeof loadExamples>>;
beforeAll(async () => {
  files = await renderAllDocs();
  // Same modules the render just imported, so this is a module-cache lookup.
  coreExamples = await loadExamples();
}, 120_000);

describe("canvas preview coverage", () => {
  it("every core component supplies an explicit compact preview", () => {
    for (const { meta } of coreExamples) {
      expect(typeof meta.preview, meta.component).toBe("function");
    }
  });

  it("publishes preview availability without serializing render functions", () => {
    const registry = JSON.parse(files["registry.json"]!);
    for (const component of registry.components.filter((entry: { source: string }) => entry.source.startsWith("src/components/"))) {
      expect(component.hasPreview, component.component).toBe(true);
      expect(component.preview).toBeUndefined();
    }
    expect(files["examples.ts"]).toContain('preview?: () => ReactNode');
  });
});


describe("option model documentation", () => {
  // Builds its own TypeScript program over the Kit: under 1 s alone, 4.6 s under the full parallel suite.
  it("extracts the exported DTO fields separately from component props", () => {
    const types = extractComponentTypes(["Option", "OptionItemContent"]);
    const option = types.get("Option")!;
    expect(option.isTypeOnly).toBe(true);
    expect(option.props.map((prop) => prop.name)).toEqual(expect.arrayContaining(["id", "label", "leading", "keywords", "disabledReason"]));
    expect(types.get("OptionItemContent")?.isTypeOnly).not.toBe(true);
  }, 60_000);
  it("generates a type-only model import and publishes its fields", () => {
    expect(files["docs/option.md"]).toContain('import { type Option, OptionItemContent');
    expect(files["docs/option.md"]).toContain("`leading`");
    const registry = JSON.parse(files["registry.json"]!);
    expect(registry.components.find((component: { component: string }) => component.component === "Option").isTypeOnly).toBe(true);
  });
});

describe("thrown errors", () => {
  it("documents a prop's @throws note next to its description", () => {
    const registry = JSON.parse(files["registry.json"]!);
    const timeline = registry.components.find((component: { component: string }) => component.component === "Timeline");
    const zone = timeline.props.find((prop: { name: string }) => prop.name === "timeZone");
    expect(zone.throws).toBe("RangeError for an unknown zone: there is no silent fallback.");
    expect(files["docs/timeline.md"]).toContain("(named in the Kit locale) and absolute times. **Throws:** RangeError for an unknown zone: there is no silent fallback. |");
  });

  it("carries the @throws note into the manifest and catalog descriptions agents compose from", () => {
    const note = "Throws: RangeError for an unknown zone: there is no silent fallback.";
    const manifest = JSON.parse(files["manifest.json"]!);
    const timeline = manifest.components.find((component: { name: string }) => component.name === "Timeline");
    expect(timeline.props.properties.timeZone.description).toBe(`IANA zone for day groups, "Today"/"Yesterday" (named in the Kit locale) and absolute times. ${note}`);
    for (const catalog of ["catalog/json-render.json", "catalog/a2ui.json"]) expect(files[catalog], catalog).toContain(note);
  });
});

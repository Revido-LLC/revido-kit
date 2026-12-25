import { relative, resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { componentImportPath, discoverExampleFiles, extractComponentTypes, loadExamples, renderAllDocs, searchIndexContent, toSlug, type SearchIndexEntry } from "./build-docs";
import { isValidTsx } from "./example-component";
import { defineExamples } from "../src/lib/examples";
import { checkpointSchema } from "./manifest/checkpoint-schemas";
import { PROP_EXPANSION_LIMIT } from "./manifest/props-schema";

describe("componentImportPath", () => {
  it.each([
    "src/editor/editor.examples.tsx",
    "src/editor/blocks/table/table.examples.tsx",
    "src\\editor\\blocks\\table.examples.tsx",
  ])("uses the optional editor entry for %s", (source) => {
    expect(componentImportPath(source)).toBe("@revido/kit/editor");
  });

  it.each([
    "src/map/map-view.examples.tsx",
    "src\\map\\map-split.examples.tsx",
  ])("uses the optional map entry for %s", (source) => {
    expect(componentImportPath(source)).toBe("@revido/kit/map");
  });

  it.each([
    "src/components/button/button.examples.tsx",
    "src/components/editor/editor.examples.tsx",
    "src/components/map/map.examples.tsx",
    "src/editorial/editorial.examples.tsx",
    "src/mapping/mapping.examples.tsx",
  ])("keeps core imports for %s", (source) => {
    expect(componentImportPath(source)).toBe("@revido/kit");
  });
});

describe("discoverExampleFiles", () => {
  const found = (includeOptional?: boolean) => discoverExampleFiles(includeOptional).map((file) => relative(resolve(__dirname, ".."), file).replace(/\\/g, "/"));

  it("finds every examples file of the optional map entry", () => {
    expect(found(true)).toEqual(expect.arrayContaining(["src/editor/editor.examples.tsx", "src/map/map-view.examples.tsx", "src/map/map-pin-picker.examples.tsx", "src/map/map-split.examples.tsx"]));
  });

  it("leaves optional entries out of the core examples", () => {
    expect(found().filter((file) => !file.startsWith("src/components/"))).toEqual([]);
  });
});

// One render serves every test below. It compiles the whole Kit with TypeScript and imports every
// examples module, which took 15 s under the full parallel suite; the first test to pay for it (or for
// the examples import alone, 5 s) used to time out. The tests themselves only read its output; the
// hook gets the same 120 s headroom as the other full renders (coverage.test.ts, build-manifest).
let files: Record<string, string>;
let coreExamples: Awaited<ReturnType<typeof loadExamples>>;
let allExamples: Awaited<ReturnType<typeof loadExamples>>;
beforeAll(async () => {
  files = await renderAllDocs();
  // Same modules the render just imported, so these are module-cache lookups.
  coreExamples = await loadExamples();
  allExamples = await loadExamples(true);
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
      expect(component.hasPreview, component.component).toBe(!component.composedWith);
      if (component.composedWith) expect(files[`examples/${component.slug}.ts`]).toContain("subcomponentExamples");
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

describe("prop expansion limit", () => {
  // Each prop's manifest schema may take PROP_EXPANSION_LIMIT (128) type-expansion steps; past it the
  // prop is reported unsupported instead of described. Nothing fails loudly when that happens, so this
  // guard fails first: every real prop must stay under MARGIN steps, leaving room for a type to grow.
  const MARGIN = 120;
  // DataTable.columns expands TanStack's ColumnDef (125 steps today). Its extracted schema is never
  // published: checkpoint-schemas.ts replaces it with an authored contract and drops its diagnostics.
  // It only has to stay under the hard limit, so the extraction itself keeps succeeding.
  const AUTHORED = new Set(["DataTable.columns"]);

  // Builds its own TypeScript program over the Kit, like the option model test above.
  it("keeps every real prop well under the limit", () => {
    const peaks = new Map<string, number>();
    const names = [...allExamples.map((l) => l.meta.component), ...allExamples.flatMap((l) => l.meta.subcomponents ?? [])];
    extractComponentTypes(names, (component, prop, steps) => {
      const key = `${component}.${prop}`;
      peaks.set(key, Math.max(peaks.get(key) ?? 0, steps));
    });
    expect(peaks.get("DataTable.columns")).toBeGreaterThan(0);
    for (const key of AUTHORED) {
      const [component, prop] = key.split(".") as [string, string];
      expect(checkpointSchema(component).schema.properties?.[prop], `${key} has an authored contract`).toBeDefined();
      expect(peaks.get(key), key).toBeLessThanOrEqual(PROP_EXPANSION_LIMIT);
    }
    const over = [...peaks].filter(([key, steps]) => !AUTHORED.has(key) && steps > MARGIN);
    expect(over, "props within 8 steps of the expansion limit").toEqual([]);
  }, 60_000);
  it("exposes literal provider translations without expanding formatter callbacks", () => {
    const manifest = JSON.parse(files["manifest.json"]!);
    const provider = manifest.components.find((component: { name: string }) => component.name === "KitProvider");
    expect(provider.props.properties.messages).toMatchObject({ type: "object", additionalProperties: { type: "string" } });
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

describe("props tables", () => {
  it("fences a default that contains backticks so the table cell stays one code span", () => {
    expect(files["docs/meter.md"]).toContain("| `` (value, total) => `${value} of ${total}` `` |");
    expect(files["docs/timeline.md"]).toContain("| `` (hidden) => `Show ${hidden} more` `` |");
  });
});

describe("registry items", () => {
  const exampleOf = (slug: string) => (JSON.parse(files[`r/${slug}.json`]!) as { files: { content: string }[] }).files[0]!.content;

  it("imports every Kit component an example uses, not only the item's own", () => {
    expect(exampleOf("breakdown")).toContain('import { Breakdown, Amount } from "@revido/kit";\n');
    const registry = JSON.parse(files["registry.json"]!) as { components: { component: string; subcomponents: string[]; isTypeOnly?: boolean }[] };
    const kitNames = new Set(registry.components.flatMap((c) => c.isTypeOnly ? c.subcomponents : [c.component, ...c.subcomponents]));
    const missing: string[] = [];
    for (const key of Object.keys(files).filter((name) => /^r\/(?!index\.json)/.test(name))) {
      const content = (JSON.parse(files[key]!) as { files: { content: string }[] }).files[0]!.content;
      const imported = new Set([...content.matchAll(/^import \{ ([^}]+) \} from/gm)].flatMap(([, names]) => names!.split(", ").map((name) => name.replace(/^type /, ""))));
      const body = content.replace(/^import .*$/gm, "");
      for (const [, tag] of body.matchAll(/<([A-Z]\w*)/g)) if (kitNames.has(tag!) && !imported.has(tag!)) missing.push(`${key}: ${tag}`);
    }
    expect([...new Set(missing)]).toEqual([]);
  });

  it("copies files that compile: valid syntax, hooks imported and only the app's own names left to supply", () => {
    const broken = Object.keys(files).filter((name) => /^r\/(?!index\.json)/.test(name)).filter((name) => !isValidTsx((JSON.parse(files[name]!) as { files: { content: string }[] }).files[0]!.content));
    expect(broken).toEqual([]);
    expect(exampleOf("currency-field")).toContain('import { useState } from "react";');
    expect(exampleOf("currency-field")).toMatch(/^"use client";\n/);
    expect(exampleOf("badge")).toContain("    <>\n      <Badge");
    expect(exampleOf("page")).toContain("{/* app shell, once */}");
    expect(exampleOf("page")).toMatch(/^\/\/ Supply your own: .*\bdeals\b/m);
  }, 60_000);
});

describe("individual example entries", () => {
  it("emits independent exports for every catalog example including the optional entries", () => {
    expect(files["examples/badge.ts"]).toContain('export { meta, examples } from "../../components/badge/badge.examples"');
    expect(files["examples/editor.ts"]).toContain('export { meta, examples } from "../../editor/editor.examples"');
    expect(files["examples/map-view.ts"]).toContain('export { meta, examples } from "../../map/map-view.examples"');
    expect(files["examples/badge.ts"]).not.toMatch(/editor|\/map\//);
    const registry = JSON.parse(files["registry.json"]!) as {components:{slug:string}[]};
    for(const component of registry.components) expect(files[`examples/${component.slug}.ts`], component.slug).toBeDefined();
  });
});

describe("optional map entry", () => {
  it("documents every part with its own import path", () => {
    const registry = JSON.parse(files["registry.json"]!) as { components: { component: string; importPath?: string; status: string; props: { name: string; description?: string }[] }[] };
    for (const name of ["MapView", "MapProvider", "MapMarker", "MapRoute", "MapPinPicker", "MapSplit", "MapArea", "MapAreaEditor"]) {
      const entry = registry.components.find((component) => component.component === name);
      expect(entry, name).toMatchObject({ importPath: "@revido/kit/map", status: "beta" });
      expect(entry!.props.length, name).toBeGreaterThan(0);
    }
    expect(files["docs/map-view.md"]).toContain('from "@revido/kit/map"');
    expect(files["docs/map-pin-picker.md"]).toContain('from "@revido/kit/map"');
    expect(files["docs/map-split.md"]).toContain('from "@revido/kit/map"');
    expect(files["docs/map-area.md"]).toContain('from "@revido/kit/map"');
    expect(files["docs/map-area-editor.md"]).toContain('from "@revido/kit/map"');
  });

  it("keeps the default of every optional prop that has one", () => {
    const registry = JSON.parse(files["registry.json"]!) as { components: { component: string; props: { name: string; default?: string }[] }[] };
    const defaults = registry.components.find(({ component }) => component === "MapMarker")!.props.flatMap((prop) => prop.default === undefined ? [] : [[prop.name, prop.default]]);
    expect(Object.fromEntries(defaults)).toEqual({ tone: '"primary"', isSelected: "false" });
  });
});

describe("llms-full.txt", () => {
  it("concatenates llms.txt and every component page, separated by ---", () => {
    const full = files["llms-full.txt"];
    expect(full).toBeDefined();
    const parts = full!.trimEnd().split("\n\n---\n\n");
    const registry = JSON.parse(files["registry.json"]!) as { components: { slug: string }[] };
    expect(parts).toHaveLength(registry.components.length + 1);
    expect(parts[0]).toBe(files["llms.txt"]!.trimEnd());
    expect(parts.slice(1)).toEqual(registry.components.map((component) => files[`docs/${component.slug}.md`]!.trimEnd()));
  });
});

describe("search-index.json", () => {
  const index = () => JSON.parse(files["search-index.json"]!) as SearchIndexEntry[];

  it("indexes every component page plus the localization guide", () => {
    const registry = JSON.parse(files["registry.json"]!) as { components: { slug: string }[] };
    expect(index().map((entry) => entry.slug)).toEqual([...registry.components.map((component) => component.slug), "localization"]);
    for (const entry of index()) {
      expect(Object.keys(entry).sort(), entry.slug).toEqual(["category", "content", "description", "section", "slug", "title"]);
      expect(entry.content.trim(), entry.slug).not.toBe("");
    }
  });

  it("strips fenced code, tags and Markdown punctuation, and caps content at 3000 characters", () => {
    for (const entry of index()) {
      expect(entry.content, entry.slug).not.toContain("```");
      expect(entry.content.length, entry.slug).toBeLessThanOrEqual(3_000);
    }
    expect(searchIndexContent("# Title\n\n```tsx\n<Button />\n```\n\nSee [Button](/design/components/button.md) **now**.")).toBe("Title See Button now.");
  });
});

describe("previewPolicy", () => {
  it("keeps a policy declared on ExamplesMeta", () => {
    const { meta } = defineExamples({
      component: "Example",
      category: "layout",
      status: "beta",
      description: "An example.",
      whenToUse: [],
      whenNotToUse: [],
      previewPolicy: { actsOnMount: true },
    }, []);
    expect(meta.previewPolicy).toEqual({ actsOnMount: true });
  });

  it("carries each declared policy into its registry entry", () => {
    const registry = JSON.parse(files["registry.json"]!) as { components: { slug: string; previewPolicy?: unknown }[] };
    const declared = new Map(
      allExamples
        .filter(({ meta }) => meta.previewPolicy)
        .map(({ meta }) => [toSlug(meta.component), meta.previewPolicy]),
    );
    for (const component of registry.components) {
      expect(component.previewPolicy, component.slug).toEqual(declared.get(component.slug));
    }
  });
});

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { loadExamples, renderAllDocs, type Registry } from "../scripts/build-docs";
import * as kit from "./index";
import * as editor from "./editor/index";
import * as map from "./map/index";

/**
 * Every Kit component ships a co-located `*.examples.tsx` (see CONTRIBUTING.md).
 * The /design hub, the generated Markdown docs and llms.txt are built from them,
 * so an export without examples is invisible to people and agents.
 */

const REACT_WRAPPERS = new Set([Symbol.for("react.forward_ref"), Symbol.for("react.memo"), Symbol.for("react.lazy")]);

function isComponent(value: unknown): boolean {
  if (typeof value === "function") return true;
  return typeof value === "object" && value !== null && REACT_WRAPPERS.has((value as { $$typeof?: symbol }).$$typeof!);
}

const generated = resolve(__dirname, "generated");
const registry = JSON.parse(readFileSync(resolve(generated, "registry.json"), "utf8")) as Registry;

let exportNames: Set<string> | undefined;
/** The package entry's export names; one TypeScript program serves every test. */
function publicExportNames(): Set<string> {
  return exportNames ??= compileExportNames();
}

function compileExportNames(): Set<string> {
  const entry = resolve(__dirname, "index.ts");
  const configPath = resolve(__dirname, "../tsconfig.json");
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, resolve(__dirname, ".."));
  const program = ts.createProgram([entry], parsed.options);
  const checker = program.getTypeChecker();
  const file = program.getSourceFile(entry)!;
  const symbol = checker.getSymbolAtLocation(file)!;
  return new Set(checker.getExportsOfModule(symbol).map((exported) => exported.name));
}

describe("Kit export coverage", () => {
  // The expensive steps run once here, not inside a test's 5 s budget: a TypeScript program over the
  // package entry (5.4 s under the full parallel suite, built twice before) and the first import of
  // every examples module (4.4 s). The hook gets the same headroom as the full docs render below.
  beforeAll(async () => {
    publicExportNames();
    await loadExamples(true);
  }, 120_000);

  it("recognizes public type exports without accepting an unknown API", () => {
    const names = publicExportNames();
    expect(names.has("Option")).toBe(true);
    expect(names.has("OptionLeading")).toBe(true);
    expect(names.has("OptionSection")).toBe(true);
    expect(names.has("MissingOption")).toBe(false);
  });
  it("every exported component has examples — add <name>.examples.tsx or list it in a parent's `subcomponents`", async () => {
    const loaded = await loadExamples();
    const covered = new Set(loaded.flatMap(({ meta }) => [meta.component, ...(meta.subcomponents ?? [])]));
    const missing = Object.entries(kit)
      .filter(([name, value]) => /^[A-Z]/.test(name) && isComponent(value))
      .map(([name]) => name)
      .filter((name) => !covered.has(name))
      .sort();
    expect(missing).toEqual([]);
  });

  it("gives every runtime export its own registry entry, props and an example", () => {
    const entries = new Map(registry.components.map((entry) => [entry.component, entry]));
    expect(entries.size).toBe(registry.components.length);
    const { EditorAgentTarget: _adapter, ...editorComponents } = editor;
    expect(typeof _adapter).toBe("function");
    const missing = Object.entries({ ...kit, ...editorComponents, ...map })
      .filter(([name, value]) => /^[A-Z]/.test(name) && isComponent(value))
      .map(([name]) => name)
      .filter((name) => !entries.has(name));
    expect(missing).toEqual([]);
    for (const entry of registry.components) {
      expect(entry.props.length, `${entry.component} props`).toBeGreaterThan(0);
      expect(entry.examples.length, `${entry.component} examples`).toBeGreaterThan(0);
      for (const part of entry.subcomponents.filter((name) => /^[A-Z]/.test(name))) {
        expect(entries.has(part), `${entry.component}.${part} entry`).toBe(true);
        expect(entries.get(part)?.examples.some((example) => new RegExp(`<${part}(?:[\\s/>])`).test(example.code)), `${part} appears in its example`).toBe(true);
      }
    }
  });

  it("describes every Kit-owned prop and every copyable example", () => {
    const propGaps = registry.components.flatMap((entry) => entry.props
      .filter((prop) => prop.source === "kit" && !prop.description?.trim())
      .map((prop) => `${entry.component}.${prop.name}`));
    const exampleGaps = registry.components.flatMap((entry) => entry.examples
      .filter((example) => !example.description?.trim())
      .map((example) => `${entry.component}: ${example.name}`));
    expect(propGaps).toEqual([]);
    expect(exampleGaps).toEqual([]);
  });

  it("documents keyboard behavior or explicitly states its absence for every entry", () => {
    const missing = registry.components.filter((entry) => !entry.keyboard.some((note) => note.trim())).map((entry) => entry.component);
    expect(missing).toEqual([]);
  });

  it("examples document real exports — register the folder in src/components/index.ts", async () => {
    const loaded = await loadExamples();
    // Type-only models are documented APIs too; verify their actual public
    // exports rather than adding a runtime alias just to satisfy docs coverage.
    const publicNames = publicExportNames();
    const unknown = loaded
      .flatMap(({ meta }) => [meta.component, ...(meta.subcomponents ?? [])])
      .filter((name) => !publicNames.has(name))
      .sort();
    expect(unknown).toEqual([]);
  });

  it("every examples file has named examples with code", async () => {
    for (const { meta, examples } of await loadExamples(true)) {
      expect(examples.length, meta.component).toBeGreaterThan(0);
      const names = examples.map((e) => e.name);
      expect(new Set(names).size, `${meta.component}: duplicate example names`).toBe(names.length);
      for (const e of examples) expect(e.code.trim(), `${meta.component} › ${e.name}`).not.toBe("");
      expect(meta.description.trim(), meta.component).not.toBe("");
    }
  });
});

describe("generated docs", () => {
  it("match a fresh render — run `pnpm --filter @revido/kit build:docs` after editing examples or props", async () => {
    const files = await renderAllDocs();
    for (const [file, content] of Object.entries(files)) {
      const path = resolve(generated, file);
      expect(existsSync(path) ? readFileSync(path, "utf8") : "(missing)", file).toBe(content);
    }
    const stale = readdirSync(resolve(generated, "docs")).filter((name) => !(`docs/${name}` in files));
    expect(stale, "stale docs files").toEqual([]);
  }, 120_000);
});

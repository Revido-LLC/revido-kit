import { dirname, resolve } from "node:path";
import * as parser from "@typescript-eslint/parser";
import { Linter } from "eslint";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import noMisuse from "../eslint/no-misuse.js";
import noOwnPart from "../eslint/no-own-part.js";
import { defineExamples } from "../src/lib/examples";
import type { KitManifest, ManifestComponent } from "../src/manifest/types";
import { renderAllDocs, type Registry } from "./build-docs";

/** Shrink only: why no page spec can hold the sample. It is there for people, with the few lines of code it needs. */
const PEOPLE_ONLY: Record<string, string> = {
  DataGrid: "Its columns read each value with a function.",
  KitThemeScope: "Its theme is the result of `createKitThemeSnapshot`.",
  RecordPeek: "`loadDetail` is a function.",
  RecordProvider: "`loadSummaries` and `loadDetail` are functions.",
  Status: "`of` is the result of `defineStatuses`, which has functions.",
  WorkItemList: "Its rows are WorkItemRows.",
  WorkItemRow: "`item` is the app's own type, which the manifest cannot describe.",
};
/** These live in an examples file that another change owns. */
const WITHOUT_SAMPLE = ["ConversationOutline", "ConversationOutlineButton", "ConversationOutlineMenu"];

let manifest: KitManifest;
let registry: Registry;
let samples: { component: string; code: string }[];
beforeAll(async () => {
  const files = await renderAllDocs();
  manifest = JSON.parse(files["manifest.json"]!) as KitManifest;
  registry = JSON.parse(files["registry.json"]!) as Registry;
  samples = registry.components.flatMap(({ component, sample }) => (sample ? [{ component, code: sample }] : []));
}, 120_000);

const isReady = (component: ManifestComponent) => component.candidates.some((candidate) => !candidate.unsupported);

describe("component samples", () => {
  it("leaves no component without ready code", () => {
    const typeOnly = new Set(registry.components.filter((entry) => entry.isTypeOnly).map((entry) => entry.component));
    const withSample = new Set(samples.map((sample) => sample.component));
    const without = manifest.components.filter((component) => !typeOnly.has(component.name) && !isReady(component) && !withSample.has(component.name)).map((component) => component.name);
    expect(without).toEqual(WITHOUT_SAMPLE);
  });

  it("offers every sample to agents, except for a shrinking list", () => {
    const byName = new Map(manifest.components.map((component) => [component.name, component]));
    const notOffered = samples.filter(({ component }) => !byName.get(component)!.candidates.some((candidate) => candidate.id.endsWith("/sample") && !candidate.unsupported)).map(({ component }) => component);
    expect(notOffered).toEqual(Object.keys(PEOPLE_ONLY));
  });

  it("type-checks every sample against the public entries", () => {
    const root = resolve(import.meta.dirname, "..");
    const parsed = ts.parseJsonConfigFileContent(ts.readConfigFile(resolve(root, "tsconfig.json"), ts.sys.readFile).config, ts.sys, root);
    const options: ts.CompilerOptions = {
      ...parsed.options, noEmit: true, skipLibCheck: true, baseUrl: undefined,
      paths: { "@revido/kit": [resolve(root, "src/index.ts")], "@revido/kit/*": [resolve(root, "src/*/index.ts")] },
    };
    const virtual = new Map(samples.map(({ component, code }) => [resolve(root, "scripts", `sample-${component}.tsx`), code]));
    const host = ts.createCompilerHost(options, true);
    const { fileExists, readFile, getSourceFile } = host;
    host.fileExists = (file) => virtual.has(file) || fileExists.call(host, file);
    host.readFile = (file) => virtual.get(file) ?? readFile.call(host, file);
    host.getSourceFile = (file, ...rest) => {
      const code = virtual.get(file);
      return code === undefined ? getSourceFile.call(host, file, ...rest) : ts.createSourceFile(file, code, rest[0], true);
    };
    const program = ts.createProgram({ rootNames: [...virtual.keys(), resolve(root, "src/styles/css-modules.d.ts")].filter((file) => host.fileExists(file)), options, host });
    const problems = [...virtual.keys()].flatMap((file) => {
      const source = program.getSourceFile(file)!;
      return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]
        .map((problem) => `${file.slice(dirname(file).length + 1)}: ${ts.flattenDiagnosticMessageText(problem.messageText, "\n")}`);
    });
    expect(problems).toEqual([]);
  }, 120_000);

  it("uses the Kit's own parts, and uses them right", () => {
    const linter = new Linter();
    const plugins = { "revido-kit": { rules: { "no-own-part": noOwnPart as never, "no-misuse": noMisuse as never } } };
    const found = samples.flatMap(({ component, code }) => linter.verify(code, {
      files: ["**/*.tsx"], plugins,
      languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      rules: { "revido-kit/no-own-part": "error", "revido-kit/no-misuse": "error" },
    }, `${component}.tsx`).map(({ message }) => `${component}: ${message}`));
    expect(found).toEqual([]);
  });

  it("leaves no name for the reader to supply", () => {
    expect(samples.length).toBeGreaterThan(0);
    expect(samples.filter(({ code }) => code.includes("Supply your own")).map(({ component }) => component)).toEqual([]);
  });

  it("refuses a sample of something the file does not document", () => {
    const meta = { component: "Badge", category: "data-display", status: "stable", description: "", whenToUse: [], whenNotToUse: [], samples: { Button: "<Button />" } } as const;
    expect(() => defineExamples({ ...meta, whenToUse: [], whenNotToUse: [] }, [])).toThrow("Badge has a sample for Button");
  });
});

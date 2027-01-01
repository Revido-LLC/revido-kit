import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, posix, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import ts from "typescript";

/** Which file may import what, so that taking one component never brings a part of the Kit it does not use. */
const SRC = __dirname;

interface ImportedName { name: string; isType: boolean }
interface Import { specifier: string; names: ImportedName[]; kind: "static" | "type" | "dynamic" }
/** Source text by path below `src/`. The rules read this, so a test can hand them a broken example. */
type Sources = ReadonlyMap<string, string>;

const kitSources: Sources = new Map(readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .map((file) => file.replace(/\\/g, "/"))
  .filter((file) => /\.tsx?$/.test(file) && !/\.(test|d)\.tsx?$/.test(file) && !file.startsWith("generated/"))
  .sort()
  .map((file) => [file, readFileSync(join(SRC, file), "utf8")]));

const parse = (file: string, source: string) => ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

function importsOf(file: string, source: string): Import[] {
  const found: Import[] = [];
  const add = (specifier: ts.Expression | undefined, names: ImportedName[], isType: boolean) => {
    if (!specifier || !ts.isStringLiteral(specifier) || !specifier.text.startsWith(".")) return;
    // `import { type A, type B }` is erased as a whole, like `import type`.
    found.push({ specifier: specifier.text, names, kind: isType || (names.length > 0 && names.every((entry) => entry.isType)) ? "type" : "static" });
  };
  const named = (elements: ts.NodeArray<ts.ImportSpecifier | ts.ExportSpecifier>, isType: boolean) =>
    elements.map((element) => ({ name: (element.propertyName ?? element.name).text, isType: isType || element.isTypeOnly }));
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause, bindings = clause?.namedBindings, isType = clause?.isTypeOnly ?? false;
      add(node.moduleSpecifier, [
        ...(clause?.name ? [{ name: "default", isType }] : []),
        ...(bindings && ts.isNamespaceImport(bindings) ? [{ name: "*", isType }] : []),
        ...(bindings && ts.isNamedImports(bindings) ? named(bindings.elements, isType) : []),
      ], isType);
    } else if (ts.isExportDeclaration(node)) {
      add(node.moduleSpecifier, node.exportClause && ts.isNamedExports(node.exportClause) ? named(node.exportClause.elements, node.isTypeOnly) : [{ name: "*", isType: node.isTypeOnly }], node.isTypeOnly);
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const target = node.arguments[0];
      if (target && ts.isStringLiteral(target) && target.text.startsWith(".")) found.push({ specifier: target.text, names: [], kind: "dynamic" });
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(file, source));
  return found;
}

function resolveImport(sources: Sources, from: string, specifier: string): string | undefined {
  const base = posix.join(posix.dirname(from), specifier).replace(/\.js$/, "");
  return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((path) => sources.has(path));
}

/** Shared code below the components: it may know their types, never run them. */
function upwardImports(sources: Sources): string[] {
  return [...sources].filter(([file]) => /^(lib|hooks|providers)\//.test(file)).flatMap(([file, source]) => importsOf(file, source)
    .filter(({ specifier, kind }) => kind !== "type" && posix.join(posix.dirname(file), specifier).startsWith("components/"))
    .map(({ specifier }) => `${file} imports ${specifier}`));
}

/** Files that import each other while they load. `import()` runs later, so it closes no cycle. */
function importCycles(sources: Sources): string[][] {
  const graph = new Map([...sources].map(([file, source]) => [file, importsOf(file, source).filter(({ kind }) => kind === "static").flatMap(({ specifier }) => resolveImport(sources, file, specifier) ?? [])]));
  const cycles: string[][] = [], order = new Map<string, number>(), low = new Map<string, number>(), stack: string[] = [];
  const connect = (file: string) => {
    order.set(file, order.size);
    low.set(file, order.get(file)!);
    stack.push(file);
    for (const next of graph.get(file)!) {
      if (!order.has(next)) { connect(next); low.set(file, Math.min(low.get(file)!, low.get(next)!)); }
      else if (stack.includes(next)) low.set(file, Math.min(low.get(file)!, order.get(next)!));
    }
    if (low.get(file) !== order.get(file)) return;
    const members = stack.splice(stack.indexOf(file));
    if (members.length > 1 || graph.get(file)!.includes(file)) cycles.push(members.sort());
  };
  for (const file of graph.keys()) if (!order.has(file)) connect(file);
  return cycles;
}

/** Every name a module exports, through `export *`. */
function exportsOf(sources: Sources, file: string): Set<string> {
  const names = new Set<string>();
  for (const node of parse(file, sources.get(file) ?? "").statements) {
    if (ts.isExportDeclaration(node)) {
      if (node.exportClause && ts.isNamedExports(node.exportClause)) for (const element of node.exportClause.elements) names.add(element.name.text);
      else if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) for (const name of exportsOf(sources, resolveImport(sources, file, node.moduleSpecifier.text) ?? "")) names.add(name);
    } else if (ts.canHaveModifiers(node) && ts.getModifiers(node)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)) {
      if (ts.isVariableStatement(node)) for (const { name } of node.declarationList.declarations) names.add(name.getText());
      else if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isEnumDeclaration(node)) && node.name) names.add(node.name.text);
    }
  }
  return names;
}

/** `importing folder > target file: name` for each name that the index of the target folder does not export. */
function privateImports(sources: Sources): string[] {
  const folderOf = (path: string) => /^components\/([^/]+)\//.exec(path)?.[1];
  return [...new Set([...sources].flatMap(([file, source]) => {
    const folder = folderOf(file);
    if (!folder) return [];
    return importsOf(file, source).flatMap(({ specifier, names }) => {
      const target = resolveImport(sources, file, specifier), owner = target && folderOf(target);
      if (!target || !owner || owner === folder) return [];
      const shared = exportsOf(sources, `components/${owner}/index.ts`);
      return names.filter(({ name }) => !shared.has(name)).map(({ name }) => `${folder} > ${target.replace(/^components\/|\.tsx?$/g, "")}: ${name}`);
    });
  }))].sort();
}

/**
 * Parts one component family lends another without making them public. The list may only shrink: put what several
 * folders share in `src/lib`, or export it from the folder that owns it.
 */
const PRIVATE_IMPORTS = [
  "alert-dialog > button/hold-to-confirm-button: DEFAULT_HOLD_DURATION_MS",
  "alert-dialog > button/hold-to-confirm-button: formatSeconds",
  "chat > audio-player/audio-player.examples: MELODY_PEAKS",
  "chat > audio-player/audio-player.examples: MELODY_SECONDS",
  "chat > audio-player/audio-player.examples: Melody",
  "chat > attachment/file-body: FileTile",
  "chat > link/linked-text: linkedText",
  "checkbox > field/field: FieldHelp",
  "combobox > field/field: FieldHelp",
  "combobox > select/select: renderSelectItems",
  "conversation-row > option/option-item-content: OptionSelectionMark",
  "currency-field > field/field: FieldAdornment",
  "date-picker > field/field: FieldHelp",
  "display-options > filter-bar/view-controls.demo: ViewControlsDemo",
  "email-message > link/linked-text: linkedText",
  "email-message > recipient-field/recipients: recipientName",
  "input > field/field: FieldAdornment",
  "message-preview > chat/chat-draft: ChatDraft",
  "multi-combobox > badge/badge-dot: BadgeDot",
  "multi-combobox > field/field: FieldHelp",
  "number-field > field/field: FieldAdornment",
  "number-field > field/field: FieldHelp",
  "page > conversation/conversation-outline: jumpToQuestion",
  "page > conversation/conversation-outline: renderConversationOutlineMenu",
  "page > filter-bar/view-controls.demo: DEMO_FIELDS",
  "radio-card > radio-group/radio-group: radioCircleClassName",
  "radio-group > field/field: FieldHelp",
  "recipient-field > select/select: renderSelectItems",
  "recipient-field > tooltip/tooltip: AnchoredTooltip",
  "search-field > field/field: FieldHelp",
  "search-field > filter-bar/view-controls.demo: DEMO_FIELDS",
  "select > field/field: FieldHelp",
  "sort-menu > filter-bar/view-controls.demo: ViewControlsDemo",
  "time-field > date-picker/date-segment: KitDateInput",
  "time-field > date-picker/date-segment: KitDateSegment",
  "time-field > field/field: FieldHelp",
  "toolbar > filter-bar/view-controls.demo: ViewControlsDemo",
  "view-toolbar > filter-bar/view-controls.demo: DEMO_FIELDS",
];

const COMPONENTS = resolve(SRC, "components");
const componentFolders = readdirSync(COMPONENTS, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name).sort();

/** Endings that CONTRIBUTING.md lists under "Files", such as `.examples.tsx`. */
function documentedEndings(contributing: string): Set<string> {
  const files = /^## Files\b[\s\S]*?(?=^## )/m.exec(contributing)?.[0] ?? "";
  return new Set([...files.matchAll(/<(?:name|part|slug|topic)>(\.[\w.]+)/g)].map((match) => match[1]!));
}

function undocumentedFiles(files: string[], endings: ReadonlySet<string>): string[] {
  return files.filter((file) => {
    const name = posix.basename(file), ending = name.slice(name.indexOf("."));
    // A test may name its topic: `table.keys.test.tsx`.
    return !endings.has(ending) && !(/\.test\.tsx?$/.test(ending) && endings.has(ending.slice(ending.lastIndexOf(".test."))));
  });
}

describe("Kit structure", () => {
  it("keeps src/lib, src/hooks and src/providers below the components", () => {
    expect(upwardImports(new Map([["lib/a.ts", 'import { Link } from "../components/link";'], ["hooks/b.ts", 'const load = () => import("../components/link");'], ["lib/c.ts", 'import type { Option } from "../components/option";']]))).toHaveLength(2);
    expect(upwardImports(kitSources), "Move the file into the component folder it needs, or the shared part into src/lib").toEqual([]);
  });

  it("has no files that import each other at run time", () => {
    const broken = new Map([["a.ts", 'import { b } from "./b";'], ["b.ts", 'export * from "./c";'], ["c.ts", 'import { a } from "./a";'], ["d.ts", 'import type { E } from "./e";'], ["e.ts", 'import { d } from "./d"; const later = () => import("./e");']]);
    expect(importCycles(broken)).toEqual([["a.ts", "b.ts", "c.ts"]]);
    expect(importCycles(kitSources), "Move what both files need into a third one").toEqual([]);
  });

  it("imports from another component folder only what its index.ts exports", () => {
    const broken = new Map([["components/a/a.tsx", 'import { B, hidden, type Shown } from "../b/b";'], ["components/b/index.ts", 'export { B } from "./b"; export * from "./types";'], ["components/b/b.tsx", "export const B = 1, hidden = 2;"], ["components/b/types.ts", "export interface Shown {}"]]);
    expect(privateImports(broken)).toEqual(["a > b/b: hidden"]);
    const actual = privateImports(kitSources);
    expect(actual.filter((entry) => !PRIVATE_IMPORTS.includes(entry)), "Put it in src/lib or export it from the folder that owns it").toEqual([]);
    expect(PRIVATE_IMPORTS.filter((entry) => !actual.includes(entry)), "No longer needed: remove it from PRIVATE_IMPORTS").toEqual([]);
  });

  it("lists every component folder once and in order in src/components/index.ts", () => {
    const lines = importsOf("components/index.ts", kitSources.get("components/index.ts")!).map(({ specifier }) => specifier.slice(2));
    // `providers` only holds the examples of src/providers.
    expect(componentFolders.filter((folder) => !existsSync(join(COMPONENTS, folder, "index.ts")))).toEqual(["providers"]);
    expect(lines).toEqual(componentFolders.filter((folder) => folder !== "providers"));
  });

  it("uses only file endings that CONTRIBUTING.md explains", () => {
    const endings = documentedEndings(readFileSync(resolve(SRC, "../CONTRIBUTING.md"), "utf8"));
    expect(undocumentedFiles(["a/a.tsx", "a/a.keys.test.tsx", "a/a.helpers.ts"], endings)).toEqual(["a/a.helpers.ts"]);
    const files = componentFolders.flatMap((folder) => readdirSync(join(COMPONENTS, folder), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => relative(COMPONENTS, join(entry.parentPath, entry.name)).replace(/\\/g, "/")));
    expect(undocumentedFiles(files, endings), "Use a documented ending, or explain the new one in CONTRIBUTING.md").toEqual([]);
  });
});

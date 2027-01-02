import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import ts from "typescript";

/**
 * Revido Kit must run in any React 19 app (Next, Vite, …). Only the optional
 * `src/next/` adapter may import Next.js, and nothing may reach into an app.
 */
const SRC = join(__dirname);
const FORBIDDEN = [
  { pattern: /from ["']next(\/[^"']*)?["']/, why: "Next.js (only src/next/ may import it)" },
  { pattern: /from ["']@\//, why: "an app path alias (@/…)" },
  { pattern: /from ["']@supabase\//, why: "Supabase (data access belongs to apps)" },
  { pattern: /from ["']@revido\/(?!kit(?:\/|["']))/, why: "a @revido workspace package (the Kit has no app dependencies)" },
  // Anchored to real import/export lines so usage examples in doc comments don't count.
  { pattern: /^\s*(?:import|export|\})[^\n]*from ["']@revido(?:-llc)?\/kit/m, why: "itself by package name (use a relative import)" },
];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

describe("Kit boundary", () => {
  it("keeps compose optional outside the core entry", () => {
    expect(boundaryViolations("index.ts", 'export { KitRenderer } from "./compose";')).not.toEqual([]);
  });
  it("rejects component imports selected by spec strings but allows the fixed lazy Editor", () => {
    expect(boundaryViolations("compose/renderer.tsx", 'const component = import(spec.type);')).not.toEqual([]);
    expect(boundaryViolations("compose/renderer.tsx", 'const Editor = lazy(() => import("../editor"));')).toEqual([]);
    for (const entry of ["editor", "composer", "reference-provider", "read-only"]) expect(boundaryViolations("compose/component-map.ts", `const Component = lazy(() => import("../editor/${entry}"));`)).toEqual([]);
    expect(boundaryViolations("compose/component-map.ts", 'const EditorAgent = lazy(() => import("../editor/agent-target"));')).not.toEqual([]);
  });
  it("rejects AI SDKs and network APIs while allowing text in generated documentation", () => {
    for (const source of ['import OpenAI from "openai";', 'import { generateText } from "ai";', 'import { model } from "@ai-sdk/openai";', 'import Anthropic from "@anthropic-ai/sdk";', 'fetch("/api");', 'globalThis.fetch("/api");', 'new XMLHttpRequest();', 'new WebSocket("wss://example.test");']) {
      expect(boundaryViolations("components/fixture.ts", source), source).not.toEqual([]);
    }
    expect(boundaryViolations("generated/manifest.ts", 'const example = "fetch( is forbidden";')).toEqual([]);
  });
  it("keeps the map entry optional and free of map packages", () => {
    for (const source of ['export { MapView } from "./map";', 'export * from "./map/index";']) expect(boundaryViolations("index.ts", source), source).not.toEqual([]);
    for (const source of ['import { MapView } from "../../map/map-view";', 'const Map = lazy(() => import("../../map"));']) expect(boundaryViolations("components/card/card.tsx", source), source).not.toEqual([]);
    for (const name of ["@googlemaps/js-api-loader", "@react-google-maps/api", "@vis.gl/react-google-maps"]) expect(boundaryViolations("map/map-view.tsx", `import { Loader } from "${name}";`), name).not.toEqual([]);
    expect(boundaryViolations("map/map-split.tsx", 'import { MapView } from "./map-view";')).toEqual([]);
    expect(boundaryViolations("generated/examples.ts", 'import * as mapView from "../map/map-view.examples";')).toEqual([]);
    expect(boundaryViolations("components/card/card.tsx", 'import { bitmap } from "../bitmap/map";')).toEqual([]);
  });
  it("has no AI SDK dependencies in the published package", () => {
    const pkg = JSON.parse(readFileSync(join(SRC, "../package.json"), "utf8"));
    expect(Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies }).filter((name) => AI_PACKAGE.test(name))).toEqual([]);
  });

  it("keeps the full manifest out of the agent and compose entries", () => {
    // It is over a megabyte; apps that want it import /manifest and pass it in.
    for (const entry of ["agent/index.ts", "agent/validate-command.ts", "compose/index.ts", "compose/editor-component-map.ts", "compose/validate-spec.ts"]) {
      expect(importPath(entry, "generated/manifest.ts"), entry).toBeUndefined();
    }
    for (const large of ["generated/manifest.ts", "generated/manifest.runtime.ts"]) expect(importPath("compose/adapters.ts", large), large).toBeUndefined();
    expect(importPath("agent/index.ts", "generated/manifest.runtime.ts")).toBeUndefined();
    // The walk does find what an entry reaches, and leaves types out.
    expect(importPath("manifest/index.ts", "generated/manifest.ts")).toEqual(["manifest/index.ts", "generated/manifest.ts"]);
    expect(importPath("agent/bridge.tsx", "generated/manifest.agent.ts")).toBeDefined();
    expect(importPath("compose/renderer.tsx", "generated/manifest.runtime.ts")).toBeDefined();
    expect(importPath("generated/manifest.agent.ts", "manifest/types.ts")).toBeUndefined();
  });

  // Every file is parsed, so each folder is a test of its own: together they need more than one test has on a busy computer.
  const sources = files(SRC).map((file) => relative(SRC, file).replaceAll("\\", "/"));
  const folders = [...new Set(sources.map((file) => file.includes("/") ? file.slice(0, file.indexOf("/")) : "."))];
  it.each(folders)("keeps the core framework-agnostic and app-independent: %s", (folder) => {
    const own = sources.filter((file) => folder === "." ? !file.includes("/") : file.startsWith(`${folder}/`));
    expect(own.length).toBeGreaterThan(0);
    expect(own.flatMap((file) => boundaryViolations(file, readFileSync(join(SRC, file), "utf8")))).toEqual([]);
  });
});

const isTypeOnly = (node: ts.ImportDeclaration | ts.ExportDeclaration): boolean => {
  if (ts.isExportDeclaration(node)) return node.isTypeOnly || Boolean(node.exportClause && ts.isNamedExports(node.exportClause) && node.exportClause.elements.length && node.exportClause.elements.every((item) => item.isTypeOnly));
  const clause = node.importClause;
  return Boolean(clause?.isTypeOnly || clause && !clause.name && clause.namedBindings && ts.isNamedImports(clause.namedBindings) && clause.namedBindings.elements.length && clause.namedBindings.elements.every((item) => item.isTypeOnly));
};
const staticImports = new Map<string, string[]>();
/** The files of src/ that a file loads with it: no types, and no `import()`. */
function importsOf(file: string): string[] {
  const known = staticImports.get(file);
  if (known) return known;
  const { statements } = ts.createSourceFile(file, readFileSync(join(SRC, file), "utf8"), ts.ScriptTarget.Latest);
  const found = statements.flatMap((node) => {
    if (!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node) || isTypeOnly(node)) return [];
    if (!node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier) || !node.moduleSpecifier.text.startsWith(".")) return [];
    const base = join(dirname(file), node.moduleSpecifier.text.replace(/\.js$/, "")).replaceAll("\\", "/");
    return [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].filter((path) => existsSync(join(SRC, path))).slice(0, 1);
  });
  staticImports.set(file, found);
  return found;
}
/** The shortest chain of static imports from one file to another, so a failure names the import to remove. */
function importPath(from: string, to: string): string[] | undefined {
  const seen = new Set([from]);
  const queue = [[from]];
  for (const path of queue) {
    if (path.at(-1) === to) return path;
    for (const next of importsOf(path.at(-1)!)) if (!seen.has(next)) { seen.add(next); queue.push([...path, next]); }
  }
  return undefined;
}

const MAP_PACKAGE = /^(?:@googlemaps\/|@react-google-maps\/|@vis\.gl\/|google-map|@mapbox\/|mapbox-gl|maplibre-gl|leaflet|react-leaflet)/;
/** The optional entry itself, seen from another folder of src/: `./map`, `../map/…`, never a file that is called map. */
const mapEntry = (file: string, specifier: string) => /^\.{1,2}\//.test(specifier) && /^map(?:\/|$)/.test(join(dirname(file), specifier).replace(/\\/g, "/"));
const AI_PACKAGE = /^(?:openai|ai|@anthropic-ai\/[^/]+|@ai-sdk\/[^/]+)(?:\/|$)/;

function boundaryViolations(file: string, source: string): string[] {
  const violations: string[] = [];
  for (const { pattern, why } of FORBIDDEN) {
    if (file.startsWith("next/") && why.startsWith("Next.js")) continue;
    // Recipes are public consumer files compiled against the packed entry points.
    if (file.endsWith(".recipe.tsx") && why.startsWith("itself")) continue;
    if (pattern.test(source)) violations.push(`${file} imports ${why}`);
  }
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = (node: ts.Node) => {
    const target = (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) ? node.moduleSpecifier : ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword ? node.arguments[0] : undefined;
    if (target && ts.isStringLiteral(target)) {
      if (MAP_PACKAGE.test(target.text)) violations.push(`${file} imports a map package (${target.text})`);
      if (!/^(?:map|generated)\//.test(file) && mapEntry(file, target.text)) violations.push(`${file} imports the optional map entry`);
    }
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier) && AI_PACKAGE.test(node.moduleSpecifier.text)) violations.push(`${file} imports an AI SDK (${node.moduleSpecifier.text})`);
    if (file === "index.ts" && (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier) && /^\.\/compose(?:\/|$)/.test(node.moduleSpecifier.text)) violations.push(`${file} imports the optional compose entry`);
    if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
      const expression = node.expression;
      const name = ts.isIdentifier(expression) ? expression.text : ts.isPropertyAccessExpression(expression) ? expression.name.text : "";
      if (["fetch", "XMLHttpRequest", "WebSocket"].includes(name)) violations.push(`${file} calls ${name}; inject app IO instead`);
      if (ts.isCallExpression(node) && (expression.kind === ts.SyntaxKind.ImportKeyword || name === "require")) {
        const arg = node.arguments?.[0];
        if (arg && ts.isStringLiteral(arg) && AI_PACKAGE.test(arg.text)) violations.push(`${file} imports an AI SDK (${arg.text})`);
        if (file.startsWith("compose/") && expression.kind === ts.SyntaxKind.ImportKeyword && (!arg || !ts.isStringLiteral(arg) || !/^\.\.\/editor(?:\/(?:index|editor|composer|reference-provider|read-only))?(?:\.js)?$/.test(arg.text))) violations.push(`${file} selects a component through a dynamic import; use the explicit component map`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
  return violations;
}

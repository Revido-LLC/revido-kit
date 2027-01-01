import { Linter } from "eslint";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import noKitRestyle from "../eslint/no-kit-restyle.js";

/**
 * The Kit's examples feed the generated docs and llms.txt that agents copy
 * from, so they must follow the same `revido-kit/no-kit-restyle` contract the
 * apps are linted with. Nothing here parses TypeScript with ESLint: each file
 * is transpiled to JSX with `typescript` and linted as plain module JS.
 */

const ROOT = join(__dirname);
const RULE = "revido-kit/no-kit-restyle";
// Examples import the Kit through relative paths, so every named relative
// import counts as Kit and findRestyle reports owned classes on any of them
// (COMPONENT_ALLOWANCES only loosens known names). That includes relatively
// imported docs helpers, which are held to the same contract.
const IMPORT_SOURCES = ["./*", "../*"];

/** Every name the Kit exports; a snippet tag outside it (an icon, an app component) is not Kit. */
const KIT_EXPORTS = new Set(Object.keys(await import("./components/index")));

const linter = new Linter();
const config = [
  {
    files: ["**/*.js", "**/*.jsx"],
    languageOptions: { ecmaVersion: "latest" as const, sourceType: "module" as const, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { "revido-kit": { rules: { "no-kit-restyle": noKitRestyle } } },
    rules: { [RULE]: ["error", { importSources: IMPORT_SOURCES }] },
  },
] as unknown as Linter.Config[];

function exampleFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "node_modules" ? [] : exampleFiles(path);
    return name.endsWith(".examples.tsx") ? [path] : [];
  });
}

function lint(source: string, label: string): string[] {
  return linter.verify(source, config, { filename: "example.jsx" }).map((m) => {
    const line = source.split("\n")[m.line - 1]?.trim() ?? "";
    return `${label} (transpiled line ${m.line}): ${m.message}\n    ${line}`;
  });
}

function transpile(source: string, fileName: string): string {
  return ts.transpileModule(source, {
    fileName,
    compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
  }).outputText;
}

type Controls = Record<string, { default: unknown }>;
interface ExamplesModule {
  meta: { component: string; samples?: Record<string, string>; controls?: Controls; playgroundCode?: (values: never) => string };
  examples: { name: string; code: string }[];
}

const MODULES = (import.meta as unknown as { glob: (pattern: string, options: { eager: true }) => Record<string, ExamplesModule> }).glob("./**/*.examples.tsx", { eager: true });

/**
 * The evaluated copyable strings of every examples module: each example's
 * `code` (computed ones included, e.g. `snippet(...)` or `${…}` templates) and
 * `samples`, and the `playgroundCode` output for the control defaults.
 */
function codeSnippets(): { file: string; name: string; code: string }[] {
  return Object.entries(MODULES).flatMap(([file, mod]) => {
    const out = mod.examples.map((example) => ({ file, name: example.name, code: example.code }));
    for (const [name, code] of Object.entries(mod.meta.samples ?? {})) out.push({ file, name: `${name} sample`, code });
    const { controls, playgroundCode } = mod.meta;
    if (playgroundCode) {
      const defaults = Object.fromEntries(Object.entries(controls ?? {}).map(([key, control]) => [key, control.default]));
      out.push({ file, name: "playground", code: playgroundCode(defaults as never) });
    }
    return out;
  });
}

/**
 * Snippets are not uniform: bare JSX, JSX mixed with statements, comments and
 * `…` placeholders, whole modules, or no JSX at all. So nothing is parsed as a
 * file. The TypeScript AST (tolerant of errors) finds every JSX opening element
 * and re-emits just `<Tag className=… />`, the only thing the rule reads. Each
 * element goes on its own line, after one import of every tag the Kit exports
 * (icons and app components are skipped) from "./kit" so the rule resolves them as Kit components exactly like a relative
 * import in an example. The snippet-relative line is mapped back for reports.
 */
function snippetElements(code: string): { line: number; tag: string; className: string }[] {
  const sf = ts.createSourceFile("snippet.tsx", code, ts.ScriptTarget.ESNext, true, ts.ScriptKind.TSX);
  const out: { line: number; tag: string; className: string }[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf);
      const attr = node.attributes.properties.find(
        (a): a is ts.JsxAttribute => ts.isJsxAttribute(a) && a.name.getText(sf) === "className" && a.initializer !== undefined);
      if (attr && KIT_EXPORTS.has(tag)) {
        out.push({ line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, tag, className: attr.initializer!.getText(sf) });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

function wrapSnippet(elements: { tag: string; className: string }[]): string {
  const tags = [...new Set(elements.map((e) => e.tag))];
  const body = elements.map((e) => `<${e.tag} className=${e.className} />;`);
  return [tags.length ? `import { ${tags.join(", ")} } from "./kit";` : "", ...body].join("\n");
}

describe("Kit examples follow the styling contract", () => {
  const files = exampleFiles(ROOT);

  it("finds the examples", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it("render functions restyle no Kit component", () => {
    const offenders = files.flatMap((file) => lint(transpile(readFileSync(file, "utf8"), file), relative(ROOT, file)));
    expect(offenders, "Use a Kit prop, restructure onto a plain wrapper, or add a reasoned eslint-disable").toEqual([]);
  }, 30_000);

  it("copyable code snippets restyle no Kit component", () => {
    const snippets = codeSnippets();
    // Guard against passing vacuously if the glob or extraction breaks.
    expect(Object.keys(MODULES).length).toBe(files.length);
    expect(snippets.length).toBeGreaterThan(400);
    const offenders = snippets.flatMap(({ file, name, code }) => {
      const elements = snippetElements(code);
      const source = wrapSnippet(elements);
      const first = source.startsWith("import") ? 2 : 1;
      return linter.verify(source, config, { filename: "snippet.jsx" }).map((m) => {
        const element = elements[m.line - first];
        return `${file} "${name}" (snippet line ${element?.line}): ${m.message}\n    <${element?.tag} className=${element?.className}>`;
      });
    });
    expect(offenders, "Fix the snippet text; never add a disable comment to a snippet").toEqual([]);
  }, 30_000);
});

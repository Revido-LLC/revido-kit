/// <reference types="node" />
/** The parts of `revido init` after the stylesheet: the lint rules, the provider and the check script. */
import { type Dirent, existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import type { Framework } from "./init";

export interface SetupStep {
  /** The file to write, with its new content; undefined when there is nothing to write. */
  edit?: { file: string; content: string; isNew: boolean };
  /** One line for the summary. */
  summary: string;
  /** What the person has to do by hand, when the file is too unusual to edit. */
  manual?: string;
}

const LINT_CONFIGS = ["js", "mjs", "cjs", "ts", "mts", "cts"].map((extension) => `eslint.config.${extension}`);
const LINT_IMPORT = 'import { kitEslint } from "@revido/kit/eslint";';
const PARSER_IMPORT = 'import tseslint from "typescript-eslint";';

/** The end of the string, comment or template that starts at `at`; `at` itself when none does. */
function skipText(code: string, at: number): number {
  const rest = code.slice(at);
  const found = /^(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\[\s\S])*`)/.exec(rest);
  return found ? at + found[0].length : at;
}

/** The bracket that closes the one at `open`, and where the last entry before it ends. */
function closing(code: string, open: number): { close: number; last: number } | undefined {
  let depth = 0;
  let last = open;
  for (let at = open; at < code.length; at += 1) {
    const end = skipText(code, at);
    if (end > at) {
      // A comment is not an entry.
      if (code[at] !== "/") last = end - 1;
      at = end - 1;
      continue;
    }
    const char = code[at]!;
    if ("([{".includes(char)) depth += 1;
    if (")]}".includes(char)) depth -= 1;
    if (depth === 0) return { close: at, last };
    if (/\S/.test(char)) last = at;
  }
  return undefined;
}

/** Adds an import below the last one at the top of a file. */
export function addImport(code: string, statement: string): string {
  const imports = [...code.matchAll(/^import\s(?:[^"';]*?from\s*)?["'][^"'\n]+["'];?[ \t]*(?:\r?\n|$)/gm)];
  const newline = code.includes("\r\n") ? "\r\n" : "\n";
  const last = imports.at(-1);
  if (last) {
    const end = last.index + last[0].length;
    return `${code.slice(0, end)}${last[0].endsWith("\n") ? "" : newline}${statement}${newline}${code.slice(end)}`;
  }
  const directive = /^\s*["']use (?:client|server)["'];?[ \t]*\r?\n/.exec(code)?.[0] ?? "";
  return `${directive}${statement}${newline}${code.slice(directive.length)}`;
}

/** Adds the Kit's rules at the end of a flat config; undefined when its shape is not one we know. */
export function addKitLint(code: string, entry: string): string | undefined {
  const LIST = /(?:(?:\w+\.)?(?:defineConfig|config)\(\s*\[?|\[)/.source;
  let start = new RegExp(`export\\s+default\\s+(${LIST})`).exec(code);
  const name = /export\s+default\s+(\w+)\s*;?\s*$/.exec(code)?.[1];
  if (!start && name) start = new RegExp(`(?:const|let)\\s+${name}\\b[^=]*=\\s*(${LIST})`).exec(code);
  if (!start) return undefined;
  const open = start.index + start[0].trimEnd().length - 1;
  const end = closing(code, open);
  if (!end) return undefined;
  const newline = code.includes("\r\n") ? "\r\n" : "\n";
  const isEmpty = end.last === open;
  const comma = isEmpty || code[end.last] === "," ? "" : ",";
  const head = `${code.slice(0, end.last + 1)}${comma}`;
  const between = code.slice(end.last + 1, end.close).trimEnd();
  return addImport(`${head}${between}${newline}  ${entry},${newline}${code.slice(end.close)}`, LINT_IMPORT);
}

function newLintConfig(entry: string): string {
  return `${LINT_IMPORT}
${PARSER_IMPORT}

export default [
  { ignores: ["**/.next/**", "**/dist/**", "**/build/**", "**/out/**", "**/coverage/**", "**/public/**"] },
  { files: ["**/*.{ts,tsx}"], languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } },
  ${entry},
];
`;
}

/** The ESLint config this folder uses: its own, or one above it up to the repository's root. */
function findLintConfig(cwd: string): string | undefined {
  for (let dir = cwd; ; dir = dirname(dir)) {
    const file = LINT_CONFIGS.find((name) => existsSync(join(dir, name)));
    if (file) return join(dir, file);
    if (existsSync(join(dir, ".git")) || dir === dirname(dir)) return undefined;
  }
}

export function lintStep(cwd: string, stylesheet: string): SetupStep {
  const entry = `...kitEslint({ tailwindEntry: ${JSON.stringify(stylesheet)} })`;
  const path = findLintConfig(cwd);
  if (!path) {
    const old = readdirSync(cwd).find((name) => name.startsWith(".eslintrc"));
    if (old) return { summary: "! ESLint rules: by hand", manual: `${old} is ESLint's old format. Move to eslint.config.mjs, then add ${LINT_IMPORT} and ${entry} to its list.` };
    return { edit: { file: "eslint.config.mjs", content: newLintConfig(entry), isNew: true }, summary: "+ eslint.config.mjs with the Kit's rules" };
  }
  const code = readFileSync(path, "utf8");
  const file = relative(cwd, path);
  if (code.includes("@revido/kit/eslint")) return { summary: `= ${file} already has the Kit's rules` };
  const content = dirname(path) === cwd && !/module\.exports/.test(code) ? addKitLint(code, entry) : undefined;
  if (!content) return { summary: "! ESLint rules: by hand", manual: `Add the Kit's rules to ${file}: ${LINT_IMPORT} and, at the end of its list, ${entry}.` };
  return { edit: { file, content, isNew: false }, summary: `+ the Kit's rules in ${file}` };
}

const SKIPPED = new Set(["node_modules", "dist", "build", "out", "coverage", "public"]);

/** Any code file of the app mentions the provider. */
function hasProvider(folder: string): boolean {
  let entries: Dirent[];
  try {
    entries = readdirSync(folder, { withFileTypes: true });
  } catch {
    return false;
  }
  return entries.some((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return !entry.name.startsWith(".") && !SKIPPED.has(entry.name) && hasProvider(path);
    if (!entry.isFile() || !/\.[jt]sx$/.test(entry.name)) return false;
    try {
      return /<(?:Next)?KitProvider\b/.test(readFileSync(path, "utf8"));
    } catch {
      return false;
    }
  });
}

const PROVIDERS = {
  next: { files: ["app/layout.tsx", "src/app/layout.tsx", "app/layout.jsx", "src/app/layout.jsx"], inside: /\{\s*children\s*\}(?!\s*[:)=])/g, name: "NextKitProvider", from: "@revido/kit/next" },
  vite: { files: ["src/main.tsx", "src/main.jsx", "src/index.tsx", "src/index.jsx"], inside: /<App\s*\/>/g, name: "KitProvider", from: "@revido/kit" },
} as const;

export function providerStep(cwd: string, framework: Framework): SetupStep {
  if (hasProvider(cwd)) return { summary: "= The app already has a KitProvider" };
  const { files, inside, name, from } = PROVIDERS[framework === "next" ? "next" : "vite"];
  const statement = `import { ${name} } from "${from}";`;
  const file = files.find((candidate) => existsSync(join(cwd, candidate)));
  const code = file ? readFileSync(join(cwd, file), "utf8") : "";
  const places = [...code.matchAll(inside)];
  if (!file || places.length !== 1) {
    return { summary: "! KitProvider: by hand", manual: `Put <${name}> around the whole app (${statement}).` };
  }
  const { index, 0: text } = places[0]!;
  const content = addImport(`${code.slice(0, index)}<${name}>${text}</${name}>${code.slice(index + text.length)}`, statement);
  return {
    edit: { file, content, isNew: false },
    summary: `+ <${name}> in ${file}`,
    ...(name === "KitProvider" ? { manual: "With a client router, give KitProvider its navigate function; without it, Kit links load the whole page." } : {}),
  };
}

export const CHECK_SCRIPT = "revido check";

export function scriptStep(cwd: string): SetupStep | undefined {
  const path = join(cwd, "package.json");
  if (!existsSync(path)) return undefined;
  const text = readFileSync(path, "utf8");
  let pkg: { scripts?: Record<string, string> };
  try {
    pkg = JSON.parse(text) as typeof pkg;
  } catch {
    return undefined;
  }
  if (Object.values(pkg.scripts ?? {}).some((script) => script.includes(CHECK_SCRIPT))) return { summary: "= A script already runs the check" };
  const indent = /^([ \t]+)"/m.exec(text)?.[1] ?? "  ";
  const content = `${JSON.stringify({ ...pkg, scripts: { ...pkg.scripts, "kit:check": CHECK_SCRIPT } }, null, indent)}${text.endsWith("\n") ? "\n" : ""}`;
  return { edit: { file: "package.json", content, isNew: false }, summary: '+ "kit:check" script' };
}

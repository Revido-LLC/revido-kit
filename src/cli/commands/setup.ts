/// <reference types="node" />
/** The parts of `revido init` after the stylesheet: the lint rules, the provider and the check script. */
import { type Dirent, existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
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

/** A comment, a string or a template at the place the search starts. */
const TEXT = /(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\[\s\S])*`)/y;
const REGEX = /\/(?:[^\\/[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y;

/**
 * The code with its comments as spaces, and with `strings` also what is in strings, templates and regular expressions,
 * so a search finds code only. Every offset stays the same.
 */
export function onlyCode(code: string, strings = false): string {
  let result = "";
  let previous = "";
  for (let at = 0; at < code.length; ) {
    TEXT.lastIndex = at;
    REGEX.lastIndex = at;
    // A slash after an operator or an opening bracket starts a regular expression; elsewhere it divides or closes a tag.
    const text = (TEXT.exec(code) ?? (previous === "" || "(,=:[!&|?;{".includes(previous) ? REGEX.exec(code) : null))?.[0];
    if (!text) {
      const char = code[at]!;
      result += char;
      if (/\S/.test(char)) previous = char;
      at += 1;
      continue;
    }
    const isComment = text.startsWith("//") || text.startsWith("/*");
    result += isComment ? text.replace(/[^\r\n]/g, " ") : strings ? text.replace(/[^\r\n]/g, "_") : text;
    if (!isComment) previous = '"';
    at += text.length;
  }
  return result;
}

/** The bracket that closes the one at `open`, and where the last entry before it ends. Takes code without comments and strings. */
function closing(code: string, open: number): { close: number; last: number } | undefined {
  let depth = 0;
  let last = open;
  for (let at = open; at < code.length; at += 1) {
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
  const plain = onlyCode(code);
  const outside = onlyCode(code, true);
  const imports = [...plain.matchAll(/^import\s(?:[^"';]*?from\s*)?["'][^"'\n]+["'];?[ \t]*(?:\r?\n|$)/gm)].filter(({ index }) => outside.startsWith("import", index));
  const newline = code.includes("\r\n") ? "\r\n" : "\n";
  const last = imports.at(-1);
  if (last) {
    const end = last.index + last[0].length;
    return `${code.slice(0, end)}${last[0].endsWith("\n") ? "" : newline}${statement}${newline}${code.slice(end)}`;
  }
  const directive = /^\s*["']use (?:client|server)["'];?[ \t]*\r?\n/.exec(plain)?.[0].length ?? 0;
  return `${code.slice(0, directive)}${statement}${newline}${code.slice(directive)}`;
}

/** Adds the Kit's rules at the end of a flat config; undefined when its shape is not one we know. */
export function addKitLint(code: string, entry: string): string | undefined {
  // A template inside a template is more than this reads.
  if (/\$\{[^}]*`/.test(code)) return undefined;
  const plain = onlyCode(code, true);
  const LIST = /(?:(?:\w+\.)?(?:defineConfig|config)\(\s*\[?|\[)/.source;
  let start = new RegExp(`export\\s+default\\s+(${LIST})`).exec(plain);
  const name = /export\s+default\s+(\w+)\s*;?\s*$/.exec(plain)?.[1];
  if (!start && name) start = new RegExp(`(?:const|let)\\s+${name}\\b[^=]*=\\s*(${LIST})`).exec(plain);
  if (!start) return undefined;
  const open = start.index + start[0].trimEnd().length - 1;
  const end = closing(plain, open);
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
  { files: ["**/*.{ts,tsx,js,jsx}"], languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } } },
  ${entry},
];
`;
}

/** Rules of ESLint itself that the Kit's preset sets. A second list replaces the first one. */
const SHARED_RULES = ["no-restricted-imports", "no-restricted-syntax"];

/** The ESLint config this folder uses: its own, or one above it up to the repository's root. */
function findLintConfig(cwd: string): string | undefined {
  for (let dir = cwd; ; dir = dirname(dir)) {
    const file = LINT_CONFIGS.find((name) => existsSync(join(dir, name)));
    if (file) return join(dir, file);
    if (existsSync(join(dir, ".git")) || dir === dirname(dir)) return undefined;
  }
}

export function lintStep(cwd: string, stylesheet: string): SetupStep {
  const path = findLintConfig(cwd);
  // The preset reads this path from the folder of the config.
  const entryPoint = relative(path ? dirname(path) : cwd, join(cwd, stylesheet)).split(sep).join("/");
  const entry = `...kitEslint({ tailwindEntry: ${JSON.stringify(entryPoint)} })`;
  if (!path) {
    const old = readdirSync(cwd).find((name) => name.startsWith(".eslintrc"));
    if (old) return { summary: "! ESLint rules: by hand", manual: `${old} is ESLint's old format. Move to eslint.config.mjs, then add ${LINT_IMPORT} and ${entry} to its list.` };
    return { edit: { file: "eslint.config.mjs", content: newLintConfig(entry), isNew: true }, summary: "+ eslint.config.mjs with the Kit's rules" };
  }
  const code = readFileSync(path, "utf8");
  const file = relative(cwd, path);
  if (code.includes("@revido/kit/eslint")) return { summary: `= ${file} already has the Kit's rules` };
  const own = SHARED_RULES.filter((rule) => onlyCode(code).includes(rule));
  if (own.length) {
    return {
      summary: "! ESLint rules: by hand",
      manual: `${file} has its own ${own.join(" and ")}, which the Kit uses too. ESLint keeps only the last list of a rule, so choose the place: ${LINT_IMPORT} and ${entry}, above your own rules to keep yours, or below them after adding yours to the Kit's list.`,
    };
  }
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

/** The attributes of an element, up to its closing bracket. */
const ATTRIBUTES = /(?:[^<>"'{}]|"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\})*/.source;

/** The opening tag of an element with children. Its attributes start with a space, so a long text without one is read once. */
const OPENING = `<[\\w.]*(?:\\s${ATTRIBUTES})?(?<!/)>`;

/** Where the provider goes around the whole app: only where nothing stands beside it, at any level, or that would be left outside. */
const PROVIDERS = {
  next: { files: ["app/layout.tsx", "src/app/layout.tsx", "app/layout.jsx", "src/app/layout.jsx"], inside: new RegExp(`(?<=<body\\b${ATTRIBUTES}>\\s*)\\{\\s*children\\s*\\}(?=\\s*</body>)`, "g"), name: "NextKitProvider", from: "@revido/kit/next" },
  vite: { files: ["src/main.tsx", "src/main.jsx", "src/index.tsx", "src/index.jsx"], inside: new RegExp(`(?<=[(,]\\s*(?:${OPENING}\\s*)*)<App\\s*/>(?=\\s*(?:</[\\w.]*>\\s*)*[),])`, "g"), name: "KitProvider", from: "@revido/kit" },
} as const;

export function providerStep(cwd: string, framework: Framework): SetupStep {
  if (hasProvider(cwd)) return { summary: "= The app already has a KitProvider" };
  const { files, inside, name, from } = PROVIDERS[framework === "next" ? "next" : "vite"];
  const statement = `import { ${name} } from "${from}";`;
  const file = files.find((candidate) => existsSync(join(cwd, candidate)));
  const code = file ? readFileSync(join(cwd, file), "utf8") : "";
  const places = [...onlyCode(code, true).matchAll(inside)];
  if (!file || places.length !== 1) {
    return { summary: "! KitProvider: by hand", manual: `Put <${name}> around everything in the app, also what stands beside the page, such as a header or a Toaster (${statement}).` };
  }
  const { index, 0: found } = places[0]!;
  const text = code.slice(index, index + found.length);
  const content = addImport(`${code.slice(0, index)}<${name}>${text}</${name}>${code.slice(index + text.length)}`, statement);
  return {
    edit: { file, content, isNew: false },
    summary: `+ <${name}> in ${file}`,
    ...(name === "KitProvider" ? { manual: "With a client router, give KitProvider its navigate function; without it, Kit links load the whole page." } : {}),
  };
}

export const CHECK_SCRIPT = "revido check";
const SCRIPT_NAME = "kit:check";

type Scripts = Record<string, string>;

/** `revido check` itself, and not a longer name or a comment about it. */
const CALLS_CHECK = /(?:^|[\s/&|;("'])(?:revido|@revido\/kit(?:@\S+)?) check(?![\w:-])/;
const callsScript = (script: string, name: string) => {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:\\b(?:npm|pnpm|yarn|bun)(?: run)?(?: -\\S+)*|\\b(?:run-s|run-p|npm-run-all|turbo)\\b[^&|;]*) ${escaped}(?![\\w:-])`).test(script);
};

/** The scripts that run when the app is built, with the ones they call by name. */
function buildRuns(scripts: Scripts, name = "build", seen = new Set<string>()): boolean {
  if (seen.has(name)) return false;
  seen.add(name);
  return [`pre${name}`, name].some((each) => {
    const script = scripts[each] ?? "";
    return CALLS_CHECK.test(script) || Object.keys(scripts).some((other) => other !== each && callsScript(script, other) && buildRuns(scripts, other, seen));
  });
}

/** The build stops when a screen does not follow the Kit. True as well for an app without a build script of its own. */
export function buildRunsCheck(cwd: string): boolean {
  try {
    const { scripts = {} } = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8")) as { scripts?: Scripts };
    return scripts.build === undefined || buildRuns(scripts);
  } catch {
    return true;
  }
}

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
  const scripts = pkg.scripts ?? {};
  const hasCheck = Object.values(scripts).some((script) => CALLS_CHECK.test(script));
  const isOwn = !hasCheck && scripts[SCRIPT_NAME] !== undefined;
  const gate = scripts.build !== undefined && !buildRuns(scripts) ? `${CHECK_SCRIPT} && ${scripts.build}` : undefined;
  if (gate === undefined && (hasCheck || isOwn)) return { summary: hasCheck ? "= The build already runs the check" : `= "${SCRIPT_NAME}" is a script of your own` };
  const addsScript = !hasCheck && !isOwn;
  const wanted = JSON.stringify({ ...pkg, scripts: { ...scripts, ...(gate ? { build: gate } : {}), ...(addsScript ? { [SCRIPT_NAME]: CHECK_SCRIPT } : {}) } });
  const newline = text.includes("\r\n") ? "\r\n" : "\n";
  const indent = /^([ \t]+)"/m.exec(text)?.[1] ?? "  ";
  // One new line after the last script, so the rest of the file stays as it is.
  const written = (name: string, script: string) => `${JSON.stringify(name)}: ${JSON.stringify(script)}`;
  const last = Object.entries(scripts).at(-1);
  let added = last && addsScript ? text.replace(written(...last), (line) => `${line},${newline}${indent}${indent}${written(SCRIPT_NAME, CHECK_SCRIPT)}`) : text;
  if (gate) added = added.replace(written("build", scripts.build!), () => written("build", gate));
  const content = isSame(added, wanted) ? added : `${JSON.stringify(JSON.parse(wanted), null, indent).replaceAll("\n", newline)}${text.endsWith("\n") ? newline : ""}`;
  return {
    edit: { file: "package.json", content, isNew: false },
    summary: [addsScript ? `+ "${SCRIPT_NAME}" script` : "", gate ? `+ the check in "build", so a screen that does not follow the Kit is not built` : ""].filter(Boolean).join(", "),
    ...(gate ? { manual: `The build runs "${CHECK_SCRIPT}" first, so ESLint and its plugins must be installed where you build, as TypeScript is. In an app that has screens already, run "npx @revido/kit check --save" once and commit kit-baseline.json: that accepts what is there today and stops new findings.` } : {}),
  };
}

function isSame(json: string, wanted: string): boolean {
  try {
    return JSON.stringify(JSON.parse(json)) === wanted;
  } catch {
    return false;
  }
}

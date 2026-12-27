/**
 * Builds the publishable package into dist/ (run by `prepack`):
 *
 *   pnpm --filter @revido/kit build:package
 *
 * 1. Regenerate tokens (CSS/JSON/email) from src/tokens.
 * 2. `tsc -p tsconfig.build.json` — one .js + .d.ts per source file, so
 *    per-file "use client" directives and next/font's shape survive.
 * 3. Rewrite extensionless relative imports to the real `.js` / `index.js`
 *    file (Node ESM and Vite SSR need fully specified paths).
 * 4. Copy the CSS entries and tokens.json.
 * 5. Verify the result — any problem fails the build.
 *
 * Consumers install dist/. kit:dev opts into src/ for HMR; pnpm swaps
 * in `publishConfig.exports` when packing.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { writeTokens } from "./build-tokens";

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(KIT, "src");
const DIST = join(KIT, "dist");

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const DIRECTIVE = /^\s*["']use client["'];?/;
const SPECIFIER = /((?:from|import)\s*\(?\s*["'])(\.{1,2}(?:\/[^"']*)?)(["'])/g;

export function rewriteSpecifiers(file: string, code: string): string {
  return code.replace(SPECIFIER, (match, open: string, spec: string, close: string) => {
    if (/\.(js|json|css)$/.test(spec)) return match;
    const base = resolve(dirname(file), spec);
    const isDts = file.endsWith(".d.ts");
    const candidates = isDts ? [`${base}.d.ts`, join(base, "index.d.ts")] : [`${base}.js`, join(base, "index.js")];
    const hit = candidates.find((c) => existsSync(c));
    if (!hit) throw new Error(`${relative(KIT, file)}: cannot resolve "${spec}"`);
    const target = hit === candidates[1] ? `${spec}/index.js` : `${spec}.js`;
    return `${open}${target}${close}`;
  });
}

function build() {
  rmSync(DIST, { recursive: true, force: true });
  writeTokens();
  execFileSync(join(KIT, "node_modules/.bin/tsc"), ["-p", "tsconfig.build.json"], { cwd: KIT, stdio: "inherit" });

  for (const file of walk(DIST).filter((f) => /\.(js|d\.ts)$/.test(f))) {
    writeFileSync(file, rewriteSpecifiers(file, readFileSync(file, "utf8")));
  }

  const css = join(DIST, "css");
  mkdirSync(css, { recursive: true });
  for (const [from, to] of [
    ["generated/tokens.css", "tokens.css"],
    ["generated/theme.css", "theme.css"],
    ["styles/base.css", "base.css"],
    ["styles/utilities.css", "utilities.css"],
    ["styles/fonts.css", "fonts.css"],
  ] as const) {
    copyFileSync(join(SRC, from), join(css, to));
  }
  // In dist/css everything sits side by side.
  writeFileSync(join(css, "index.css"), readFileSync(join(SRC, "styles/index.css"), "utf8").replaceAll("../generated/", "./"));
  copyFileSync(join(SRC, "generated/tokens.json"), join(DIST, "tokens.json"));
  for (const file of ["manifest.json", "registry.json", "r.json", "llms.txt", "llms-full.txt", "search-index.json"]) {
    copyFileSync(join(SRC, "generated", file), join(DIST, "generated", file));
  }
  cpSync(join(SRC, "generated/docs"), join(DIST, "generated/docs"), { recursive: true });
}

/**
 * The published type files an entry reaches that need `@types/google.maps`. Consumers do not install it, so one of
 * them would turn the entry's props into errors, or into `any` with `skipLibCheck`.
 */
export function googleTypesIn(dist: string, entry: string): string[] {
  const seen = new Set<string>();
  const found: string[] = [];
  const visit = (file: string) => {
    if (seen.has(file) || !existsSync(file)) return;
    seen.add(file);
    const types = readFileSync(file, "utf8");
    if (/<reference types="google\.maps"/.test(types) || /\bgoogle\.maps\b/.test(types.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ""))) found.push(relative(dist, file));
    for (const [, , spec] of types.matchAll(SPECIFIER)) visit(resolve(dirname(file), spec!.replace(/\.js$/, ".d.ts")));
  };
  visit(join(dist, entry));
  return found;
}

/** Files that only people and agents read: Markdown, text, the generated docs and their search index. */
const DOCS = /\.(md|txt)$|(^|\/)generated\/(docs\/|search-index\.json$)/;

/**
 * Files under `dir` that mention pdf.js's package anywhere but in comments and docs. It is large and scanners report it
 * as obfuscated code, so apps that preview PDFs install it themselves and hand it over with `setPdfLoader`.
 */
export function pdfPackageMentions(dir: string): string[] {
  return walk(dir).map((path) => relative(dir, path).replaceAll("\\", "/")).filter((file) => {
    if (DOCS.test(file) || /\.(woff2|test\.tsx?)$/.test(file)) return false;
    const text = readFileSync(join(dir, file), "utf8");
    if (!text.includes("pdfjs-dist")) return false;
    if (!/\.[jt]sx?$/.test(file)) return true;
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
    return ts.createPrinter({ removeComments: true }).printFile(source).includes("pdfjs-dist");
  });
}

/** Fields of a package.json, other than `devDependencies`, that mention pdf.js's package. */
export function pdfPackageFields(manifest: object): string[] {
  return Object.entries(manifest).filter(([key, value]) => key !== "devDependencies" && JSON.stringify(value).includes("pdfjs-dist")).map(([key]) => key);
}

/** Package scanners report code in very long lines as obfuscated. Returns what is over the limit. */
export function longLines(file: string, code: string): string[] {
  const limit = /^generated\/manifest(?:\.\w+)?\.js$/.test(file) ? 2_000 : 10_000;
  const longest = Math.max(...code.split("\n").map((line) => line.length));
  return longest > limit ? [`${file}: a line of ${longest} characters, more than ${limit}`] : [];
}

/** Every rule a consumer relies on; returns human-readable problems. */
export function verify(): string[] {
  const problems: string[] = [];
  const files = walk(DIST).map((f) => relative(DIST, f));

  for (const leaked of files.filter((f) => /\.test\.|\.map$/.test(f))) {
    problems.push(`dist must not contain ${leaked}`);
  }

  for (const js of files.filter((f) => f.endsWith(".js"))) {
    const out = readFileSync(join(DIST, js), "utf8");
    problems.push(...longLines(js, out));
    const srcPath = ["tsx", "ts"].map((ext) => join(SRC, js.replace(/\.js$/, `.${ext}`))).find((p) => existsSync(p));
    if (!srcPath) {
      problems.push(`${js} has no source file`);
      continue;
    }
    const wantsDirective = DIRECTIVE.test(readFileSync(srcPath, "utf8"));
    if (wantsDirective !== DIRECTIVE.test(out)) {
      problems.push(`${js}: "use client" ${wantsDirective ? "lost in the build" : "added by the build"}`);
    }
    for (const [, , spec] of out.matchAll(SPECIFIER)) {
      if (!spec!.endsWith(".js") && !/\.(json|css)$/.test(spec!)) problems.push(`${js}: unresolved import "${spec}"`);
      else if (!existsSync(resolve(DIST, dirname(js), spec!))) problems.push(`${js}: import "${spec}" points nowhere`);
    }
  }

  for (const entry of ["generated/examples.js", "generated/examples.d.ts", "generated/manifest.js", "generated/manifest.agent.js", "generated/manifest.runtime.js", "generated/manifest.versions.js", "generated/registry.json", "generated/docs/index.json", "generated/docs/button.md", "generated/r.json", "generated/llms.txt", "generated/llms-full.txt", "generated/search-index.json", "compose/index.js", "compose/index.d.ts", "compose/editor-component-map.js", "compose/editor-component-map.d.ts", "agent/index.js", "agent/index.d.ts", "editor/index.js", "editor/index.d.ts", "map/index.js", "map/index.d.ts", "editor/codec/from-markdown.js", "editor/codec/to-markdown.js"]) {
    if (!files.includes(entry)) problems.push(`optional entry is missing ${entry}`);
  }
  for (const barrel of ["index.js", "components/index.js", "components/amount/index.js", "components/amount/format-amount.js", "next/font.js", "editor/index.js", "map/index.js", "agent/index.js", "compose/index.js"]) {
    if (DIRECTIVE.test(readFileSync(join(DIST, barrel), "utf8"))) problems.push(`${barrel} must not be "use client"`);
  }
  for (const file of googleTypesIn(DIST, "map/index.d.ts")) problems.push(`${file} needs Google's types, which consumers of /map do not have`);
  for (const file of pdfPackageMentions(DIST)) problems.push(`${file} mentions pdfjs-dist; only comments and docs may`);
  for (const field of pdfPackageFields(JSON.parse(readFileSync(join(KIT, "package.json"), "utf8")) as object)) problems.push(`package.json: ${field} mentions pdfjs-dist; only devDependencies may`);
  for (const codec of files.filter((f) => f.startsWith("editor/codec/") && f.endsWith(".js"))) {
    if (DIRECTIVE.test(readFileSync(join(DIST, codec), "utf8"))) problems.push(`${codec} must be server-safe`);
  }
  const font = readFileSync(join(DIST, "next/font.js"), "utf8");
  if (!font.includes('import localFont from "next/font/local"')) problems.push("next/font.js lost its next/font/local default import");
  for (const [, path] of font.matchAll(/path: "([^"]+)"/g)) {
    if (!existsSync(resolve(DIST, "next", path!))) problems.push(`next/font.js: font file ${path} not found`);
  }
  for (const [, url] of readFileSync(join(DIST, "css/fonts.css"), "utf8").matchAll(/url\("([^"]+)"\)/g)) {
    if (!existsSync(resolve(DIST, "css", url!))) problems.push(`css/fonts.css: ${url} not found`);
  }
  return problems;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  build();
  const problems = verify();
  if (problems.length) {
    console.error(`[kit] package build failed:\n  - ${problems.join("\n  - ")}`);
    process.exit(1);
  }
  console.log(`[kit] dist ready: ${walk(DIST).length} files`);
}

import { readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { compile } from "tailwindcss";
import { beforeAll, describe, expect, it } from "vitest";

/**
 * Tailwind silently drops a class it can't resolve, so a typo'd or unwired token class
 * (e.g. `h-control-height-sm` before its `--spacing-*` alias existed) ships as "no height"
 * while every class-string test still passes. This guard compiles the Kit's real CSS entry
 * and fails on any utility class in the components that produces no CSS.
 */
const require = createRequire(import.meta.url);
const SRC = resolve(__dirname);
const ENTRY = join(SRC, "styles/index.css");

const THEMED_PREFIX =
  /^-?(h|w|size|min-h|min-w|max-h|max-w|p|px|py|ps|pe|pt|pb|m|mx|my|ms|me|mt|mb|gap|gap-x|gap-y|space-x|space-y|inset|inset-x|inset-y|top|bottom|start|end|z|rounded|rounded-[a-z]{1,2}|bg|text|border|border-[a-z]{1,2}|ring|ring-offset|outline|shadow|font|leading|tracking|duration|ease|delay|fill|stroke|divide|from|to|via|scroll-p[a-z]?|scroll-m[a-z]?|basis|columns|aspect|animate|blur|opacity|accent|caret|decoration)-[a-z][a-z0-9-]*(\/[0-9]+)?$/;

function files(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      // Generated output, token tables, email markup and the editor's CSS-property codec hold names, not classes.
      if (!["generated", "__snapshots__", "tokens", "email"].includes(name) && !p.endsWith(join("editor", "codec"))) files(p, out);
    } else if (/\.tsx?$/.test(name) && !/\.(test|spec|examples?)\.tsx?$/.test(name) && !name.endsWith(".d.ts")) out.push(p);
  }
  return out;
}

/** Utility-shaped tokens from string literals, with variants stripped. */
function candidates(source: string): Set<string> {
  const found = new Set<string>();
  for (const m of stripComments(source).matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
    // A literal given to a non-class attribute or parameter (data-slot="text-field", position = "bottom-center") is a name.
    const before = source.slice(0, m.index).slice(-40);
    // An object key ("font-size": [...] in the tailwind-merge config) is a name, not a class.
    if (/^\s*:/.test(source.slice(m.index! + m[0].length, m.index! + m[0].length + 3))) continue;
    if (/(?:data-[\w-]+|\b(?!className)\w+)\s*=\s*\{?\s*$/.test(before) && !/\bclassName\s*=\s*\{?\s*$/.test(before)) continue;
    for (const raw of (m[2] ?? "").split(/\s+/)) {
      if (!raw || raw.includes("${") || /[[\]()]/.test(raw)) continue;
      const base = raw.slice(raw.lastIndexOf(":") + 1).replace(/^!/, "");
      if (THEMED_PREFIX.test(base)) found.add(base);
    }
  }
  return found;
}

function statSafe(p: string): boolean {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}

/** A bare `@import "pkg"` resolves to the package's CSS (its `style` export, or index.css). */
function packageStylesheet(id: string, base: string): string {
  if (id.endsWith(".css")) return require.resolve(id, { paths: [base] });
  // Walk up from `base` to the package folder; packages often don't export ./package.json.
  let dir = base;
  while (!statSafe(join(dir, "node_modules", id, "package.json"))) {
    const up = dirname(dir);
    if (up === dir) throw new Error(`Cannot find package ${id}`);
    dir = up;
  }
  const pkgJson = join(dir, "node_modules", id, "package.json");
  const pkg = JSON.parse(readFileSync(pkgJson, "utf8"));
  const exp = pkg.exports?.["."];
  const style = (typeof exp === "object" && (exp.style ?? exp.import?.style)) || pkg.style || "index.css";
  return join(dirname(pkgJson), style);
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`])\/\/.*$/gm, (c, p) => p + " ".repeat(c.length - p.length));
}

let build: (candidates: string[]) => string;

beforeAll(async () => {
  // Compile the way a consuming app does: `@import "tailwindcss"; @import "@revido/kit/css";`.
  const compiler = await compile(`@import "tailwindcss";\n${readFileSync(ENTRY, "utf8")}`, {
    base: dirname(ENTRY),
    async loadStylesheet(id, base) {
      const path = id.startsWith(".") ? resolve(base, id) : packageStylesheet(id, base);
      return { path, base: dirname(path), content: readFileSync(path, "utf8") };
    },
    async loadModule(id, base) {
      const path = require.resolve(id, { paths: [base] });
      return { path, base: dirname(path), module: require(path) };
    },
  });
  build = (c) => compiler.build(c);
});

describe("every Kit utility class resolves to real CSS", () => {
  it("has no class that Tailwind drops silently", () => {
    // build() is cumulative: a known class grows the output, an unknown one adds nothing.
    let size = build([]).length;
    const seen = new Set<string>();
    const unknown: string[] = [];
    for (const file of files(SRC)) {
      for (const c of candidates(readFileSync(file, "utf8"))) {
        if (seen.has(c)) continue;
        seen.add(c);
        const next = build([c]).length;
        if (next === size) unknown.push(`${file.slice(SRC.length + 1)}: ${c}`);
        size = next;
      }
    }
    expect(unknown.sort()).toEqual([]);
    // One Tailwind build per class: a few seconds, and more on a busy machine.
  }, 60_000);

  it("never makes a browser style the whole page again for a small change", () => {
    // After `:has(…)`, a selector must end in a class or attribute. With `*` or a bare tag at the end, Chrome styles every
    // element (or every one with that tag) again whenever anything on the page changes that the `:has()` might ask about.
    // The same goes for `~ *` and `+ *` with an `:is()` or `:where()` around or before them: there, adding or removing any element is enough.
    const sibling = (selector: string) => /[+~]\s*\*\s*(?:[,)]|$)/.test(selector) && /:(?:is|where)\(/.test(selector);
    const slow = (selector: string) => {
      if (sibling(selector)) return true;
      let text = selector;
      for (let at = text.indexOf(":has("); at >= 0; at = text.indexOf(":has(")) {
        let depth = 0;
        let end = at + 4;
        do depth += text[end] === "(" ? 1 : text[end] === ")" ? -1 : 0; while (depth > 0 && ++end < text.length);
        text = `${text.slice(0, at)}§${text.slice(end + 1)}`;
      }
      const ends = (part: string) => /§.*[\s>+~][*a-z:][^\s>+~.#[§]*$/.test(part.trim());
      // From the inside out, each group becomes what it stands for: a `:has()`, a class, or nothing that narrows.
      for (let group = /\(([^()]*)\)/.exec(text); group; group = /\(([^()]*)\)/.exec(text)) {
        const parts = group[1]!.split(",");
        if (parts.some(ends)) return true;
        // `:not(.y)` says what an element is not, so it narrows nothing.
        const isNot = text.slice(0, group.index).endsWith(":not");
        const stands = group[1]!.includes("§") ? "§" : !isNot && parts.every((part) => /[.#[][^\s>+~]*$/.test(part.trim())) ? "._" : "";
        text = text.slice(0, group.index) + stands + text.slice(group.index + group[0].length);
      }
      return text.split(",").some(ends);
    };
    expect(["._:is(.row:has(a) *)", ".x:not(:has([y=\"1\"])) *", ".x>div:has(>.y)>p", ".x:has(a) > :first-child", ":is(.x:has(a), .y) *", ".x:has(a) :is(.y, p)", ".x:has(a) :not(.y)", ".x:has(a) > :not([hidden])"].map(slow)).toEqual(Array(8).fill(true));
    expect([".row:has(a *) ._", ".x:has(>p:last-child)+[data-y]", ".x:has(a), .y *", ".x:has(.y)", ".x:has(a) :is(.y, .z)", ":is(.x:has(a), .y *) .z", ".x:has(a) .y:not(:hover)"].map(slow)).toEqual([false, false, false, false, false, false, false]);

    expect(["._:is(:where(.peer):disabled ~ *)", ":is(.x, .y) > .z + *", ".x + *", ":where(.peer:disabled) ~ ._", ":where(._ > :not(:last-child))"].map(slow)).toEqual([true, true, false, false, false]);

    // Tailwind nests its rules; a selector is only whole with the ones around it.
    const flat = (css: string) => {
      const found: string[] = [];
      const around: string[] = [];
      for (const [, prelude, mark] of css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\\./g, "_").matchAll(/([^{};]*)([{};])/g)) {
        if (mark === "}") around.pop();
        if (mark !== "{") continue;
        const parent = around.at(-1) ?? "";
        const own = prelude!.trim();
        const scope = parent.includes(",") ? `:is(${parent})` : parent;
        const whole = own.startsWith("@") ? parent : !parent ? own : own.includes("&") ? own.replaceAll("&", scope) : `${scope} ${own}`;
        around.push(whole);
        if (!own.startsWith("@")) found.push(whole);
      }
      return found;
    };
    expect(flat(".a { @media x { &:has(b) { :is(& > *) { c: d } } } } .e { f: g }")).toEqual([".a", ".a:has(b)", ":is(.a:has(b) > *)", ".e"]);

    // Every word of the sources, comments too: an app's Tailwind reads those as well.
    const words = files(SRC).flatMap((file) => readFileSync(file, "utf8").split(/[\s"'`]+/));
    const selectors = flat(build([...new Set(words)]));
    expect(selectors.filter((selector) => selector.includes("conversation-row") && selector.includes(":has(")).length).toBeGreaterThan(1);
    expect(selectors.filter(slow)).toEqual([]);
  }, 60_000);

  it("only references CSS variables that the tokens define", () => {
    const defined = new Set(
      [readFileSync(join(SRC, "generated/tokens.css"), "utf8"), readFileSync(join(SRC, "generated/theme.css"), "utf8"), readFileSync(join(SRC, "styles/base.css"), "utf8"), readFileSync(join(SRC, "styles/utilities.css"), "utf8")]
        .flatMap((css) => [...css.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1])),
    );
    // React Aria sets these on overlays and disclosure panels at runtime.
    for (const v of ["--trigger-width", "--trigger-anchor-point", "--visual-viewport-height", "--page-height", "--disclosure-panel-height"]) defined.add(v);
    for (const m of readFileSync(require.resolve("tailwindcss/theme.css"), "utf8").matchAll(/(--[a-z0-9-]+)\s*:/gi)) defined.add(m[1]);
    // Component-scoped variables set at runtime: style={{ "--card-accent": … }} or [--x:…] arbitrary properties.
    for (const file of files(SRC)) {
      for (const m of readFileSync(file, "utf8").matchAll(/["'\[](--[a-z][a-z0-9-]*)["']?\s*[:\]]/g)) defined.add(m[1]);
    }
    const missing: string[] = [];
    for (const file of files(SRC)) {
      for (const m of stripComments(readFileSync(file, "utf8")).matchAll(/\((--[a-z][a-z0-9-]*)\)/g)) {
        if (!defined.has(m[1])) missing.push(`${file.slice(SRC.length + 1)}: ${m[1]}`);
      }
    }
    expect([...new Set(missing)].sort()).toEqual([]);
  });
});

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";
import pkg from "../package.json";
import { googleTypesIn, pdfPackageFields, pdfPackageMentions } from "../scripts/build-package";
import {
  COLOR_UTILS,
  PALETTE,
  SIZE_UTILS,
  VARIANT,
  designRestrictions,
  designRestrictionsWithoutScales,
  kitEslint,
  classifyClass,
  findRestyle,
  COMPONENT_ALLOWANCES,
  RESTYLE_HINTS,
  DEFAULT_KIT_SOURCES,
} from "../eslint/index.js";
import { SYNTAX_RULES } from "../eslint/restrictions.js";

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

type Target = string | { types: string; default: string };
const targetsOf = (t: Target) => (typeof t === "string" ? [t] : [t.types, t.default]);

/**
 * The workspace exports point at src/ (instant HMR for apps/web); pnpm swaps in
 * publishConfig.exports when packing. These stay in lockstep.
 */
describe("Kit package manifest", () => {
  const source = pkg.exports as Record<string, Target>;
  const published = pkg.publishConfig.exports as Record<string, Target>;

  it("publishes every workspace entry, including the installed-version hub", () => {
    expect(Object.keys(published).sort()).toEqual(Object.keys(source).sort());
  });
  it("exposes pure server contracts without routing through UI barrels", () => {
    for (const name of ["agent/validate-command", "compose/validate-spec", "compose/adapters"]) {
      expect(source[`./${name}`]).toBe(`./src/${name}.ts`);
      expect(published[`./${name}`]).toEqual({ types: `./dist/${name}.d.ts`, default: `./dist/${name}.js` });
    }
  });

  it("points published entries at dist/, fonts/, or eslint/, and workspace entries at files that exist", () => {
    for (const [key, target] of Object.entries(published)) {
      for (const path of targetsOf(target)) {
        expect(path, key).toMatch(/^\.\/(dist|fonts|eslint|skills)\/|^\.\/package\.json$/);
      }
    }
    for (const [key, target] of Object.entries(source)) {
      for (const path of targetsOf(target)) {
        if (!path.includes("*")) expect(existsSync(resolve(KIT, path)), key).toBe(true);
      }
    }
  });

  it("ships the same eslint entry in workspace and published exports", () => {
    expect(source["./eslint"]).toEqual({ types: "./eslint/index.d.ts", default: "./eslint/index.js" });
    expect(published["./eslint"]).toEqual(source["./eslint"]);
  });

  it("ships the import-free restrictions entry in both exports", () => {
    const entry = { types: "./eslint/restrictions.d.ts", default: "./eslint/restrictions.js" };
    expect(source["./eslint/restrictions"]).toEqual(entry);
    expect(published["./eslint/restrictions"]).toEqual(entry);
    expect(SYNTAX_RULES.map((rule) => rule.kind)).toEqual([
      "native-element", "radix-import", "adhoc-spinner", "inline-color-style",
    ]);
  });

  it("ships the import-free restyle entry in both exports", () => {
    const entry = { types: "./eslint/restyle.d.ts", default: "./eslint/restyle.js" };
    expect(source["./eslint/restyle"]).toEqual(entry);
    expect(published["./eslint/restyle"]).toEqual(entry);
  });

  it("ships built output, fonts, eslint and notices for public npm", () => {
    // CHANGELOG.md feeds the /design changelog page from the installed package.
    expect(pkg.files).toEqual(["dist", "fonts", "eslint", "skills", "CHANGELOG.md", "CHAT.md", "LOCALIZATION.md", "LICENSE", "THIRD_PARTY_NOTICES.md"]);
    expect(pkg.publishConfig.registry).toBe("https://registry.npmjs.org");
    expect(pkg.publishConfig.access).toBe("public");
    expect(pkg.name).toBe("@revido/kit");
    expect("private" in pkg).toBe(false);
  });

  it("pins React Aria exactly, so consumers never get two copies", () => {
    expect(pkg.dependencies["react-aria"]).toMatch(/^\d+\.\d+\.\d+$/);
    expect(pkg.dependencies["react-aria-components"]).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("ships the editor as an optional, exactly pinned subpath", () => {
    expect(source["./editor"]).toBe("./src/editor/index.ts");
    expect(published["./editor"]).toEqual({ types: "./dist/editor/index.d.ts", default: "./dist/editor/index.js" });
    const peers = pkg.peerDependencies as Record<string, string>;
    const optional = pkg.peerDependenciesMeta as Record<string, { optional: boolean }>;
    const dev = pkg.devDependencies as Record<string, string>;
    const tiptap = ["core", "react", "pm", "starter-kit", "suggestion", ...[
      "link", "mention", "placeholder", "image", "table", "table-row", "table-cell", "table-header",
      "task-list", "task-item", "highlight", "typography", "character-count", "bubble-menu",
    ].map((name) => `extension-${name}`)].map((name) => `@tiptap/${name}`);
    for (const dep of tiptap) {
      expect(peers[dep], dep).toBe("3.30.5");
      expect(optional[dep], dep).toEqual({ optional: true });
      expect(dev[dep], dep).toBe("3.30.5");
      expect(Object.keys(pkg.dependencies)).not.toContain(dep);
    }
  });

  it("ships maps as an optional subpath that needs no package and no Google types", () => {
    expect(source["./map"]).toBe("./src/map/index.ts");
    expect(published["./map"]).toEqual({ types: "./dist/map/index.d.ts", default: "./dist/map/index.js" });
    const installed = Object.keys({ ...pkg.dependencies, ...pkg.peerDependencies, ...pkg.peerDependenciesMeta });
    expect(installed.filter((name) => /google|maps?\b|leaflet|mapbox|maplibre|vis\.gl/i.test(name))).toEqual([]);
    expect(Object.keys(pkg.devDependencies)).toContain("@types/google.maps");
  });

  it("finds a published map type that would need Google's types, through every file it reaches", () => {
    const dist = mkdtempSync(join(tmpdir(), "kit-map-types-"));
    try {
      mkdirSync(join(dist, "map"));
      writeFileSync(join(dist, "map/index.d.ts"), 'export { MapView } from "./view.js";\n');
      writeFileSync(join(dist, "map/view.d.ts"), '/** Shows google.maps.Map to people. */\nimport type { Inner } from "../inner.js";\nexport declare function MapView(props: Inner): void;\n');
      writeFileSync(join(dist, "inner.d.ts"), "export type Inner = { zoom: number };\n");
      // Not reachable from the entry, so consumers never load it.
      writeFileSync(join(dist, "map/loader.d.ts"), '/// <reference types="google.maps" />\nexport declare const map: google.maps.Map;\n');
      expect(googleTypesIn(dist, "map/index.d.ts")).toEqual([]);
      writeFileSync(join(dist, "inner.d.ts"), "export type Inner = { map: google.maps.Map };\n");
      expect(googleTypesIn(dist, "map/index.d.ts")).toEqual(["inner.d.ts"]);
      writeFileSync(join(dist, "inner.d.ts"), '/// <reference types="google.maps" />\nexport type Inner = { zoom: number };\n');
      expect(googleTypesIn(dist, "map/index.d.ts")).toEqual(["inner.d.ts"]);
    } finally { rmSync(dist, { recursive: true, force: true }); }
  });

  it("leaves pdf.js to the apps that preview PDFs: only devDependencies, comments and docs mention it", () => {
    expect(pkg.devDependencies).toHaveProperty("pdfjs-dist");
    expect(pdfPackageFields(pkg)).toEqual([]);
    // dist holds what src compiles to; build:package runs the same check on dist itself, and smoke on the tarball.
    for (const dir of ["src", "eslint"]) expect(pdfPackageMentions(resolve(KIT, dir)), dir).toEqual([]);
  });

  it("finds pdf.js wherever a package manager or a scanner would", () => {
    expect(pdfPackageFields({
      dependencies: { "pdfjs-dist": "6" }, optionalDependencies: { "pdfjs-dist": "6" }, peerDependencies: { "pdfjs-dist": "6" },
      peerDependenciesMeta: { "pdfjs-dist": { optional: true } }, devDependencies: { "pdfjs-dist": "6" }, name: "x",
    })).toEqual(["dependencies", "optionalDependencies", "peerDependencies", "peerDependenciesMeta"]);
    const dist = mkdtempSync(join(tmpdir(), "kit-pdf-"));
    try {
      mkdirSync(join(dist, "generated/docs"), { recursive: true });
      const files = {
        "comment.js": '// needs pdfjs-dist\nexport const url = "https://x.test"; /* pdfjs-dist */\n',
        "comment.d.ts": "/** The `pdfjs-dist` module. */\nexport type A = 1;\n",
        "dynamic.js": 'export const load = () => import("pdfjs-dist");\n',
        "types.d.ts": 'export type Lib = typeof import("pdfjs-dist");\n',
        "url.js": 'export const at = "https://cdn.test/pdfjs-dist"; // cdn\n',
        "generated/manifest.json": '{"needs":"pdfjs-dist"}',
        "generated/docs/file-preview.md": "npm install pdfjs-dist",
        "generated/docs/index.json": '{"md":"pdfjs-dist"}',
        "generated/search-index.json": '["pdfjs-dist"]',
        "generated/llms-full.txt": "pdfjs-dist",
      };
      for (const [file, text] of Object.entries(files)) writeFileSync(join(dist, file), text);
      expect(pdfPackageMentions(dist).sort()).toEqual(["dynamic.js", "generated/manifest.json", "types.d.ts", "url.js"]);
    } finally { rmSync(dist, { recursive: true, force: true }); }
  });

  it("documents one loader: the code the smoke app builds with", () => {
    const loader = readFileSync(resolve(KIT, "smoke/shared/pdf-loader.ts"), "utf8").trim();
    for (const file of ["README.md", "skills/revido-kit/references/pdf.md", "src/components/file-preview/file-preview.guide.md", "playground/src/pdf-loader.ts", "site/src/features/catalog/pdf-loader.ts"]) {
      expect(readFileSync(resolve(KIT, file), "utf8"), file).toContain(loader);
    }
  });

  it("keeps the lint dependencies optional for apps that do not use ESLint", () => {
    for (const peer of ["eslint", "eslint-plugin-better-tailwindcss"] as const) {
      expect(pkg.peerDependencies[peer]).toMatch(/^\^/);
      expect(pkg.peerDependenciesMeta[peer]).toEqual({ optional: true });
      expect(pkg.peerDependencies[peer].split(" || ")).toContain(pkg.devDependencies[peer]);
    }
  });

  it("installs next to the ESLint and Motion versions a new app gets, and the ones before", () => {
    expect(pkg.peerDependencies.eslint.split(" || ")).toEqual(["^9", "^10"]);
    expect(pkg.peerDependencies.motion.split(" || ")).toEqual(["^14.14.0", "^15.0.0"]);
    // The unit tests run on the older version of each; the smoke test installs both.
    const fixture = (name: string) => JSON.parse(readFileSync(new URL(`../smoke/${name}/package.json`, import.meta.url), "utf8"));
    expect(pkg.devDependencies.eslint).toBe("^9");
    expect(fixture("next").devDependencies.eslint).toMatch(/^10\./);
    expect([fixture("next"), fixture("vite")].map((app) => app.dependencies.motion.split(".")[0]).sort()).toEqual(["14", "15"]);
  });

  it("has no workspace-only version ranges in what consumers install", () => {
    const ranges = { ...pkg.dependencies, ...pkg.peerDependencies };
    expect(Object.entries(ranges).filter(([, v]) => v.startsWith("workspace:"))).toEqual([]);
  });

  it("ships the revido-kit AI skill at ./skill with trigger-only CSO frontmatter", () => {
    expect(source["./skill"]).toBe("./skills/revido-kit/SKILL.md");
    expect(published["./skill"]).toBe("./skills/revido-kit/SKILL.md");
    const skillPath = resolve(KIT, "skills/revido-kit/SKILL.md");
    expect(existsSync(skillPath)).toBe(true);
    const content = readFileSync(skillPath, "utf8");
    expect(content.split("\n").length).toBeLessThanOrEqual(250);
    const frontmatter = content.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
    expect(frontmatter).toMatch(/^name:\s*revido-kit$/m);
    const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? "";
    expect(description.startsWith("Use when")).toBe(true);
    expect(description.length).toBeLessThanOrEqual(500);
  });
});

describe("kitEslint", () => {
  it("keeps the shared restriction data and building blocks available", () => {
    expect([VARIANT, PALETTE, COLOR_UTILS, SIZE_UTILS].every(Boolean)).toBe(true);
    expect(designRestrictions).toHaveLength(8);
    expect(designRestrictionsWithoutScales).toHaveLength(7);
    expect(designRestrictionsWithoutScales.every((rule) => !rule.message.includes("Raw scale step"))).toBe(true);
    expect(designRestrictions.some((rule) => rule.fix === "$1text-primary-text$2")).toBe(true);
  });

  it("includes only import and syntax restrictions without a Tailwind entry", () => {
    const base = kitEslint()[0]!;
    expect(kitEslint()).toHaveLength(1);
    expect(base.files).toEqual(["**/*.{ts,tsx,js,jsx}"]);
    expect(base.ignores).toEqual([]);
    expect(base.rules["no-restricted-imports"]).toBeDefined();
    expect(base.rules["no-restricted-syntax"]).toBeDefined();
    expect(base.rules["better-tailwindcss/no-restricted-classes"]).toBeUndefined();
  });

  it("configures Tailwind rules, chart scale exception, and consumer import hints", () => {
    const [base, charts] = kitEslint({
      files: ["src/**/*.tsx"],
      ignores: ["**/*.test.tsx"],
      allowRawScales: ["src/charts/**"],
      tailwindEntry: "src/app/globals.css",
      uiImportHint: "@client/kit",
    });
    expect(base!.files).toEqual(["src/**/*.tsx"]);
    expect(base!.ignores).toEqual(["**/*.test.tsx"]);
    expect(base!.settings).toEqual({ "better-tailwindcss": { entryPoint: "src/app/globals.css" } });
    expect(base!.rules["better-tailwindcss/no-restricted-classes"]).toEqual(["error", { restrict: designRestrictions }]);
    expect(base!.rules["better-tailwindcss/no-conflicting-classes"]).toBe("error");
    expect(JSON.stringify(base!.rules)).toContain("@client/kit");
    expect(charts!.files).toEqual(["src/charts/**"]);
    expect(charts!.rules["better-tailwindcss/no-restricted-classes"]).toEqual([
      "error",
      { restrict: designRestrictionsWithoutScales },
    ]);
  });

  describe("no-kit-restyle", () => {
    const DEFAULT_SOURCES = ["@revido/kit", "@revido/kit/next", "@revido-llc/kit", "@revido-llc/kit/next"];

    it("enables the rule as an error by default, with no strict entry", () => {
      const rules = kitEslint()[0]!.rules;
      expect(rules["revido-kit/no-kit-restyle"]).toEqual(["error", { importSources: DEFAULT_SOURCES, except: [] }]);
      expect(rules["revido-kit/no-kit-restyle-strict"]).toBeUndefined();
    });

    it("asks for gaps instead of margins, as an error unless the app says otherwise", () => {
      expect(kitEslint()[0]!.rules["revido-kit/no-margin"]).toBe("error");
      expect(kitEslint({ margins: "warn" })[0]!.rules["revido-kit/no-margin"]).toBe("warn");
    });

    it("asks for the Kit's own parts, except the ones the app keeps", () => {
      expect(kitEslint()[0]!.rules["revido-kit/no-own-part"]).toEqual(["error", { importSources: DEFAULT_SOURCES, except: [] }]);
      expect(kitEslint({ ownParts: "error", allowOwnParts: ["heading"] })[0]!.rules["revido-kit/no-own-part"]).toEqual(["error", { importSources: DEFAULT_SOURCES, except: ["heading"] }]);
      expect(kitEslint({ ownParts: "off" })[0]!.rules["revido-kit/no-own-part"]).toBe("off");
    });

    it("refuses parts that cannot work, unless the app says otherwise", () => {
      expect(kitEslint()[0]!.rules["revido-kit/no-misuse"]).toEqual(["error", { importSources: DEFAULT_SOURCES }]);
      expect(kitEslint({ misuse: "warn" })[0]!.rules["revido-kit/no-misuse"]).toEqual(["warn", { importSources: DEFAULT_SOURCES }]);
      expect(kitEslint({ misuse: "off" })[0]!.rules["revido-kit/no-misuse"]).toBe("off");
    });

    it("registers both rule names and re-exports the classifier", () => {
      const plugin = kitEslint()[0]!.plugins["revido-kit"] as { rules: Record<string, unknown> };
      expect(Object.keys(plugin.rules).sort()).toEqual(["no-cut-off-button", "no-kit-restyle", "no-kit-restyle-strict", "no-margin", "no-misuse", "no-own-part"]);
      expect(plugin.rules["no-kit-restyle"]).toBe(plugin.rules["no-kit-restyle-strict"]);
      expect([classifyClass, findRestyle, COMPONENT_ALLOWANCES, RESTYLE_HINTS].every(Boolean)).toBe(true);
      expect(DEFAULT_KIT_SOURCES).toEqual(DEFAULT_SOURCES);
    });

    it("splits strict components and appends extra import sources", () => {
      const sources = [...DEFAULT_SOURCES, "@/components/ui/card"];
      const rules = kitEslint({
        restyle: "error",
        strictRestyle: ["Card"],
        kitImportSources: ["@/components/ui/card"],
      })[0]!.rules;
      expect(rules["revido-kit/no-kit-restyle"]).toEqual(["error", { importSources: sources, except: ["Card"] }]);
      expect(rules["revido-kit/no-kit-restyle-strict"]).toEqual(["error", { importSources: sources, only: ["Card"] }]);
    });

    it("keeps strict components at error regardless of restyle severity", () => {
      const sources = DEFAULT_SOURCES;
      const rules = kitEslint({ strictRestyle: ["Card"] })[0]!.rules;
      expect(rules["revido-kit/no-kit-restyle"]).toEqual(["error", { importSources: sources, except: ["Card"] }]);
      expect(rules["revido-kit/no-kit-restyle-strict"]).toEqual(["error", { importSources: sources, only: ["Card"] }]);
    });

    it("turns off only the normal rule", () => {
      const rules = kitEslint({ restyle: "off", strictRestyle: ["Card"] })[0]!.rules;
      expect(rules["revido-kit/no-kit-restyle"]).toBe("off");
      expect(rules["revido-kit/no-kit-restyle-strict"]).toEqual([
        "error",
        { importSources: DEFAULT_SOURCES, only: ["Card"] },
      ]);
      expect(kitEslint({ restyle: "off" })[0]!.rules["revido-kit/no-kit-restyle-strict"]).toBeUndefined();
    });

    it("reports a restyled Kit component end to end", async () => {
      const eslint = new ESLint({
        overrideConfigFile: true,
        overrideConfig: [
          ...kitEslint({ files: ["**/*.jsx"] }),
          {
            languageOptions: {
              ecmaVersion: "latest",
              sourceType: "module",
              parserOptions: { ecmaFeatures: { jsx: true } },
            },
          },
        ],
      });
      const code = 'import { Label } from "@revido/kit";\nexport const x = <Label className="text-muted-foreground" />;\n';
      const [result] = await eslint.lintText(code, { filePath: "x.jsx" });
      const hits = result!.messages.filter((m) => m.ruleId === "revido-kit/no-kit-restyle");
      expect(hits).toHaveLength(1);
      expect(hits[0]!.severity).toBe(2);
    });

    it("reports strict components under their own rule, and every restyle as an error, end to end", async () => {
      const eslint = new ESLint({
        overrideConfigFile: true,
        overrideConfig: [
          ...kitEslint({ files: ["**/*.jsx"], strictRestyle: ["Card"] }),
          {
            languageOptions: {
              ecmaVersion: "latest",
              sourceType: "module",
              parserOptions: { ecmaFeatures: { jsx: true } },
            },
          },
        ],
      });
      const code =
        'import { Card, Label } from "@revido/kit";\nexport const x = <div><Card className="p-4" /><Label className="text-muted-foreground" /></div>;\n';
      const [result] = await eslint.lintText(code, { filePath: "x.jsx" });
      const msgs = result!.messages.filter((m) => m.ruleId?.startsWith("revido-kit/"));
      expect(msgs.map((m) => [m.ruleId, m.severity])).toEqual([
        ["revido-kit/no-kit-restyle-strict", 2],
        ["revido-kit/no-kit-restyle", 2],
      ]);
    });

    it("lets two kitEslint() blocks with overlapping files share the plugin", async () => {
      expect(kitEslint()[0]!.plugins["revido-kit"]).toBe(kitEslint({ restyle: "error" })[0]!.plugins["revido-kit"]);
      const eslint = new ESLint({
        overrideConfigFile: true,
        overrideConfig: [
          ...kitEslint({ files: ["**/*.jsx"] }),
          ...kitEslint({ files: ["**/*.jsx"], restyle: "error" }),
          {
            languageOptions: {
              ecmaVersion: "latest",
              sourceType: "module",
              parserOptions: { ecmaFeatures: { jsx: true } },
            },
          },
        ],
      });
      const code = 'import { Label } from "@revido/kit";\nexport const x = <Label className="text-muted-foreground" />;\n';
      const [result] = await eslint.lintText(code, { filePath: "x.jsx" });
      const hits = result!.messages.filter((m) => m.ruleId === "revido-kit/no-kit-restyle");
      expect(hits.map((m) => m.severity)).toEqual([2]);
    });
  });
});

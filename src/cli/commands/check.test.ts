import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BASELINE_FILE } from "../check/baseline";
import { runCli } from "../index";
import type { CheckResult } from "./check";

const KIT = resolve(import.meta.dirname, "../../..");
const temps: string[] = [];

// What is missing is installed with the package manager that runs the command; here that is always npm.
beforeEach(() => { vi.stubEnv("npm_config_user_agent", undefined); });
afterEach(() => {
  vi.unstubAllEnvs();
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** An app with the Kit, ESLint and a TypeScript parser installed. */
function app(files: Record<string, string>, packages = ["eslint", "@typescript-eslint/parser", "tailwindcss"]): string {
  const dir = mkdtempSync(join(tmpdir(), "revido-check-"));
  temps.push(dir);
  const link = (name: string, target: string) => {
    mkdirSync(dirname(join(dir, "node_modules", name)), { recursive: true });
    symlinkSync(target, join(dir, "node_modules", name));
  };
  link("@revido/kit", KIT);
  for (const name of packages) link(name, join(KIT, "node_modules", name));
  const all = { "package.json": '{ "name": "app", "dependencies": { "@revido/kit": "0.0.0", "vite": "6.0.0" } }\n', "src/index.css": '@import "tailwindcss";\n@import "@revido/kit/css";\n', ...files };
  for (const [file, content] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), content);
  }
  return dir;
}

async function check(dir: string, ...args: string[]): Promise<{ code: number; out: string; err: string }> {
  const out: string[] = [];
  const err: string[] = [];
  const code = await runCli(["check", "--cwd", dir, ...args], { out: (text) => out.push(text), err: (text) => err.push(text) });
  return { code, out: out.join("\n"), err: err.join("\n") };
}

const data = async (dir: string, ...args: string[]): Promise<CheckResult> => JSON.parse((await check(dir, "--json", ...args)).out) as CheckResult;

const MAIN = 'import { KitProvider } from "@revido/kit";\nexport const Main = () => <KitProvider><div /></KitProvider>;\n';
const GOOD = 'import { Button } from "@revido/kit";\nexport const Good = () => <div className="flex gap-2"><Button>Save</Button></div>;\n';
const BAD = 'export const Bad = () => (\n  <div className="mt-4 bg-red-500">\n    <button className="w-[13px]">Save</button>\n  </div>\n);\n';

describe("check", { timeout: 60_000 }, () => {
  it("passes an app that uses the Kit, and says what is missing in the setup", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/good.tsx": GOOD });
    const { code, out } = await check(dir);
    expect(out).toContain("Score 100 of 100");
    expect(out).toContain("Your ESLint config does not load the Kit's rules");
    expect(out).not.toContain("No KitProvider");
    expect(code).toBe(0);
  });

  it("lists each finding with its place and what to do", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/bad.tsx": BAD });
    const { code, out } = await check(dir);
    expect(code).toBe(1);
    expect(out).toContain("src/bad.tsx:3:5  native-element");
    expect(out).toMatch(/src\/bad\.tsx:2:\d+ {2}margin/);
    expect(out).toMatch(/src\/bad\.tsx:2:\d+ {2}palette-color/);
    expect(out).toMatch(/src\/bad\.tsx:3:\d+ {2}arbitrary-size/);
    // Two of the four elements in the app have a finding.
    expect(out).toContain("Score 50 of 100: 4 elements in 2 files, 4 findings.");
  });

  it("lets the baseline only get smaller", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/bad.tsx": BAD });
    expect((await check(dir, "--save")).code).toBe(0);
    const saved = readFileSync(join(dir, BASELINE_FILE), "utf8");
    expect((await check(dir)).code).toBe(0);

    writeFileSync(join(dir, "src/bad.tsx"), BAD.replace("</button>", '</button><b className="mb-2" />'));
    const worse = await check(dir);
    expect(worse.code).toBe(1);
    expect(worse.out).toContain("src/bad.tsx  margin  2 found, 1 allowed");
    const refused = await check(dir, "--save");
    expect(refused.code).toBe(1);
    expect(refused.err).toContain("can only get smaller");
    expect(readFileSync(join(dir, BASELINE_FILE), "utf8")).toBe(saved);

    writeFileSync(join(dir, "src/bad.tsx"), BAD.replace("mt-4 ", ""));
    expect((await check(dir)).out).toContain("1 fewer than the baseline");
    expect((await check(dir, "--save")).code).toBe(0);
    writeFileSync(join(dir, "src/bad.tsx"), BAD);
    expect((await check(dir)).code).toBe(1);
  });

  it("takes in once what a stricter rule finds, and then only gets smaller again", async () => {
    const unnamed = 'import { Switch } from "@revido/kit";\nexport const A = () => <Switch />;\n';
    const dir = app({ "src/main.tsx": MAIN, "src/a.tsx": 'import { Switch } from "@revido/kit";\nexport const A = () => <Switch>Send</Switch>;\n' });
    await check(dir, "--save");
    const path = join(dir, BASELINE_FILE);
    const saved = JSON.parse(readFileSync(path, "utf8")) as { kit: string };
    writeFileSync(join(dir, "src/a.tsx"), unnamed);
    expect((await check(dir)).code).toBe(1);
    writeFileSync(path, JSON.stringify({ ...saved, kit: "0.45.0" }));
    const first = await check(dir);
    expect(first.code).toBe(0);
    expect(first.out).toContain("New or stricter rules since the baseline was saved: missing-name, with 1 finding.");
    expect((await check(dir, "--save")).code).toBe(0);
    writeFileSync(join(dir, "src/a.tsx"), unnamed.replace("<Switch />", "<><Switch /><Switch /></>"));
    expect((await check(dir)).code).toBe(1);
    expect((await check(dir, "--save")).err).toContain("can only get smaller");
  });

  it("does not mind a moved file", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/bad.tsx": BAD });
    await check(dir, "--save");
    renameSync(join(dir, "src/bad.tsx"), join(dir, "src/moved.tsx"));
    expect((await check(dir)).code).toBe(0);
  });

  it("starts a rule that is new in this Kit with what is there today", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/bad.tsx": BAD });
    await check(dir, "--save");
    const path = join(dir, BASELINE_FILE);
    const saved = JSON.parse(readFileSync(path, "utf8"));
    delete saved.files["src/bad.tsx"].margin;
    writeFileSync(path, JSON.stringify({ ...saved, rules: saved.rules.filter((rule: string) => rule !== "margin") }));
    // An update of the Kit does not turn an app's check red.
    const updated = await check(dir);
    expect(updated.code).toBe(0);
    expect(updated.out).toContain("New or stricter rules since the baseline was saved: margin, with 1 finding.");
    expect((await check(dir, "--save")).code).toBe(0);
    expect(JSON.parse(readFileSync(path, "utf8")).files["src/bad.tsx"].margin).toBe(1);
    writeFileSync(join(dir, "src/worse.tsx"), BAD);
    expect((await check(dir)).code).toBe(1);
  });

  it("checks only the files it is given, and refuses to save those", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/good.tsx": GOOD, "src/bad.tsx": BAD });
    expect((await check(dir, "src/good.tsx")).code).toBe(0);
    expect((await data(dir, "src/bad.tsx")).files).toBe(1);
    expect((await check(dir, "src/bad.tsx", "--save")).err).toContain("needs the whole app");
    expect((await check(dir, "src/none.tsx")).err).toContain("does not exist");
    expect(existsSync(join(dir, BASELINE_FILE))).toBe(false);
  });

  it("follows the app's own config: its files, and the rules it turned off", async () => {
    const config = `import parser from "@typescript-eslint/parser";
import { kitEslint } from "@revido/kit/eslint";
export default [
  { files: ["**/*.tsx"], languageOptions: { parser } },
  ...kitEslint({ files: ["src/**/*.tsx"], ignores: ["src/old/**"], tailwindEntry: "src/index.css", margins: "off" }),
  { rules: { "no-console": "error", "no-restricted-syntax": ["error", { selector: "DebuggerStatement", message: "No debugger." }] } },
];
`;
    const dir = app({ "eslint.config.mjs": config, "src/main.tsx": MAIN, "src/bad.tsx": `${BAD}console.log(1);\n`, "src/old/bad.tsx": BAD });
    const result = await data(dir);
    expect(new Set(result.findings.map(({ file }) => file))).toEqual(new Set(["src/bad.tsx"]));
    expect(result.findings.map(({ rule }) => rule).sort()).toEqual(["arbitrary-size", "palette-color"]);
    expect(result.setup.join("\n")).toContain("native-element, own-spinner, inline-color, margin");
  });

  it("finds parts written again, and leaves out the ones the app keeps", async () => {
    const own = 'import { Check } from "lucide-react";\nexport const Own = () => <div><h2 className="text-lg">Team</h2><Check className="size-4" /></div>;\n';
    const config = (options: string) => `import parser from "@typescript-eslint/parser";\nimport { kitEslint } from "@revido/kit/eslint";\nexport default [{ files: ["**/*.tsx"], languageOptions: { parser } }, ...kitEslint({ tailwindEntry: "src/index.css"${options} })];\n`;
    const all = await data(app({ "eslint.config.mjs": config(""), "src/main.tsx": MAIN, "src/own.tsx": own }));
    expect(all.findings.map(({ rule }) => rule).sort()).toEqual(["own-heading", "own-icon-size"]);
    expect(all.setup).toEqual([]);
    const some = await data(app({ "eslint.config.mjs": config(', allowOwnParts: ["icon-size"]'), "src/main.tsx": MAIN, "src/own.tsx": own }));
    expect(some.findings.map(({ rule }) => rule)).toEqual(["own-heading"]);
    expect(some.setup.join("\n")).toMatch(/: own-icon-size\.$/);
  });

  it("asks for the reason of an exception, and leaves the findings that ESLint was told to accept", async () => {
    const line = "export const A = () => <button />;\n";
    const comment = "// eslint-disable-next-line no-restricted-syntax";
    const config = 'import parser from "@typescript-eslint/parser";\nimport { kitEslint } from "@revido/kit/eslint";\nexport default [{ files: ["**/*.tsx"], languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } } }, ...kitEslint()];\n';
    const dir = app({ "eslint.config.mjs": config, "src/main.tsx": MAIN, "src/a.tsx": `${comment}\n${line}`, "src/b.tsx": `${comment} -- the bare element is the point here\n${line}` });
    const found = await data(dir);
    expect(found.findings.map(({ file, rule }) => `${file} ${rule}`)).toEqual(["src/a.tsx silent-exception"]);
    expect(found.findings[0]!.message).toMatch(/^No reason: .* It says: /);
    expect(found).toMatchObject({ excused: 1, passed: false });
    expect(found.setup.join("\n")).not.toContain("silent-exception");
  });

  it("says when the build does not run it", async () => {
    const scripts = (build: string) => JSON.stringify({ name: "app", dependencies: { "@revido/kit": "0.0.0" }, scripts: { build } });
    expect((await data(app({ "package.json": scripts("vite build"), "src/main.tsx": MAIN }))).setup.join("\n")).toContain("The build does not run this check");
    expect((await data(app({ "package.json": scripts("revido check && vite build"), "src/main.tsx": MAIN }))).setup.join("\n")).not.toContain("The build does not run");
  });

  it("counts findings that a comment allows, and fails on a file it cannot read", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/a.tsx": '// eslint-disable-next-line no-restricted-syntax -- the bare element is the point here\nexport const A = () => <button />;\n' });
    expect((await data(dir)).excused).toBe(1);
    writeFileSync(join(dir, "src/broken.tsx"), "export const = <;\n");
    const broken = await check(dir);
    expect(broken.code).toBe(1);
    expect(broken.err).toContain("src/broken.tsx:1");
  });

  it("passes files without components, and files the app leaves out", async () => {
    const config = 'import parser from "@typescript-eslint/parser";\nimport { kitEslint } from "@revido/kit/eslint";\nexport default [{ files: ["**/*.ts*"], languageOptions: { parser } }, ...kitEslint({ ignores: ["src/old/**"] })];\n';
    const dir = app({ "src/main.tsx": MAIN, "src/use-it.ts": "export const x = 1;\n", "src/bad.test.tsx": BAD, "src/old/bad.tsx": BAD, "eslint.config.mjs": config });
    for (const file of ["src/use-it.ts", "src/bad.test.tsx", "src/old/bad.tsx", "src/index.css"]) {
      const { code, out } = await check(dir, file);
      expect(out, file).toContain("nothing to check");
      expect(out, file).not.toContain("does not load");
      expect(code, file).toBe(0);
    }
  });

  it("finds the same before and after init", async () => {
    const dir = app({ "src/main.jsx": MAIN, "src/bad.jsx": BAD, "src/bad.test.jsx": BAD, "e2e/helper.tsx": BAD, "node_modules/typescript-eslint/package.json": '{ "type": "module", "exports": "./index.js" }', "node_modules/typescript-eslint/index.js": `import { createRequire } from "node:module";\nexport default { parser: createRequire(${JSON.stringify(join(KIT, "package.json"))})("@typescript-eslint/parser") };\n` });
    expect((await check(dir, "--save")).code).toBe(0);
    expect(await runCli(["init", "--yes", "--cwd", dir], { out: () => {}, err: () => {} })).toBe(0);
    const after = await check(dir);
    expect(after.err).toBe("");
    expect(after.out).toContain("4 findings");
    expect(after.out).not.toContain("does not load");
    expect(after.code).toBe(0);
  });

  it("says which ESLint it needs", async () => {
    const dir = app({ "src/main.tsx": MAIN, "node_modules/eslint/package.json": '{ "name": "eslint", "main": "index.js" }', "node_modules/eslint/index.js": 'exports.ESLint = class { static version = "8.57.1"; };\n' }, []);
    expect((await check(dir)).err).toContain("needs ESLint 9 or 10; this app has 8.57.1");
  });

  it("says what to install", async () => {
    const withoutEslint = app({ "src/main.tsx": MAIN, "pnpm-lock.yaml": "" }, []);
    expect((await check(withoutEslint)).err).toContain("pnpm add -D eslint eslint-plugin-better-tailwindcss typescript-eslint");
    const withoutParser = app({ "src/main.tsx": MAIN }, ["eslint", "tailwindcss"]);
    expect((await check(withoutParser)).err).toContain("npm install -D typescript-eslint");
  });

  it("says which package the app's ESLint config misses", async () => {
    const dir = app({ "src/main.tsx": MAIN, "eslint.config.mjs": 'import tseslint from "typescript-eslint";\nexport default [{ languageOptions: { parser: tseslint.parser } }];\n' });
    expect((await check(dir)).err).toContain("Your ESLint config needs typescript-eslint. Install it: npm install -D typescript-eslint");
  });

  it("refuses a damaged baseline instead of starting over", async () => {
    const dir = app({ "src/main.tsx": MAIN, [BASELINE_FILE]: "{" });
    expect((await check(dir, "--save")).err).toContain("Restore it from git");
    expect(readFileSync(join(dir, BASELINE_FILE), "utf8")).toBe("{");
  });
});

describe("upgrade", { timeout: 60_000 }, () => {
  async function upgrade(dir: string, ...args: string[]): Promise<{ code: number; out: string; err: string }> {
    const out: string[] = [];
    const err: string[] = [];
    const code = await runCli(["upgrade", "--cwd", dir, ...args], { out: (text) => out.push(text), err: (text) => err.push(text) });
    return { code, out: out.join("\n"), err: err.join("\n") };
  }
  const OLD = `import { Button, Card, Tooltip } from "@revido-llc/kit";
import { Trash2 } from "lucide-react";
export const Old = ({ rows }: { rows: string[] }) => (
  <Card>
    <div className="w-[320px] pt-[13px]">
      <Tooltip content="Delete"><Button className="rounded-full order-1"><Trash2 className="size-4" /></Button></Tooltip>
      <h2 className="text-lg text-primary">{rows.length}</h2>
    </div>
  </Card>
);
`;
  const NEW = `import { Button, Card, Tooltip, Icon } from "@revido/kit";
import { Trash2 } from "lucide-react";
export const Old = ({ rows }: { rows: string[] }) => (
  <Card>
    <div className="w-80 pt-[13px]">
      <Tooltip content="Delete"><Button shape="pill" className="order-1" aria-label="Delete"><Icon as={Trash2} size="md" tone="inherit" /></Button></Tooltip>
      <h2 className="text-lg text-primary-text">{rows.length}</h2>
    </div>
  </Card>
);
`;

  it("repairs what has one answer, and counts the rest for a person", async () => {
    const dir = app({ "src/main.tsx": MAIN, "src/old.tsx": OLD });
    const preview = await upgrade(dir, "--dry-run");
    expect(preview.out).toContain("Would repair 5 places in 1 file(s):");
    expect(readFileSync(join(dir, "src/old.tsx"), "utf8")).toBe(OLD);

    const { code, out, err } = await upgrade(dir);
    expect(err).toBe("");
    expect(code).toBe(0);
    expect(readFileSync(join(dir, "src/old.tsx"), "utf8")).toBe(NEW);
    expect(out).toContain("Repaired 5 places in 1 file(s):");
    expect(out).toContain("Left for you: 2 places that need words or a choice: arbitrary-size 1, own-heading 1.");
    expect(out).toContain("keep today's and stop new ones: `revido check --save`");
    expect(out).toContain("npx eslint . --suppress-rule revido-kit/no-own-part --suppress-rule better-tailwindcss/no-restricted-classes`");
    expect((await upgrade(dir)).out).toContain("Nothing the Kit's rules can repair by themselves.");
  });

  it("leaves alone what the app turned off or allows with a comment", async () => {
    const config = 'import parser from "@typescript-eslint/parser";\nimport { kitEslint } from "@revido/kit/eslint";\nexport default [{ files: ["**/*.tsx"], languageOptions: { parser } }, ...kitEslint({ tailwindEntry: "src/index.css", ownParts: "off", restyle: "off" }), { files: ["src/legacy/**"], rules: { "better-tailwindcss/no-restricted-classes": "off" } }];\n';
    const file = '/* eslint-disable better-tailwindcss/no-restricted-classes -- measured */\nimport { Button, Tooltip } from "@revido/kit";\nimport { Trash2 } from "lucide-react";\nexport const A = () => (\n  <div className="w-[320px]">\n    {/* eslint-disable-next-line revido-kit/no-misuse -- named elsewhere */}\n    <Tooltip content="Delete"><Button className="rounded-full"><Trash2 className="size-4" /></Button></Tooltip>\n  </div>\n);\n';
    const dir = app({ "eslint.config.mjs": config, "src/main.tsx": MAIN, "src/a.tsx": file, "src/legacy/b.tsx": 'export const B = () => <div className="w-[320px]" />;\n' });
    expect((await upgrade(dir)).out).toContain("Nothing the Kit's rules can repair by themselves.");
    expect(readFileSync(join(dir, "src/a.tsx"), "utf8")).toBe(file);
  });

  it("still rewrites import paths without ESLint, and says what it skipped", async () => {
    const dir = app({ "src/old.tsx": OLD }, []);
    const { code, out, err } = await upgrade(dir);
    expect(code).toBe(0);
    expect(out).toContain("Rewrote 1 file(s):");
    expect(err).toContain("Only the import paths were looked at. The check uses ESLint. Install it:");
    expect(readFileSync(join(dir, "src/old.tsx"), "utf8")).toContain('from "@revido/kit"');
  });
});

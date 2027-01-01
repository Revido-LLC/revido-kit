import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pathToFileURL } from "node:url";
import { registryCandidates } from "./commands/add-recipe";
import { isEntry, runCli } from "./index";
import { countKitCssImports, ensureKitCssImport, ensureTailwindImport } from "./commands/init";
import { rewriteSpecifier } from "./commands/upgrade";
import { createIO, type CliIO } from "./io";

const temps: string[] = [];

function tempDir(prefix = "revido-cli-"): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  temps.push(dir);
  return dir;
}

// `pnpm test` names pnpm here, `npx vitest` npm.
beforeEach(() => { vi.stubEnv("npm_config_user_agent", undefined); });
afterEach(() => {
  vi.unstubAllEnvs();
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});

interface Captured {
  overrides: Partial<CliIO>;
  out: string[];
  err: string[];
}

function capture(confirm: boolean | "no terminal" | (() => boolean) = true): Captured {
  const out: string[] = [];
  const err: string[] = [];
  return {
    out,
    err,
    overrides: {
      out: (text) => out.push(text),
      err: (text) => err.push(text),
      confirm: async () => (confirm === "no terminal" ? undefined : typeof confirm === "boolean" ? confirm : confirm()),
      run: (command, args) => { throw new Error(`Unexpected command: ${command} ${args.join(" ")}`); },
    },
  };
}

function snapshotTree(root: string): Record<string, string> {
  const snapshot: Record<string, string> = {};
  const visit = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) snapshot[relative(root, path).split(sep).join("/")] = readFileSync(path, "utf8");
    }
  };
  visit(root);
  return snapshot;
}

function nextProject(): string {
  const dir = tempDir("revido-next-");
  writeFileSync(
    join(dir, "package.json"),
    `${JSON.stringify({ name: "fixture", private: true, dependencies: { "@revido/kit": "0.0.0", next: "16.0.0", react: "19.0.0" } }, null, 2)}\n`,
  );
  writeFileSync(join(dir, "pnpm-lock.yaml"), "");
  mkdirSync(join(dir, "app"), { recursive: true });
  writeFileSync(join(dir, "app", "globals.css"), '@import "tailwindcss";\n\nbody { margin: 0; }\n');
  return dir;
}

function git(cwd: string, args: string[]): void {
  execFileSync("git", args, { cwd, stdio: "ignore" });
}

function gitProject(): string {
  const dir = tempDir("revido-git-");
  mkdirSync(join(dir, "src"), { recursive: true });
  writeFileSync(join(dir, "src", "app.ts"), 'import { Button } from "@revido/kit/dist/components/button";\n');
  git(dir, ["init", "-q"]);
  git(dir, ["config", "user.email", "test@example.com"]);
  git(dir, ["config", "user.name", "Test"]);
  git(dir, ["add", "."]);
  git(dir, ["commit", "-qm", "init"]);
  return dir;
}

describe("init", () => {
  it("is idempotent: running init --yes twice produces identical files and one Kit import", async () => {
    const dir = nextProject();
    const cssPath = join(dir, "app", "globals.css");

    const first = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], first.overrides)).toBe(0);
    const once = readFileSync(cssPath, "utf8");
    expect(countKitCssImports(once)).toBe(1);
    expect(first.out.join("\n")).toContain("Next.js");
    expect(first.out.join("\n")).toContain("pnpm");

    const before = snapshotTree(dir);
    const second = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], second.overrides)).toBe(0);

    expect(snapshotTree(dir)).toEqual(before);
    expect(readFileSync(cssPath, "utf8")).toBe(once);
    expect(countKitCssImports(readFileSync(cssPath, "utf8"))).toBe(1);
  });

  it("adds the lint rules, the provider and the check script, and keeps what is there", async () => {
    const dir = nextProject();
    writeFileSync(join(dir, "eslint.config.mjs"), 'import next from "eslint-config-next";\n\nexport default [\n  ...next,\n];\n');
    writeFileSync(
      join(dir, "app", "layout.tsx"),
      'import "./globals.css";\n\nexport default function Layout({ children }: { children: React.ReactNode }) {\n  return <html lang="en"><body>{children}</body></html>;\n}\n',
    );
    const first = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], first.overrides)).toBe(0);
    expect(readFileSync(join(dir, "eslint.config.mjs"), "utf8")).toBe(
      'import next from "eslint-config-next";\nimport { kitEslint } from "@revido/kit/eslint";\n\nexport default [\n  ...next,\n  ...kitEslint({ tailwindEntry: "app/globals.css" }),\n];\n',
    );
    const layout = readFileSync(join(dir, "app", "layout.tsx"), "utf8");
    expect(layout).toContain('import "./globals.css";\nimport { NextKitProvider } from "@revido/kit/next";\n');
    expect(layout).toContain("<body><NextKitProvider>{children}</NextKitProvider></body>");
    expect(JSON.parse(readFileSync(join(dir, "package.json"), "utf8"))).toMatchObject({ name: "fixture", scripts: { "kit:check": "revido check" } });
    expect(first.out.join("\n")).toContain("pnpm add -D eslint eslint-plugin-better-tailwindcss");

    const second = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], second.overrides)).toBe(0);
    expect(second.out.join("\n")).toContain("Nothing to do.");
  });

  it("says what to do by hand when a file is too unusual to change", async () => {
    const dir = nextProject();
    const config = "module.exports = [];\n";
    writeFileSync(join(dir, "eslint.config.cjs"), config);
    const captured = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], captured.overrides)).toBe(0);
    expect(readFileSync(join(dir, "eslint.config.cjs"), "utf8")).toBe(config);
    expect(captured.out.join("\n")).toContain("Add the Kit's rules to eslint.config.cjs:");
    expect(captured.out.join("\n")).toContain("Put <NextKitProvider> around everything in the app");
  });

  it("collapses pre-existing duplicate imports", () => {
    const css = '@import "@revido/kit/css";\n@import "tailwindcss";\n@import "@revido/kit/css";\n';
    const result = ensureKitCssImport(css);
    expect(result.removedDuplicates).toBe(1);
    expect(countKitCssImports(result.content)).toBe(1);
    expect(ensureKitCssImport(result.content)).toMatchObject({ changed: false, removedDuplicates: 0 });
  });

  it("keeps the import above ordinary rules when appending", () => {
    const result = ensureKitCssImport('@import "tailwindcss";\nbody { margin: 0; }\n');
    expect(result.content.split("\n").slice(0, 2)).toEqual([
      '@import "tailwindcss";',
      '@import "@revido/kit/css";',
    ]);
  });

  it.each([
    ["a comment", '/* App */\n@import "tailwindcss";\nbody {}\n', '/* App */\n@import "tailwindcss";\n@import "@revido/kit/css";\nbody {}\n'],
    ["a layer order", '@layer a, b;\n@import "tailwindcss" layer(a);\n', '@layer a, b;\n@import "tailwindcss" layer(a);\n@import "@revido/kit/css";\n'],
    ["a font address with semicolons", '@import url("https://f.test/?w=4;5");\n@import "tailwindcss";\n', '@import url("https://f.test/?w=4;5");\n@import "tailwindcss";\n@import "@revido/kit/css";\n'],
    ["an address with a bracket", '@import url("a)b;c.css");\n', '@import url("a)b;c.css");\n@import "@revido/kit/css";\n'],
    ["a condition with a semicolon", '@import "x.css" supports(display: grid; color: red);\n', '@import "x.css" supports(display: grid; color: red);\n@import "@revido/kit/css";\n'],
    ["a last import without semicolon", '@import "tailwindcss"', '@import "tailwindcss";\n@import "@revido/kit/css";'],
    ["one with a line after it", '@import "tailwindcss"\n', '@import "tailwindcss";\n@import "@revido/kit/css";\n'],
    ["three levels of brackets", '@import "tailwindcss" supports((display: grid) and (not (display: inline-grid)));\n', '@import "tailwindcss" supports((display: grid) and (not (display: inline-grid)));\n@import "@revido/kit/css";\n'],
    ["four levels of brackets", '@import "tailwindcss" supports((a: b) and (not ((c: d) or (e: f))));\nbody {}\n', '@import "tailwindcss" supports((a: b) and (not ((c: d) or (e: f))));\n@import "@revido/kit/css";\nbody {}\n'],
    ["a source with a bracket", '@import "tailwindcss" source("../a)b");\n', '@import "tailwindcss" source("../a)b");\n@import "@revido/kit/css";\n'],
    ["the import, not the settings after it,", "@import 'tailwindcss';\n@plugin 'tailwindcss-animate';\n@config '../tw.ts';\n", "@import 'tailwindcss';\n@import \"@revido/kit/css\";\n@plugin 'tailwindcss-animate';\n@config '../tw.ts';\n"],
    ["Tailwind settings", '@config "./tw.js";\n@IMPORT "tailwindcss";\n', '@config "./tw.js";\n@IMPORT "tailwindcss";\n@import "@revido/kit/css";\n'],
    ["Windows line endings", '@import "tailwindcss";\r\nbody {}\r\n', '@import "tailwindcss";\r\n@import "@revido/kit/css";\r\nbody {}\r\n'],
  ])("adds the Kit after the imports below %s", (_name, before, after) => {
    expect(ensureKitCssImport(before).content).toBe(after);
  });

  it.each([
    ["an empty stylesheet", "", '@import "tailwindcss";\n@import "@revido/kit/css";\n'],
    ["a stylesheet with rules only", "body { margin: 0; }\n", '@import "tailwindcss";\n@import "@revido/kit/css";\nbody { margin: 0; }\n'],
    ["a stylesheet that already imports the Kit", '@import "@revido/kit/css";\n', '@import "tailwindcss";\n@import "@revido/kit/css";\n'],
    ["other imports", '@import "./reset.css";\nbody { margin: 0; }\n', '@import "./reset.css";\n@import "tailwindcss";\n@import "@revido/kit/css";\nbody { margin: 0; }\n'],
    [
      "a commented-out import",
      '/* @import "tailwindcss"; @import "@revido/kit/css"; */\n',
      '@import "tailwindcss";\n@import "@revido/kit/css";\n/* @import "tailwindcss"; @import "@revido/kit/css"; */\n',
    ],
  ])("adds Tailwind before the Kit when it is missing from %s", async (_name, before, after) => {
    const dir = nextProject();
    const cssPath = join(dir, "app", "globals.css");
    writeFileSync(cssPath, before);

    const first = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], first.overrides)).toBe(0);
    expect(readFileSync(cssPath, "utf8")).toBe(after);
    expect(first.out.join("\n")).toContain('+ @import "tailwindcss";');

    const second = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], second.overrides)).toBe(0);
    expect(readFileSync(cssPath, "utf8")).toBe(after);
    expect(second.out.join("\n")).toContain("Nothing to do.");
  });

  it.each([
    "@import 'tailwindcss';",
    '@import "tailwindcss" prefix(tw);',
    '@import url("tailwindcss") source(none);',
    '@import "tailwindcss/index.css";',
    '@layer theme, base;\n@import "tailwindcss/theme.css" layer(theme);\n@import "tailwindcss/utilities.css" layer(utilities);',
  ])("recognises %s as Tailwind", (tailwind) => {
    const css = `${tailwind}\n@import "@revido/kit/css";\n`;
    expect(ensureTailwindImport(css)).toEqual({ content: css, changed: false });
  });

  it("does not mistake a plugin or theme package for Tailwind", () => {
    expect(ensureTailwindImport('@import "tailwindcss-animate";\n@import "@revido/kit/css";\n').changed).toBe(true);
  });

  it("does not add Tailwind again when a stylesheet it imports already has it", async () => {
    const dir = nextProject();
    const cssPath = join(dir, "app", "globals.css");
    mkdirSync(join(dir, "app", "styles"));
    writeFileSync(cssPath, '@import "./styles/base.css";\n');
    writeFileSync(join(dir, "app", "styles", "base.css"), '@import "../globals.css";\n@import "./tailwind.css";\n');
    writeFileSync(join(dir, "app", "styles", "tailwind.css"), '@import "tailwindcss";\n');
    expect(await runCli(["init", "--yes", "--cwd", dir], capture().overrides)).toBe(0);
    expect(readFileSync(cssPath, "utf8")).toBe('@import "./styles/base.css";\n@import "@revido/kit/css";\n');
  });

  describe("when another stylesheet loads Tailwind", () => {
    const setUp = (files: Record<string, string>) => {
      const dir = nextProject();
      for (const [file, css] of Object.entries({ "app/globals.css": "body { margin: 0; }\n", ...files })) {
        mkdirSync(join(dir, file, ".."), { recursive: true });
        writeFileSync(join(dir, file), css);
      }
      return { dir, read: (file: string) => readFileSync(join(dir, file), "utf8") };
    };
    const init = async (dir: string) => {
      const captured = capture();
      expect(await runCli(["init", "--yes", "--cwd", dir], captured.overrides)).toBe(0);
      return captured;
    };
    const both = '@import "tailwindcss";\n@import "@revido/kit/css";\n';

    it("puts the Kit import there, once", async () => {
      const { dir, read } = setUp({ "styles/tailwind.css": '@import "tailwindcss";\n' });
      await init(dir);
      expect(read("styles/tailwind.css")).toBe(both);
      expect(read("app/globals.css")).toBe("body { margin: 0; }\n");
      const before = snapshotTree(dir);
      expect((await init(dir)).out.join("\n")).toContain("Nothing to do.");
      expect(snapshotTree(dir)).toEqual(before);
    });

    it("asks to remove a Kit import that Tailwind never sees", async () => {
      const { dir, read } = setUp({ "app/globals.css": '@import "@revido/kit/css";\n', "styles/tailwind.css": '@import "tailwindcss";\n' });
      expect((await init(dir)).err.join("\n")).toContain('Remove @import "@revido/kit/css"; from app/globals.css.');
      expect(read("styles/tailwind.css")).toBe(both);
    });

    it("keeps the Kit import in a stylesheet that it imports", async () => {
      const { dir, read } = setUp({ "styles/tailwind.css": '@import "tailwindcss";\n@import "../app/globals.css";\n' });
      await init(dir);
      expect(read("app/globals.css")).toBe('@import "@revido/kit/css";\nbody { margin: 0; }\n');
      expect(read("styles/tailwind.css")).not.toContain("@revido/kit");
    });

    it("does not add a second Kit import next to one that builds with it", async () => {
      const { dir, read } = setUp({ "app/main.css": `${both}@import "./globals.css";\n` });
      expect((await init(dir)).out.join("\n")).toContain("= @revido/kit/css already imported");
      expect(read("app/main.css")).toBe(`${both}@import "./globals.css";\n`);
      expect(read("app/globals.css")).not.toContain("@revido/kit");
    });

    it("lets the person choose between several", async () => {
      const { dir } = setUp({ "styles/app.css": '@import "tailwindcss";\n', "styles/email.css": '@import "tailwindcss";\n' });
      const before = snapshotTree(dir);
      const captured = capture();
      expect(await runCli(["init", "--yes", "--cwd", dir], captured.overrides)).toBe(1);
      expect(captured.err.join("\n")).toContain("Several stylesheets load Tailwind: styles/app.css, styles/email.css.");
      expect(snapshotTree(dir)).toEqual(before);
    });

    it("ignores one that only borrows Tailwind's theme", async () => {
      const { dir, read } = setUp({ "app/card.css": '@import "tailwindcss/theme.css" theme(reference);\n', "app/note.css": '@import "tailwindcss" reference;\n', "app/a.module.css": '@import "tailwindcss";\n' });
      await init(dir);
      expect(read("app/globals.css")).toBe(`${both}body { margin: 0; }\n`);
    });

    it("does not take a folder named reference for a borrowed theme", async () => {
      const { dir, read } = setUp({ "styles/tailwind.css": '@import "tailwindcss" source("../docs/reference");\n' });
      await init(dir);
      expect(read("styles/tailwind.css")).toContain("@revido/kit/css");
    });

    it("ignores packages, built files and other apps", async () => {
      const tailwind = '@import "tailwindcss";\n';
      const { dir, read } = setUp({ "node_modules/other/index.css": tailwind, "public/legacy.css": tailwind, "storybook-static/x.css": tailwind, "examples/demo/style.css": tailwind, "examples/demo/package.json": "{}" });
      await init(dir);
      expect(read("app/globals.css")).toBe(`${both}body { margin: 0; }\n`);
    });

    it.skipIf(process.getuid?.() === 0)("passes over what it may not read", async () => {
      const { dir, read } = setUp({ "secret/a.css": "", "app/locked.css": "" });
      chmodSync(join(dir, "app/locked.css"), 0);
      chmodSync(join(dir, "secret"), 0);
      try {
        await init(dir);
      } finally {
        chmodSync(join(dir, "secret"), 0o700);
      }
      expect(read("app/globals.css")).toBe(`${both}body { margin: 0; }\n`);
    });
  });

  it("explains Tailwind 3 directives instead of loading Tailwind twice", async () => {
    const dir = nextProject();
    const cssPath = join(dir, "app", "globals.css");
    writeFileSync(cssPath, "@tailwind base;\n@tailwind utilities;\n");
    const captured = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], captured.overrides)).toBe(0);
    expect(readFileSync(cssPath, "utf8")).not.toContain('@import "tailwindcss"');
    expect(captured.err.join("\n")).toMatch(/@tailwind.*replace.*@import "tailwindcss";/i);
  });

  it.each([
    ["next", "@tailwindcss/postcss"],
    ["vite", "@tailwindcss/vite"],
  ])("warns when Tailwind is not installed in a %s app", async (framework, plugin) => {
    const dir = tempDir();
    writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@revido/kit": "0.0.0", [framework]: "1.0.0" } }));
    const captured = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], captured.overrides)).toBe(0);
    expect(captured.err.join("\n")).toContain("Tailwind CSS is not in package.json");
    expect(captured.err.join("\n")).toContain(plugin);
    // Still said when there is nothing left to write.
    const again = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], again.overrides)).toBe(0);
    expect(again.out.join("\n")).toContain("Nothing to do.");
    expect(again.err.join("\n")).toContain("Tailwind CSS is not in package.json");
  });

  it("does not warn when the app or its workspace root has Tailwind", async () => {
    const root = tempDir();
    const app = join(root, "apps", "web");
    mkdirSync(app, { recursive: true });
    writeFileSync(join(root, "package.json"), JSON.stringify({ devDependencies: { tailwindcss: "^4.1.0" } }));
    writeFileSync(join(app, "package.json"), JSON.stringify({ dependencies: { "@revido/kit": "0.0.0", next: "16.0.0" } }));
    const captured = capture();
    expect(await runCli(["init", "--yes", "--cwd", app], captured.overrides)).toBe(0);
    expect(captured.err).toEqual([]);
  });

  it("asks before writing unless --yes is passed", async () => {
    const dir = nextProject();
    const cssPath = join(dir, "app", "globals.css");
    const before = readFileSync(cssPath, "utf8");

    const declined = capture(false);
    expect(await runCli(["init", "--cwd", dir], declined.overrides)).toBe(0);
    expect(readFileSync(cssPath, "utf8")).toBe(before);
    expect(declined.out.join("\n")).toMatch(/Aborted/);
  });

  it("fails when there is no terminal to ask in, so an agent does not take it for done", async () => {
    const dir = nextProject();
    const before = snapshotTree(dir);
    const agent = capture("no terminal");
    expect(await runCli(["init", "--cwd", dir], agent.overrides)).toBe(1);
    expect(agent.err.join("\n")).toContain("run it again with --yes");
    expect(snapshotTree(dir)).toEqual(before);
  });

  it("writes nothing on a dry run", async () => {
    const dir = nextProject();
    const before = snapshotTree(dir);
    const dry = capture();
    expect(await runCli(["init", "--yes", "--dry-run", "--cwd", dir], dry.overrides)).toBe(0);
    expect(snapshotTree(dir)).toEqual(before);
    expect(dry.out.join("\n")).toMatch(/Dry run/);
  });
});

describe("init in an app without the Kit", () => {
  const VERSION = (JSON.parse(readFileSync("package.json", "utf8")) as { version: string }).version;
  const KIT = `@revido/kit@${VERSION}`;
  /** Yarn does not add what a package asks its app for. */
  const PEERS = "lucide-react@1 motion@14";

  function appWithout(files: Record<string, string> = {}): string {
    const dir = tempDir();
    const all = { ".git/HEAD": "", "package.json": '{\n  "name": "fixture",\n  "dependencies": {\n    "next": "16.0.0"\n  }\n}\n', "app/globals.css": '@import "tailwindcss";\n', ...files };
    for (const [file, content] of Object.entries(all)) {
      mkdirSync(join(dir, file, ".."), { recursive: true });
      writeFileSync(join(dir, file), content);
    }
    return dir;
  }

  /** A package manager that adds the package it is given, as the real ones do, unless it fails. */
  function manager(dir: string, { fails = false, confirm = true } = {}) {
    const commands: string[] = [];
    const captured = capture(confirm);
    captured.overrides.run = (command, args, cwd) => {
      commands.push([command, ...args].join(" "));
      expect(cwd).toBe(dir);
      // The app is still as it was: nothing imports the Kit before it is there.
      expect(countKitCssImports(readFileSync(join(dir, "app/globals.css"), "utf8"))).toBe(0);
      if (fails) return false;
      const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { dependencies?: Record<string, string> };
      writeFileSync(join(dir, "package.json"), `${JSON.stringify({ ...pkg, dependencies: { "@revido/kit": VERSION, ...pkg.dependencies } }, null, 2)}\n`);
      return true;
    };
    return { ...captured, commands };
  }

  it.each<[string, Record<string, string>, string]>([
    ["npm, without a lockfile", {}, `npm install --save-exact ${KIT}`],
    ["npm", { "package-lock.json": "{}" }, `npm install --save-exact ${KIT}`],
    ["pnpm", { "pnpm-lock.yaml": "" }, `pnpm add --save-exact ${KIT}`],
    ["pnpm at the root of a workspace", { "pnpm-lock.yaml": "", "pnpm-workspace.yaml": "packages: [apps/*]\n" }, `pnpm add --save-exact --workspace-root ${KIT}`],
    ["pnpm, named in package.json", { "package.json": '{ "packageManager": "pnpm@9.15.0" }' }, `pnpm add --save-exact ${KIT}`],
    ["Yarn", { "yarn.lock": "# yarn lockfile v1\n" }, `yarn add --exact ${KIT} ${PEERS}`],
    ["Yarn 1 at the root of a workspace", { "yarn.lock": "# yarn lockfile v1\n", "package.json": '{ "workspaces": ["apps/*"] }' }, `yarn add --exact --ignore-workspace-root-check ${KIT} ${PEERS}`],
    ["a later Yarn at the root of a workspace", { "yarn.lock": "__metadata:\n", "package.json": '{ "workspaces": ["apps/*"] }' }, `yarn add --exact ${KIT} ${PEERS}`],
    ["Bun", { "bun.lock": "" }, `bun add --exact ${KIT}`],
  ])("adds this version with %s, and shows the command first", async (_name, files, command) => {
    const dir = appWithout(files);
    const run = manager(dir);
    expect(await runCli(["init", "--yes", "--cwd", dir], run.overrides)).toBe(0);
    expect(run.commands).toEqual([command]);
    expect(run.out[0]).toContain(`+ ${command} `);
  });

  it.each([
    ["pnpm dlx", "pnpm/9.15.0 npm/? node/v22.0.0 linux x64", `pnpm add --save-exact ${KIT}`],
    ["yarn dlx", "yarn/4.5.0 npm/? node/v22.0.0 linux x64", `yarn add --exact ${KIT} ${PEERS}`],
    ["bunx", "bun/1.2.0 npm/? node/v22.0.0 linux x64", `bun add --exact ${KIT}`],
    ["npx", "npm/10.9.0 node/v22.0.0 linux x64 workspaces/false", `npm install --save-exact ${KIT}`],
    ["something else", "deno/2.0.0", `npm install --save-exact ${KIT}`],
  ])("uses the package manager that started it when the app names none: %s", async (_name, agent, command) => {
    vi.stubEnv("npm_config_user_agent", agent);
    const dir = appWithout();
    const run = manager(dir);
    expect(await runCli(["init", "--yes", "--cwd", dir], run.overrides)).toBe(0);
    expect(run.commands).toEqual([command]);
    // What the app itself says comes first.
    const named = appWithout({ "yarn.lock": "" });
    const other = manager(named);
    expect(await runCli(["init", "--yes", "--cwd", named], other.overrides)).toBe(0);
    expect(other.commands).toEqual([`yarn add --exact ${KIT} ${PEERS}`]);
  });

  it("names only the packages that an app with Yarn still needs", async () => {
    const dir = appWithout({ "yarn.lock": "", "package.json": '{ "dependencies": { "next": "16.0.0", "motion": "14.14.0" } }' });
    const run = manager(dir);
    expect(await runCli(["init", "--yes", "--cwd", dir], run.overrides)).toBe(0);
    expect(run.commands).toEqual([`yarn add --exact ${KIT} lucide-react@1`]);
    // An app that has the Kit already hears what it misses.
    const again = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], again.overrides)).toBe(0);
    expect(again.err.join("\n")).toContain("yarn add lucide-react@1");
  });

  it("does not take a package that a folder above the repository lists for its own", async () => {
    const above = appWithout({ "package.json": '{ "dependencies": { "@revido/kit": "0.1.0" } }' });
    const files = { ".git/HEAD": "", "package.json": '{ "dependencies": { "next": "16.0.0" } }', "app/globals.css": '@import "tailwindcss";\n' };
    const dir = join(above, "project");
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(join(dir, file, ".."), { recursive: true });
      writeFileSync(join(dir, file), content);
    }
    const run = manager(dir);
    expect(await runCli(["init", "--yes", "--cwd", dir], run.overrides)).toBe(0);
    expect(run.commands).toEqual([`npm install --save-exact ${KIT}`]);
  });

  it("keeps the package when it adds the script, and does not add it again", async () => {
    const dir = appWithout();
    expect(await runCli(["init", "--yes", "--cwd", dir], manager(dir).overrides)).toBe(0);
    expect(JSON.parse(readFileSync(join(dir, "package.json"), "utf8"))).toEqual({
      name: "fixture", dependencies: { "@revido/kit": VERSION, next: "16.0.0" }, scripts: { "kit:check": "revido check" },
    });
    expect(countKitCssImports(readFileSync(join(dir, "app/globals.css"), "utf8"))).toBe(1);
    const again = manager(dir);
    expect(await runCli(["init", "--yes", "--cwd", dir], again.overrides)).toBe(0);
    expect(again.commands).toEqual([]);
    expect(again.out.join("\n")).toContain("Nothing to do.");
  });

  it("adds the package when everything else is in place", async () => {
    const dir = appWithout();
    const before = readFileSync(join(dir, "package.json"), "utf8");
    expect(await runCli(["init", "--yes", "--cwd", dir], manager(dir).overrides)).toBe(0);
    writeFileSync(join(dir, "package.json"), before.replace('"name"', '"scripts": { "kit:check": "revido check" },\n  "name"'));
    const run = capture();
    const commands: string[] = [];
    run.overrides.run = (command) => { commands.push(command); return false; };
    expect(await runCli(["init", "--yes", "--cwd", dir], run.overrides)).toBe(1);
    expect(commands).toEqual(["npm"]);
  });

  it.each([["the answer is no", [], false], ["it is a dry run", ["--dry-run"], true]])("runs and writes nothing when %s", async (_name, args, confirm) => {
    const dir = appWithout();
    const before = snapshotTree(dir);
    const run = manager(dir, { confirm });
    expect(await runCli(["init", ...args, "--cwd", dir], run.overrides)).toBe(0);
    expect(run.commands).toEqual([]);
    expect(run.out[0]).toContain(`npm install --save-exact ${KIT}`);
    expect(snapshotTree(dir)).toEqual(before);
  });

  it("writes no files when the package cannot be added, and gives the command", async () => {
    const dir = appWithout();
    const before = snapshotTree(dir);
    const run = manager(dir, { fails: true });
    expect(await runCli(["init", "--yes", "--cwd", dir], run.overrides)).toBe(1);
    expect(run.err.join("\n")).toContain(`init wrote no files. Run: npm install --save-exact ${KIT}`);
    expect(snapshotTree(dir)).toEqual(before);
  });

  it("stops in a folder without a package.json", async () => {
    const dir = appWithout();
    rmSync(join(dir, "package.json"));
    const before = snapshotTree(dir);
    const run = manager(dir);
    expect(await runCli(["init", "--yes", "--cwd", dir], run.overrides)).toBe(1);
    expect(run.commands).toEqual([]);
    expect(run.err.join("\n")).toContain(`In the folder of your app, run: npm install --save-exact ${KIT}`);
    expect(snapshotTree(dir)).toEqual(before);
  });

  it("leaves the Kit of a workspace root, at any version, alone", async () => {
    const dir = appWithout({ "package.json": '{ "dependencies": { "@revido/kit": "workspace:*" } }', "apps/web/package.json": '{ "dependencies": { "next": "16.0.0" } }' });
    expect(await runCli(["init", "--yes", "--cwd", join(dir, "apps/web")], capture().overrides)).toBe(0);
    expect(readFileSync(join(dir, "apps/web/package.json"), "utf8")).not.toContain("@revido/kit");
  });
});

describe("createIO", () => {
  it("runs a command in its folder, and says when it fails or does not exist", () => {
    const dir = tempDir();
    const { run } = createIO();
    expect(run(process.execPath, ["-e", "require('fs').writeFileSync('here', '')"], dir)).toBe(true);
    expect(existsSync(join(dir, "here"))).toBe(true);
    expect(run(process.execPath, ["-e", "process.exit(3)"], dir)).toBe(false);
    expect(run("revido-no-such-command", [], dir)).toBe(false);
  });
});

describe("upgrade", () => {
  it("refuses a dirty git tree with a non-zero exit unless --force is passed", async () => {
    const dir = gitProject();
    const file = join(dir, "src", "app.ts");
    writeFileSync(join(dir, "untracked.txt"), "dirty\n");

    const refused = capture();
    expect(await runCli(["upgrade", "--cwd", dir], refused.overrides)).toBe(1);
    expect(refused.err.join("\n")).toMatch(/uncommitted changes/i);
    expect(readFileSync(file, "utf8")).toContain("@revido/kit/dist/components/button");

    const forced = capture();
    expect(await runCli(["upgrade", "--force", "--cwd", dir], forced.overrides)).toBe(0);
    expect(readFileSync(file, "utf8")).toBe('import { Button } from "@revido/kit/components/button";\n');
  });

  it("rewrites a clean tree without --force", async () => {
    const dir = gitProject();
    const clean = capture();
    expect(await runCli(["upgrade", "--cwd", dir], clean.overrides)).toBe(0);
    expect(readFileSync(join(dir, "src", "app.ts"), "utf8")).toBe(
      'import { Button } from "@revido/kit/components/button";\n',
    );
  });

  it.each([
    ["@revido/kit/dist/components/button", "@revido/kit/components/button"],
    ["@revido/kit/src/tokens/theme", "@revido/kit/tokens/theme"],
    ["@revido-kit/core", "@revido/kit"],
    ["@revido-kit/button", "@revido/kit/button"],
    ["@revido/kit/styles", "@revido/kit/css"],
    ["@revido/kit/theme.css", "@revido/kit/css/theme.css"],
    ["@revido/kit/theme", "@revido/kit/tokens"],
    ["@revido/kit", "@revido/kit"],
    ["react", "react"],
  ])("rewrites %s to %s", (before, after) => {
    expect(rewriteSpecifier(before)).toBe(after);
  });
});

describe("add-recipe", () => {
  it("copies a recipe, skips identical files and refuses overwrites without --force", async () => {
    const dir = tempDir();
    writeFileSync(
      join(dir, "r.json"),
      JSON.stringify({
        items: { badge: { name: "badge", files: [{ path: "components/badge.tsx", content: "export const Badge = 1;\n" }] } },
      }),
    );

    const first = capture();
    expect(await runCli(["add-recipe", "badge", "--cwd", dir], first.overrides)).toBe(0);
    expect(readFileSync(join(dir, "components", "badge.tsx"), "utf8")).toBe("export const Badge = 1;\n");

    const second = capture();
    expect(await runCli(["add-recipe", "badge", "--cwd", dir], second.overrides)).toBe(0);
    expect(second.out.join("\n")).toContain("unchanged");

    writeFileSync(join(dir, "components", "badge.tsx"), "// local edit\n");
    const refused = capture();
    expect(await runCli(["add-recipe", "badge", "--cwd", dir], refused.overrides)).toBe(1);
    expect(refused.err.join("\n")).toMatch(/Refusing to overwrite/);

    const forced = capture();
    expect(await runCli(["add-recipe", "badge", "--force", "--cwd", dir], forced.overrides)).toBe(0);
    expect(readFileSync(join(dir, "components", "badge.tsx"), "utf8")).toBe("export const Badge = 1;\n");
  });

  it("reports an unknown recipe with the available slugs", async () => {
    const dir = tempDir();
    writeFileSync(join(dir, "r.json"), JSON.stringify({ items: { badge: { name: "badge", files: [] } } }));
    const missing = capture();
    expect(await runCli(["add-recipe", "nope", "--cwd", dir], missing.overrides)).toBe(1);
    expect(missing.err.join("\n")).toMatch(/Unknown recipe "nope".*badge/);
  });
});

describe("find and docs", () => {
  const run = async (...argv: string[]) => {
    const captured = capture();
    return { code: await runCli(argv, captured.overrides), out: captured.out.join("\n"), err: captured.err.join("\n") };
  };

  it("finds a component by need, best match first", async () => {
    expect((await run("find", "date", "range")).out.split("\n")[0]).toBe("DateRangePicker");
    expect((await run("find", "DataTable")).out.split("\n")[0]).toBe("DataTable");
  });

  it("prints a component page by name or slug, and the index without a name", async () => {
    for (const name of ["DateRangePicker", "date-range-picker"]) expect((await run("docs", name)).out).toMatch(/^# DateRangePicker/);
    expect((await run("docs")).out).toMatch(/^# Revido Kit/);
  });

  it("suggests real names when one does not exist", async () => {
    const missing = await run("docs", "DatePickr");
    expect(missing.code).toBe(1);
    expect(missing.err).toContain("No page for");
    expect((await run("docs", "Date Range")).err).toMatch(/Did you mean .*DateRangePicker/);
    expect((await run("find", "zzzzqqq")).code).toBe(1);
  });
});

describe("running as an installed command", () => {
  it("recognises itself through the node_modules/.bin symlink", () => {
    const dir = tempDir();
    const real = join(dir, "index.js"), link = join(dir, "revido");
    writeFileSync(real, "");
    symlinkSync(real, link);
    expect(isEntry(link, pathToFileURL(real).href)).toBe(true);
    expect(isEntry(join(dir, "other.js"), pathToFileURL(real).href)).toBe(false);
    expect(isEntry(undefined, pathToFileURL(real).href)).toBe(false);
  });

  it("finds recipes in the published package layout", () => {
    expect(registryCandidates("/app")).toContain(join("/app", "node_modules", "@revido", "kit", "dist", "generated", "r.json"));
  });
});

describe("command parsing", () => {
  it("prints help for no command", async () => {
    const captured = capture();
    expect(await runCli([], captured.overrides)).toBe(0);
    expect(captured.out.join("\n")).toContain("Usage: revido <command>");
  });

  it("reports unknown commands with a non-zero exit", async () => {
    const captured = capture();
    expect(await runCli(["frobnicate"], captured.overrides)).toBe(1);
    expect(captured.err.join("\n")).toMatch(/Unknown command/);
  });

  it("defaults the working directory to the IO cwd", async () => {
    const dir = nextProject();
    const captured = capture();
    expect(await runCli(["init", "--yes"], { ...captured.overrides, cwd: dir })).toBe(0);
    expect(existsSync(join(dir, "app", "globals.css"))).toBe(true);
    expect(countKitCssImports(readFileSync(join(dir, "app", "globals.css"), "utf8"))).toBe(1);
  });

  it("places fallback globals.css under src/app for src-based Next projects", async () => {
    const dir = tempDir();
    writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@revido/kit": "0.0.0", next: "16.0.0" } }));
    mkdirSync(join(dir, "src", "app"), { recursive: true });
    const captured = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], captured.overrides)).toBe(0);
    expect(existsSync(join(dir, "src", "app", "globals.css"))).toBe(true);
    expect(existsSync(join(dir, "app", "globals.css"))).toBe(false);
  });

  it("does not prefix Vite closing guidance with Next:", async () => {
    const dir = tempDir();
    writeFileSync(join(dir, "package.json"), JSON.stringify({ dependencies: { "@revido/kit": "0.0.0", vite: "6.0.0" } }));
    const captured = capture();
    expect(await runCli(["init", "--yes", "--cwd", dir], captured.overrides)).toBe(0);
    expect(captured.out.join("\n")).not.toMatch(/^Next:/m);
    expect(captured.out.join("\n")).toContain("src/main.tsx");
  });

  it("allows upgrade --dry-run on a dirty git tree without writing files", async () => {
    const dir = tempDir();
    execFileSync("git", ["init"], { cwd: dir });
    execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: dir });
    execFileSync("git", ["config", "user.name", "Test"], { cwd: dir });
    writeFileSync(join(dir, "index.ts"), 'import { Button } from "@revido/kit/components/button";\n');
    execFileSync("git", ["add", "."], { cwd: dir });
    execFileSync("git", ["commit", "-m", "init"], { cwd: dir });
    writeFileSync(join(dir, "dirty.txt"), "uncommitted\n");
    const captured = capture();
    expect(await runCli(["upgrade", "--dry-run", "--cwd", dir], captured.overrides)).toBe(0);
    expect(captured.out.join("\n")).toMatch(/--dry-run writes no files/);
  });
});

describe("in an app that has only the Kit", () => {
  /** Every module a file loads when it runs: type-only imports disappear in the build. */
  const loads = (file: string) => {
    const source = readFileSync(file, "utf8");
    return [
      ...source.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm),
      ...source.matchAll(/\b(?:import|require)\s*\(\s*["']([^"']+)["']/g),
    ].map((match) => match[1]!);
  };

  it("loads nothing but Node and its own files, so no command needs a package the app may lack", () => {
    const pending = [join(import.meta.dirname, "index.ts")];
    const seen = new Set<string>();
    const packages: string[] = [];
    for (let file = pending.pop(); file; file = pending.pop()) {
      if (seen.has(file)) continue;
      seen.add(file);
      for (const specifier of loads(file)) {
        // `check` loads the lint preset late, and says what to install when its plugin is missing.
        if (specifier === "../../../eslint/index.js") continue;
        if (specifier.startsWith(".")) pending.push(`${join(file, "..", specifier)}${specifier.endsWith(".js") ? "" : ".ts"}`);
        else if (!specifier.startsWith("node:")) packages.push(`${relative(import.meta.dirname, file)} loads ${specifier}`);
      }
    }
    expect([...seen].map((file) => relative(import.meta.dirname, file))).toContain(join("..", "lib", "ast-patch.ts"));
    expect(packages).toEqual([]);
  });
});

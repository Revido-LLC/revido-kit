import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error -- plain JavaScript module without types
import { assetPaths, keepLiveChunks } from "./automation/keep-live-chunks.mjs";
// @ts-expect-error -- plain JavaScript module without types
import { forbiddenPaths, GENERATED_PATHS, onlyVersionChanged, planSiteRelease, siteProblems } from "./automation/policy.mjs";
// @ts-expect-error -- plain JavaScript module without types
import { movePin } from "./automation/upgrade-consumer.mjs";
import { renderAllDocs } from "./build-docs";

const root = resolve(__dirname, "..");
const workflow = (name: string) => readFileSync(resolve(root, ".github/workflows", name), "utf8");

describe("what automation may change", () => {
  it("lets a docs refresh touch generated files only", () => {
    expect(forbiddenPaths("generated", ["src/generated/llms.txt", "site/src/generated/preview-map.ts", "LOCALIZATION.md", "skills/revido-kit/SKILL.md"])).toEqual([]);
    const refused = ["src/index.ts", "package.json", ".github/workflows/ci.yml", "scripts/build-docs.ts", "src/generated-not/x", "skills/revido-kit/other.md"];
    expect(forbiddenPaths("generated", refused)).toEqual(refused);
  });

  it("lets a release also touch the version, changelog and changesets, but no dependency", () => {
    expect(forbiddenPaths("release", ["package.json", "CHANGELOG.md", ".changeset/a.md"])).toEqual([]);
    expect(forbiddenPaths("release", ["pnpm-lock.yaml", ".changeset/config.json"])).toEqual(["pnpm-lock.yaml", ".changeset/config.json"]);
    expect(forbiddenPaths("generated", [".changeset/a.md"])).toEqual([".changeset/a.md"]);
    expect(() => forbiddenPaths("other", [])).toThrow(/Unknown/);
    const pkg = (extra: object) => JSON.stringify({ name: "a", version: "1.0.0", dependencies: { b: "1" }, ...extra });
    expect(onlyVersionChanged(pkg({}), pkg({ version: "1.1.0" }))).toBe(true);
    expect(onlyVersionChanged(pkg({}), pkg({}))).toBe(false);
    expect(onlyVersionChanged(pkg({}), pkg({ version: "1.1.0", dependencies: { b: "2" } }))).toBe(false);
  });

  it("knows every file the docs build writes", async () => {
    const paths = Object.keys(await renderAllDocs()).map((path) => (path.startsWith("../../") ? path.slice(6) : `src/generated/${path}`));
    expect(forbiddenPaths("generated", paths)).toEqual([]);
    for (const path of GENERATED_PATHS) expect(existsSync(resolve(root, path)), path).toBe(true);
  }, 120_000);
});

describe("when the site may ship", () => {
  const ready = { version: "1.1.0", commit: "abcdef1234", published: true, latest: "1.1.0", supported: true, paused: false, live: { version: "1.0.0", commit: "0" }, builder: { kitVersion: "1.1.0", generationEnabled: true } };
  const action = (change: object) => planSiteRelease({ ...ready, ...change }).action;

  it("waits until npm and the builder are both ready", () => {
    expect(action({})).toBe("deploy");
    expect(action({ published: false })).toBe("wait");
    expect(action({ latest: "1.0.0" })).toBe("wait");
    expect(action({ supported: false })).toBe("wait");
    expect(action({ builder: null })).toBe("wait");
    expect(action({ builder: { kitVersion: "1.0.0", generationEnabled: true } })).toBe("wait");
    expect(action({ builder: { kitVersion: "1.1.0", generationEnabled: false } })).toBe("wait");
  });

  it("ships page changes for the current version, once", () => {
    const live = { version: "1.1.0", commit: "older" }, builder = { kitVersion: "1.1.0", generationEnabled: false };
    expect(action({ live, builder })).toBe("deploy");
    expect(action({ live: { ...live, commit: "abcdef1234" }, builder })).toBe("none");
    // A failed deploy is not repeated until somebody closes its issue.
    expect(action({ live, builder, paused: true })).toBe("wait");
  });

  it("explains every problem a visitor would meet", () => {
    const healthy = { pages: [{ path: "/", status: 200 }], release: { version: "1.0.0", docsHash: "h" }, latest: "1.0.0", manifest: { kitVersion: "1.0.0", kitDocsHash: "h" }, health: { status: "ok", generationEnabled: true } };
    expect(siteProblems(healthy)).toEqual([]);
    for (const [change, text] of [
      [{ pages: [{ path: "/docs", status: 0 }] }, "/docs answers nothing"],
      [{ release: null }, "kit-release.json is missing"],
      [{ latest: "1.1.0" }, "npm installs 1.1.0"],
      [{ manifest: { kitVersion: "0.9.0", kitDocsHash: "h" } }, "composer cannot connect"],
      [{ manifest: { kitVersion: "1.0.0", kitDocsHash: "x" } }, "different Kit files"],
      [{ health: { status: "degraded", generationEnabled: false } }, "generation is off"],
    ] as const) expect(siteProblems({ ...healthy, ...change }).join(" "), text).toContain(text);
  });

  it("notices a public starter that installs an older Kit than npm does", () => {
    const healthy = { pages: [], release: { version: "1.0.0", docsHash: "h" }, latest: "1.0.0", manifest: { kitVersion: "1.0.0", kitDocsHash: "h" }, health: { status: "ok", generationEnabled: true } };
    const starter = (version: string) => ({ dependencies: { "@revido/kit": version } });
    expect(siteProblems({ ...healthy, starter: starter("1.0.0") })).toEqual([]);
    expect(siteProblems({ ...healthy, starter: starter("0.14.1") })).toEqual(["The public starter installs Kit 0.14.1, but npm installs 1.0.0."]);
    expect(siteProblems({ ...healthy, starter: null })).toEqual(["The public starter installs Kit unknown, but npm installs 1.0.0."]);
    expect(readFileSync(resolve(root, "scripts/automation/site-monitor.mjs"), "utf8")).toMatch(/siteProblems\(\{[^}]*\bstarter\b/);
  });
});

describe("keeping older tabs working", () => {
  it("follows scripts from pages into the chunks they load", async () => {
    expect(assetPaths('src="/_next/static/chunks/a.js" ["static/chunks/b.js","static/media/f.woff2"] /_next/static/../../x.js')).toEqual(["/_next/static/chunks/a.js", "/_next/static/chunks/b.js", "/_next/static/media/f.woff2"]);
    const site: Record<string, string> = {
      "/sitemap.xml": "<loc>https://kit.revido.co/docs</loc>", "/": '"/_next/static/chunks/a.js"', "/docs": '"/_next/static/chunks/c.js"',
      "/_next/static/chunks/a.js": '"static/chunks/b.js"', "/_next/static/chunks/b.js": "", "/_next/static/chunks/c.js": "",
    };
    const out = mkdtempSync(join(tmpdir(), "kit-chunks-"));
    try {
      expect(await keepLiveChunks(out, async (path: string) => site[path] ?? null)).toBe(3);
      expect(readdirSync(join(out, "_next/static/chunks")).sort()).toEqual(["a.js", "b.js", "c.js"]);
      expect(await keepLiveChunks(out, async (path: string) => site[path] ?? null)).toBe(0);
    } finally {
      rmSync(out, { recursive: true });
    }
  });
});

describe("consumer pins", () => {
  it("moves only an exact, older pin", () => {
    const pkg = (version: string) => `{"dependencies":{"@revido/kit": "${version}"}}`;
    expect(movePin(pkg("0.31.0"), "0.32.0")).toEqual({ from: "0.31.0", source: pkg("0.32.0") });
    expect(movePin(pkg("0.32.0"), "0.32.0")).toBeNull();
    expect(movePin(pkg("1.0.0"), "0.40.0")).toBeNull();
    expect(() => movePin(pkg("^0.31.0"), "0.32.0")).toThrow(/exact/);
    expect(() => movePin("{}", "0.32.0")).toThrow(/does not depend/);
    const both = (version: string, other: string) => `{"overrides":{"@revido/kit": "${other}"},"dependencies":{"@revido/kit": "${version}"}}`;
    expect(movePin(both("0.31.0", "0.31.0"), "0.32.0")?.source).toBe(both("0.32.0", "0.32.0"));
    expect(movePin(both("0.31.0", "$other"), "0.32.0")?.source).toBe(both("0.32.0", "$other"));
  });
});

describe("automation workflows", () => {
  const files = ["maintenance.yml", "automation-merge.yml", "site-release.yml", "site-monitor.yml", "evals.yml", "consumer-upgrades.yml"];

  it("stay off until an owner turns them on, with a read-only default token", () => {
    for (const file of files) {
      const source = workflow(file);
      expect(source, file).toMatch(/\n {4}if: vars\.KIT_[A-Z_]+ (==|!=) /);
      expect(source, file).toMatch(/\npermissions:\n {2}contents: read\n/);
      expect(source, file).not.toMatch(/pull_request_target|self-hosted|write-all/);
      expect(readFileSync(resolve(root, "docs/automation.md"), "utf8"), file).toContain(`\`${file}\``);
    }
  });

  it("never put untrusted text straight into a shell script", () => {
    for (const file of files) for (const [, script] of workflow(file).matchAll(/\n +(?:- )?run: (\|\n(?: {10,}.*\n|\n)+|.*\n)/g)) expect(script, file).not.toMatch(/\$\{\{/);
  });

  it("keep secrets away from jobs that run package code", () => {
    const build = workflow("site-release.yml").split("\n  build:\n")[1]!.split("\n  deploy:\n")[0]!;
    expect(build).toContain("pnpm install");
    expect(build).not.toMatch(/secrets\.|github\.token/);
    const prepare = workflow("maintenance.yml").split("\n  prepare:\n")[1]!.split("\n  propose:\n")[0]!;
    expect(prepare).toContain("pnpm install");
    expect(prepare).not.toMatch(/secrets\.|github\.token|: write/);
    expect(workflow("maintenance.yml").split("\n  propose:\n")[1]).not.toMatch(/pnpm|npm (install|ci)/);
    const deploy = workflow("site-release.yml").split("\n  deploy:\n")[1]!.split("\n  pause:\n")[0]!;
    expect(deploy.split("\n    steps:\n")[0], "no job-wide token").not.toMatch(/secrets\./);
    for (const step of deploy.split(/\n {6}- /).filter((part) => /npm install/.test(part))) expect(step).not.toMatch(/secrets\./);
  });

  it("builds the site only from a commit that was merged", () => {
    const build = workflow("site-release.yml").split("\n  build:\n")[1]!.split("\n  deploy:\n")[0]!;
    expect(build.indexOf("merge-base --is-ancestor")).toBeGreaterThan(-1);
    expect(build.indexOf("merge-base --is-ancestor")).toBeLessThan(build.indexOf("pnpm install"));
  });

  it("shares no package cache with the default branch", () => {
    for (const name of files) expect(workflow(name), name).not.toMatch(/^\s+cache:/m);
  });

  it("lets the writing job choose its own commit", () => {
    const propose = workflow("maintenance.yml").split("\n  propose:\n")[1]!;
    expect(propose).not.toMatch(/ref: \$\{\{ needs\./);
    expect(propose.indexOf("git rev-parse HEAD")).toBeLessThan(propose.indexOf("open-pr.sh"));
    expect(propose).toContain("git rev-parse HEAD");
  });

  it("never sends people to an npm name the Kit does not own", () => {
    for (const file of ["README.md", "skills/revido-kit/SKILL.md", "skills/revido-kit/references/components.md", "src/generated/llms.txt", "src/generated/llms-full.txt"]) expect(readFileSync(resolve(root, file), "utf8"), file).not.toMatch(/npx (?:-y )?revido\b/);
  });
});

describe("judging a maintenance patch", () => {
  /** A small repository with the real scripts, and `gh` and `git push` replaced by nothing. */
  function propose(change: (dir: string) => void, kind = "generated") {
    const dir = mkdtempSync(join(tmpdir(), "kit-patch-"));
    // Inside a git hook these variables point at the real repository; a personal git config can add hooks or signing.
    const env = { ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))), GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" } as unknown as NodeJS.ProcessEnv;
    const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env });
    try {
      cpSync(resolve(root, "scripts/automation"), join(dir, "scripts/automation"), { recursive: true });
      for (const [path, text] of [["src/generated/a.md", "one\n"], ["src/guard.test.ts", "guard\n".repeat(20)], ["package.json", '{"version":"1.0.0"}\n'], ["CHANGELOG.md", "# Kit\n"]] as const) {
        mkdirSync(resolve(dir, path, ".."), { recursive: true });
        writeFileSync(join(dir, path), text);
      }
      git("init", "-q", "-b", "staging"); git("config", "user.name", "test"); git("config", "user.email", "test@example.com");
      git("add", "-A"); git("commit", "-qm", "base");
      git("init", "-q", "--bare", ".origin"); git("remote", "add", "origin", join(dir, ".origin"));
      change(dir);
      git("add", "-A", "--", ".", ":(exclude).origin");
      const patch = join(dir, ".origin", "change.patch");
      writeFileSync(patch, git("diff", "--cached", "--binary"));
      git("reset", "-q", "--hard");
      mkdirSync(join(dir, ".origin/bin"));
      writeFileSync(join(dir, ".origin/bin/gh"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
      const result = spawnSync("bash", ["scripts/automation/open-pr.sh"], { cwd: dir, encoding: "utf8", env: { ...env, KIND: kind, PATCH: patch, GH_TOKEN: "x", PATH: `${join(dir, ".origin/bin")}:${process.env.PATH}` } });
      return { status: result.status, output: result.stdout + result.stderr, pushed: git("ls-remote", "origin").trim() !== "" };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  it("pushes a refresh of generated files", () => {
    expect(propose((dir) => writeFileSync(join(dir, "src/generated/a.md"), "two\n"))).toMatchObject({ status: 0, pushed: true });
  });

  it("refuses a patch that rewrites its own judge, without running it", () => {
    const result = propose((dir) => { writeFileSync(join(dir, "scripts/automation/verify-change.mjs"), "console.log('HIJACKED')\n"); });
    expect(result).toMatchObject({ pushed: false });
    expect(result.status).not.toBe(0);
    expect(result.output).not.toContain("HIJACKED");
  });

  it("refuses a file moved out of the source into the generated folder", () => {
    const result = propose((dir) => renameSync(join(dir, "src/guard.test.ts"), join(dir, "src/generated/guard.test.ts")));
    expect(result.status).not.toBe(0);
    expect(result.output).toContain("src/guard.test.ts");
    expect(result.pushed).toBe(false);
  });

  it("lets a release change the version but no dependency", () => {
    expect(propose((dir) => { writeFileSync(join(dir, "package.json"), '{"version":"1.1.0"}\n'); }, "release")).toMatchObject({ status: 0, pushed: true });
    expect(propose((dir) => { writeFileSync(join(dir, "package.json"), '{"version":"1.1.0","dependencies":{"x":"1"}}\n'); }, "release").pushed).toBe(false);
  });
});

/**
 * Consumer smoke test — proves the npm package works the way a client app
 * uses it, without publishing anything:
 *
 *   pnpm --filter @revido/kit smoke        (KEEP_SMOKE=1 keeps the temp dir)
 *
 * 1. `pnpm pack` (prepack builds dist/) into a temp dir outside the repo.
 * 2. Check the tarball: only dist/ + fonts/ + eslint/, exports point at shipped files, the
 *    manifest is publishable (publint) and its types resolve (attw).
 * 3. Install it into two fresh apps — Next.js 16 with pnpm (strict layout,
 *    no transpilePackages) and Vite with npm (hoisted layout) — and build them.
 * 4. Lint a deliberately bad Next.js fixture and assert the Kit instructions; run the installed `revido check` on it.
 * 5. Node checks: one React Aria copy, plain Node can import the ESM entries,
 *    Vite emitted the font files, only the app that imports /map ships its loader.
 *    The Next.js app installs pdf.js and sets the loader; the Vite app has no pdf.js at all.
 * 6. Playwright (smoke/*.spec.ts) against both running apps.
 */
import { execFileSync, type ExecFileSyncOptions } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { pdfPackageFields, pdfPackageMentions } from "./build-package";
import { allowedArtifactPath } from "./release-artifact";

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SMOKE = join(KIT, "smoke");
const BIN = join(KIT, "node_modules/.bin");
const TMP = mkdtempSync(join(tmpdir(), "kit-smoke-"));

const run = (cmd: string, args: string[], opts: ExecFileSyncOptions = {}) => {
  console.log(`\n$ ${cmd} ${args.join(" ")}${opts.cwd ? `   (in ${opts.cwd})` : ""}`);
  return execFileSync(cmd, args, { stdio: "inherit", ...opts });
};
const output = (cmd: string, args: string[], opts: ExecFileSyncOptions = {}) =>
  execFileSync(cmd, args, { encoding: "utf8", ...opts }) as string;

function fail(problems: string[]): never {
  throw new Error(`Kit smoke test failed:\n  - ${problems.join("\n  - ")}`);
}

function checkTarball(tgz: string) {
  const entries = output("tar", ["-tzf", tgz]).trim().split("\n");
  const problems = entries.filter((e) => !allowedArtifactPath.test(e)).map((e) => `unexpected file in tarball: ${e}`);
  for (const must of ["package/LICENSE", "package/THIRD_PARTY_NOTICES.md", "package/fonts/LICENSE.txt", "package/skills/revido-kit/SKILL.md", "package/dist/generated/examples.js", "package/dist/generated/examples.d.ts", "package/dist/generated/registry.json", "package/dist/generated/docs/index.json", "package/dist/generated/docs/button.md", "package/dist/generated/r.json", "package/dist/generated/llms.txt", "package/dist/compose/index.js", "package/dist/compose/index.d.ts", "package/dist/compose/editor-component-map.js", "package/dist/compose/editor-component-map.d.ts", "package/dist/agent/index.js", "package/dist/agent/index.d.ts", "package/dist/manifest/index.js", "package/dist/generated/manifest.json", "package/dist/generated/manifest.js", "package/dist/generated/manifest.agent.js", "package/dist/generated/manifest.runtime.js", "package/dist/generated/manifest.versions.js", "package/dist/index.js", "package/dist/editor/index.js", "package/dist/editor/index.d.ts", "package/dist/map/index.js", "package/dist/map/index.d.ts", "package/dist/next/font.js", "package/dist/css/index.css", "package/eslint/index.js", "package/eslint/index.d.ts", "package/eslint/restrictions.js", "package/eslint/restrictions.d.ts", "package/eslint/restyle.js", "package/eslint/restyle.d.ts", "package/eslint/no-kit-restyle.js", "package/eslint/no-kit-restyle.d.ts", "package/eslint/class-strings.js", "package/eslint/no-margin.js", "package/eslint/no-margin.d.ts", "package/fonts/InterVariable.woff2", "package/CHANGELOG.md"]) {
    if (!entries.includes(must)) problems.push(`tarball is missing ${must}`);
  }

  const extract = join(TMP, "extract");
  mkdirSync(extract, { recursive: true });
  run("tar", ["-xzf", tgz, "-C", extract]);
  const manifest = JSON.parse(readFileSync(join(extract, "package/package.json"), "utf8"));
  const targets = JSON.stringify(manifest.exports);
  if (targets.includes("./src/")) problems.push("packed exports still point at src/ (was it packed with npm instead of pnpm?)");
  if (manifest.private) problems.push("packed manifest is private");
  for (const subpath of ["./examples", "./registry.json", "./docs.json", "./r.json", "./llms.txt", "./llms-full.txt", "./search-index.json", "./docs/*", "./skill", "./next/theme-script"]) {
    if (!manifest.exports[subpath]) problems.push(`published hub entry missing: ${subpath}`);
  }
  if (JSON.stringify({ ...manifest.dependencies, ...manifest.peerDependencies }).includes("workspace:")) {
    problems.push("workspace: ranges leaked into the published manifest");
  }
  for (const field of pdfPackageFields(manifest)) problems.push(`packed manifest mentions pdfjs-dist in ${field}`);
  for (const dir of ["dist", "eslint"]) {
    for (const file of pdfPackageMentions(join(extract, "package", dir))) problems.push(`${dir}/${file} mentions pdfjs-dist outside comments and docs`);
  }
  if (problems.length) fail(problems);

  run(join(BIN, "publint"), ["--strict"], { cwd: join(extract, "package") });
  run(join(BIN, "attw"), [tgz, "--profile", "esm-only", "--entrypoints", ".", "./examples", "./examples/record-drawer", "./compose", "./compose/validate-spec", "./compose/adapters", "./compose/editor", "./phone", "./address", "./agent", "./agent/validate-command", "./manifest", "./editor", "./editor/codec", "./map", "./tokens", "./next", "./next/font", "./next/theme-script", "./email", "./eslint", "./eslint/restrictions", "./eslint/restyle"]);
}

function checkLint(nextDir: string) {
  let status = 0;
  let result = "";
  try {
    result = output("pnpm", ["exec", "eslint", "lint-fixture"], { cwd: nextDir });
  } catch (error) {
    const failed = error as { status?: number; stdout?: Buffer | string; stderr?: Buffer | string };
    if (typeof failed.status !== "number") throw error;
    status = failed.status;
    result = `${failed.stdout?.toString() ?? ""}\n${failed.stderr?.toString() ?? ""}`;
  }
  const problems: string[] = [];
  if (status === 0) problems.push("bad Next.js lint fixture unexpectedly passed");
  for (const expected of ["Raw Tailwind palette color", "Arbitrary colour", "text-primary-text", "Native form/table element", "`Card` owns spacing: `p-4`", "revido-kit/no-kit-restyle"]) {
    if (!result.includes(expected)) problems.push(`lint output is missing ${JSON.stringify(expected)}`);
  }
  if (problems.length) fail([...problems, `lint output:\n${result}`]);
  console.log("[kit smoke] ✓ lint fixture fails with all four Kit instructions and the restyle report");
}

/** The installed command finds the same faults, accepts them once in a baseline, and then fails only on new ones. */
function checkCommand(nextDir: string) {
  const revido = (...args: string[]) => {
    try {
      return { status: 0, text: output("pnpm", ["exec", "revido", "check", ...args], { cwd: nextDir, stdio: ["ignore", "pipe", "pipe"] }) };
    } catch (error) {
      const failed = error as { status?: number; stdout?: string; stderr?: string };
      return { status: failed.status, text: `${failed.stdout ?? ""}${failed.stderr ?? ""}` };
    }
  };
  const bad = join(nextDir, "lint-fixture/bad.tsx");
  const source = readFileSync(bad, "utf8");
  const problems: string[] = [];
  const expectRun = (name: string, run: { status?: number; text: string }, status: number, words: string[]) => {
    if (run.status !== status) problems.push(`revido check, ${name}: exit ${run.status}, expected ${status}\n${run.text}`);
    for (const word of words) if (!run.text.includes(word)) problems.push(`revido check, ${name}: missing ${JSON.stringify(word)}\n${run.text}`);
  };
  expectRun("no baseline", revido(), 1, ["lint-fixture/bad.tsx:", "palette-color", "arbitrary-color", "native-element", "restyle", "Failed."]);
  expectRun("save", revido("--save"), 0, ["Saved kit-baseline.json"]);
  expectRun("baseline", revido(), 0, ["Passed."]);
  writeFileSync(bad, source.replace("<button>x</button>", "<button>x</button><button>y</button>"));
  expectRun("new finding", revido(), 1, ["native-element", "2 found, 1 allowed"]);
  writeFileSync(bad, source);
  if (problems.length) fail(problems);
  console.log("[kit smoke] ✓ the installed revido check fails on new findings only");
}

function stageFixture(name: "next" | "vite", tgz: string) {
  const dir = join(TMP, name);
  cpSync(join(SMOKE, name), dir, { recursive: true });
  cpSync(join(SMOKE, "shared/demo.tsx"), join(dir, name === "next" ? "app/demo.tsx" : "src/demo.tsx"));
  cpSync(join(SMOKE, "shared/map-demo.tsx"), join(dir, name === "next" ? "app/map-demo.tsx" : "src/map-demo.tsx"));
  const source = join(dir, name === "next" ? "app" : "src");
  for (const file of ["pdf-demo.tsx", "pdf-file.ts", ...(name === "next" ? ["pdf-loader.ts"] : [])]) cpSync(join(SMOKE, "shared", file), join(source, file));
  const pkgPath = join(dir, "package.json");
  writeFileSync(pkgPath, readFileSync(pkgPath, "utf8").replace("KIT_TARBALL", tgz));
  // The hub entry includes editor examples, so install its optional peers only
  // in these hub fixtures. Core isolation is checked separately below.
  const fixture = JSON.parse(readFileSync(pkgPath, "utf8"));
  const kit = JSON.parse(readFileSync(join(KIT, "package.json"), "utf8"));
  for (const [name, version] of Object.entries(kit.peerDependencies)) {
    if (name.startsWith("@tiptap/")) fixture.dependencies[name] = version;
  }
  for (const peer of ["@internationalized/date", "react-aria-components"]) {
    fixture.dependencies[peer] = kit.dependencies[peer];
  }
  writeFileSync(pkgPath, JSON.stringify(fixture, null, 2) + "\n");
  return dir;
}

/** Compile the exact source copied from the installed registry and component docs. */
function stageRecipes(dir: string, sourceDir: string) {
  const dirPath = join(dir, sourceDir, "kit-recipes");
  mkdirSync(dirPath, { recursive: true });
  const installed = join(dir, "node_modules/@revido/kit/dist/generated");
  const registry = JSON.parse(readFileSync(join(installed, "registry.json"), "utf8")) as {
    components: { slug: string; examples: { recipe?: string }[] }[];
  };
  let count = 0;
  const copied = new Map<string, string>();
  for (const { slug, examples } of registry.components) {
    const markdown = readFileSync(join(installed, "docs", `${slug}.md`), "utf8");
    for (const [index, example] of examples.entries()) {
      if (example.recipe === undefined) continue;
      if (!markdown.includes(example.recipe)) throw new Error(`Recipe differs from published Markdown: ${slug}`);
      writeFileSync(join(dirPath, `${slug}-${index}.tsx`), example.recipe + "\n");
      if (!copied.has(slug)) copied.set(slug, `${slug}-${index}`);
      count++;
    }
  }
  if (count === 0) throw new Error("The packed Kit declares no runnable recipes");
  const demoPath = join(dir, sourceDir, "demo.tsx");
  let demo = readFileSync(demoPath, "utf8");
  const recipes = [
    ["field-description", "FieldDescriptionRecipe", "fieldDescriptionExample"],
    ["date-range-picker", "DateRangeRecipe", "rangeExample"],
    ["editor-read-only", "ReadOnlyRecipe", "readOnlyExample"],
    ["checkbox-group", "CheckboxGroupRecipe"],
    ["kit-theme-scope", "ThemeScopeRecipe"],
  ] as const;
  for (const [slug, name, alias] of recipes) {
    const file = copied.get(slug);
    if (!file) throw new Error(`The packed Kit is missing the ${slug} recipe`);
    demo = demo.replace('"use client";', `"use client";\nimport ${name} from "./kit-recipes/${file}";`);
    if (alias) demo = demo.replace(`{${alias}.preview?.()}`, `<${name} />`);
    else demo = demo.replace('<section aria-label="Packaged component examples" className="grid min-w-0 gap-4">', `$&\n          <${name} />`);
  }
  writeFileSync(demoPath, demo);
  console.log(`[kit smoke] staged ${count} exact recipes in ${sourceDir}`);
}

function nodeChecks(nextDir: string, viteDir: string) {
  const problems: string[] = [];
  const store = readdirSync(join(nextDir, "node_modules/.pnpm"));
  for (const pkg of ["react-aria@", "react-aria-components@"]) {
    const copies = new Set(store.filter((d) => d.startsWith(pkg)).map((d) => d.split("_")[0]));
    if (copies.size !== 1) problems.push(`expected one ${pkg.slice(0, -1)} version, found ${[...copies].join(", ")}`);
  }
  // A fresh Node process rejects every agent/TipTap module before loading
  // compose. This checks actual transitive ESM loading in the packed consumer.
  const composeScript = `
    import { createRequire, register } from "node:module";
    register("data:text/javascript," + encodeURIComponent(\`
      export async function resolve(specifier, context, nextResolve) {
        if (specifier.startsWith("@tiptap/")) throw new Error("Compose must not load TipTap: " + specifier);
        const resolved = await nextResolve(specifier, context);
        if (resolved.url.includes("/dist/agent/")) throw new Error("Compose must not load agent: " + resolved.url);
        return resolved;
      }
    \`), import.meta.url);
    const require = createRequire(import.meta.url);
    const badgeExample = await import("@revido/kit/examples/badge");
    if (badgeExample.meta.component !== "Badge" || !Array.isArray(badgeExample.examples)) throw new Error("Individual Badge example is missing");
    const { manifest } = await import("@revido/kit/manifest");
    const { validateSpec, KitRenderer } = await import("@revido/kit/compose");
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const spec = { kitVersion: manifest.kitVersion, schemaVersion: 1, root: "ready", elements: { ready: { type: "Badge", props: { tone: "success", children: "Portable composition" } } } };
    if (!validateSpec(manifest, spec).ok) throw new Error("Compose cannot validate a portable spec");
    const html = renderToStaticMarkup(createElement(KitRenderer, { manifest, spec }));
    if (!html.includes("Portable composition") || !html.includes('data-slot="badge"')) throw new Error("Compose cannot render a Kit component");
    const invalid = { ...spec, elements: { ready: { type: "MissingSmokeWidget", props: {} } } };
    const placeholder = renderToStaticMarkup(createElement(KitRenderer, { manifest, spec: invalid }));
    if (!placeholder.includes("render MissingSmokeWidget")) throw new Error("Compose hid an invalid node");
  `;
  // Plain Node ESM: every relative import must be fully specified.
  const script = `
    import { createRequire, register } from "node:module";
    register("data:text/javascript," + encodeURIComponent(\`
      export async function resolve(specifier, context, nextResolve) {
        if (specifier.startsWith("@tiptap/")) throw new Error("Core must not load TipTap: " + specifier);
        return nextResolve(specifier, context);
      }
    \`), import.meta.url);
    const require = createRequire(import.meta.url);
    const { manifest, getComponent, extendManifest } = await import("@revido/kit/manifest");
    await import("@revido/kit/editor/codec");
    await import("@revido/kit/compose/validate-spec");
    await import("@revido/kit/compose/adapters");
    const phone = await import("@revido/kit/phone");
    const address = await import("@revido/kit/address");
    if (!address.validatePostcode("NL", "1012 LG") || address.validatePostcode("NL", "0123 AB") || address.addressFormatFor("US").subdivisions.length < 50) throw new Error("Address entry cannot validate on the server");
    if (!phone.isValidPhoneNumber("06 12345678", "NL") || phone.parsePhoneNumber("0031 20 123 4567")?.e164 !== "+31201234567") throw new Error("Phone entry cannot validate on the server");
    await import("@revido/kit/agent/validate-command");
    if (manifest.schemaVersion !== 1 || getComponent("Editor").import !== "@revido/kit/editor") throw new Error("Manifest entry is incomplete");
    const map = await import("@revido/kit/map");
    if (typeof map.MapView !== "function" || getComponent("MapView").import !== "@revido/kit/map") throw new Error("Map entry is incomplete");
    if (extendManifest(manifest, []).components.length !== manifest.components.length) throw new Error("Manifest extension failed");
    const { readFileSync } = await import("node:fs");
    const json = JSON.parse(readFileSync(require.resolve("@revido/kit/manifest.json"), "utf8"));
    if (json.components.length !== manifest.components.length) throw new Error("Published manifest JSON differs");
    const { validateCommand, resolvePolicy } = await import("@revido/kit/agent");
    const command = { id: "smoke", idempotencyKey: "smoke-once", target: { view: "tabs", instance: "smoke-tabs" }, action: "tabs.select", args: { key: "overview" }, actor: { kind: "agent", id: "rev", name: "Rev" } };
    const validation = validateCommand(manifest, command);
    if (!validation.ok || resolvePolicy({}, validation.action) !== "apply") throw new Error("Agent entry cannot validate a declared command without editor peers");
    await import("@revido/kit/tokens"); await import("@revido/kit/email"); await import("@revido/kit");
  `;
  try {
    // pnpm exports NODE_PATH pointing at the workspace's package store; a real
    // consumer has none, so drop it or the workspace's TipTap leaks in.
    const consumerEnv = { ...process.env };
    delete consumerEnv.NODE_PATH;
    execFileSync("node", ["--input-type=module", "-e", composeScript], { cwd: viteDir, stdio: "pipe", env: consumerEnv });
    execFileSync("node", ["--input-type=module", "-e", script], { cwd: viteDir, stdio: "pipe", env: consumerEnv });
  } catch (error) {
    problems.push(`Node could not import the Kit's ESM entries: ${(error as { stderr?: Buffer }).stderr?.toString().split("\n").filter(Boolean).slice(0, 8).join("\n")}`);
  }
  const hubScript = `
    import { createRequire } from "node:module";
    import { readFileSync } from "node:fs";
    const require = createRequire(import.meta.url);
    const { kitExamples } = await import("@revido/kit/examples");
    const { RecordDrawerShowcase } = await import("@revido/kit/examples/record-drawer");
    if (typeof RecordDrawerShowcase !== "function") throw new Error("Missing published record drawer showcase");
    const registry = JSON.parse(readFileSync(require.resolve("@revido/kit/registry.json"), "utf8"));
    const docs = JSON.parse(readFileSync(require.resolve("@revido/kit/docs.json"), "utf8"));
    JSON.parse(readFileSync(require.resolve("@revido/kit/r.json"), "utf8"));
    if (!kitExamples || registry.components.length < 1 || !docs.components.button) throw new Error("Installed hub data is incomplete");
    if (!readFileSync(require.resolve("@revido/kit/llms.txt"), "utf8").includes("Revido Kit")) throw new Error("Missing llms.txt");
    if (!readFileSync(require.resolve("@revido/kit/docs/button.md"), "utf8").includes("Button")) throw new Error("Missing Markdown");
  `;
  execFileSync("node", ["--input-type=module", "-e", hubScript], { cwd: viteDir, stdio: "inherit" });
  if (existsSync(join(viteDir, "node_modules/pdfjs-dist"))) problems.push("installing the Kit also installed pdfjs-dist");
  if (!existsSync(join(nextDir, "node_modules/pdfjs-dist"))) problems.push("the app that previews PDFs with pdf.js did not install it");
  const assets = readdirSync(join(viteDir, "dist/assets"));
  if (!assets.some((a) => a.endsWith(".woff2"))) problems.push("Vite did not emit the Inter woff2 files from css/fonts.css");
  const callsGoogle = (page: string) => {
    const bundle = join(viteDir, "dist", page, "assets");
    return readdirSync(bundle).some((file) => file.endsWith(".js") && readFileSync(join(bundle, file), "utf8").includes("/maps/api/js"));
  };
  if (callsGoogle("no-map")) problems.push("an app that does not import @revido/kit/map still ships the Google Maps loader");
  // Without this the check above would also pass if the address moved or the bundle were somewhere else.
  if (!callsGoogle("map")) problems.push("the app that imports @revido/kit/map does not ship the Google Maps loader");
  if (problems.length) fail(problems);
}

function main() {
  console.log(`[kit smoke] working in ${TMP}`);
  const index = process.argv.indexOf("--tarball");
  if (index !== -1 && (!process.argv[index + 1] || process.argv[index + 1]!.startsWith("--"))) throw new Error("--tarball requires a path");
  if (index === -1) run("pnpm", ["pack", "--pack-destination", TMP], { cwd: KIT });
  const tgz = index === -1 ? join(TMP, readdirSync(TMP).find((f) => f.endsWith(".tgz"))!) : resolve(process.argv[index + 1]!);
  checkTarball(tgz);

  const nextDir = stageFixture("next", tgz);
  const viteDir = stageFixture("vite", tgz);
  run("pnpm", ["install", "--ignore-workspace", "--no-frozen-lockfile", "--config.auto-install-peers=false"], { cwd: nextDir });
  stageRecipes(nextDir, "app");
  run("pnpm", ["build"], { cwd: nextDir, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
  checkLint(nextDir);
  checkCommand(nextDir);
  run("npm", ["install", "--no-audit", "--no-fund"], { cwd: viteDir });
  stageRecipes(viteDir, "src");
  run("npm", ["run", "build"], { cwd: viteDir });

  nodeChecks(nextDir, viteDir);
  if (!process.argv.includes("--no-browser")) {
    run(join(BIN, "playwright"), ["test", "-c", join(SMOKE, "playwright.config.ts")], {
      cwd: KIT, env: { ...process.env, SMOKE_DIR: TMP },
    });
  } else console.log("[kit smoke] browser/server stage skipped (--no-browser)");
  console.log("\n[kit smoke] ✓ the packed Kit works in Next.js and Vite");
}

try {
  main();
} finally {
  if (process.env.KEEP_SMOKE) console.log(`[kit smoke] kept ${TMP}`);
  else rmSync(TMP, { recursive: true, force: true });
}

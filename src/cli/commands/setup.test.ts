import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { addImport, addKitLint, lintStep, providerStep, scriptStep, buildRunsCheck } from "./setup";

const temps: string[] = [];
afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, { recursive: true, force: true });
});
function folder(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "revido-setup-"));
  temps.push(dir);
  for (const [file, content] of Object.entries({ ".git/HEAD": "", ...files })) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), content);
  }
  return dir;
}

const ENTRY = '...kitEslint({ tailwindEntry: "src/app.css" })';
const IMPORT = 'import { kitEslint } from "@revido/kit/eslint";';

describe("addKitLint", () => {
  it.each([
    ["a plain list", 'import a from "a";\n\nexport default [\n  a,\n];\n', `import a from "a";\n${IMPORT}\n\nexport default [\n  a,\n  ${ENTRY},\n];\n`],
    ["a list without a last comma", "export default [a]\n", `${IMPORT}\nexport default [a,\n  ${ENTRY},\n]\n`],
    ["an empty list", "export default [];\n", `${IMPORT}\nexport default [\n  ${ENTRY},\n];\n`],
    ["defineConfig with a list", 'import { defineConfig } from "eslint/config";\nexport default defineConfig([\n  ...next,\n]);\n', `import { defineConfig } from "eslint/config";\n${IMPORT}\nexport default defineConfig([\n  ...next,\n  ${ENTRY},\n]);\n`],
    ["a call with entries", "import t from 't';\nexport default t.config(\n  { ignores: ['a[', \"b)\"] }, // the end ]\n  { rules: {} }\n);\n", `import t from 't';\n${IMPORT}\nexport default t.config(\n  { ignores: ['a[', "b)"] }, // the end ]\n  { rules: {} },\n  ${ENTRY},\n);\n`],
    ["a named list", "const config = [\n  a, // last\n];\n\nexport default config;\n", `${IMPORT}\nconst config = [\n  a, // last\n  ${ENTRY},\n];\n\nexport default config;\n`],
    ["a list below one in a comment", "// export default [old];\n/* export default [ */\nconst c = [a];\nexport default c;\n", `${IMPORT}\n// export default [old];\n/* export default [ */\nconst c = [a,\n  ${ENTRY},\n];\nexport default c;\n`],
    ["a list with brackets in a pattern", "export default [\n  { rules: { id: ['error', /^[A-Z_]\\]/u] } },\n];\n", `${IMPORT}\nexport default [\n  { rules: { id: ['error', /^[A-Z_]\\]/u] } },\n  ${ENTRY},\n];\n`],
  ])("adds the rules at the end of %s", (_name, before, after) => {
    expect(addKitLint(before, ENTRY)).toBe(after);
  });

  it.each(["export default makeConfig();\n", "export default async () => [];\n", "module.exports = [];\n", "export default [{ a: `${b ? `[` : c}` }];\n"])("leaves %s to a person", (code) => {
    expect(addKitLint(code, ENTRY)).toBeUndefined();
  });
});

describe("addKitLint in long files", () => {
  it.each([["comment", "/*", "*/"], ["template", "const old = `", "`;"]])("skips a long %s", (_name, open, end) => {
    const long = `${open}\n${"old rules\n".repeat(5000)}export default [old];\n${end}\n`;
    expect(addKitLint(`${long}export default [a];\n`, ENTRY)).toContain(`export default [a,\n  ${ENTRY},\n];`);
  });
});

describe("addImport", () => {
  it("goes below the last import, also one over several lines", () => {
    expect(addImport('import {\n  a,\n} from "a";\nimport "./x.css";\n\nrun();\n', 'import b from "b";')).toBe('import {\n  a,\n} from "a";\nimport "./x.css";\nimport b from "b";\n\nrun();\n');
  });

  it("leaves imports in comments and templates alone", () => {
    const code = '/**\nimport x from "y";\n*/\nimport a from "a"; // why\nconst t = `\nimport c from "c";\n`;\n';
    expect(addImport(code, 'import b from "b";')).toBe('/**\nimport x from "y";\n*/\nimport a from "a"; // why\nimport b from "b";\nconst t = `\nimport c from "c";\n`;\n');
    expect(addImport('// The root.\n"use client";\nrun();\n', 'import b from "b";')).toBe('// The root.\n"use client";\nimport b from "b";\nrun();\n');
  });

  it("stays below a directive and keeps Windows line endings", () => {
    expect(addImport('"use client";\r\nrun();\r\n', 'import b from "b";')).toBe('"use client";\r\nimport b from "b";\r\nrun();\r\n');
  });
});

describe("lintStep", () => {
  it("does not replace an app's own list of a rule the Kit uses too", () => {
    const dir = folder({ "eslint.config.mjs": 'export default [{ rules: { "no-restricted-imports": ["error", "lodash"] } }];\n' });
    const step = lintStep(dir, "src/app.css");
    expect(step.edit).toBeUndefined();
    expect(step.manual).toContain("eslint.config.mjs has its own no-restricted-imports");
  });

  it("gives the stylesheet from the folder of a config above the app, and reads JavaScript in a new one", () => {
    const dir = folder({ "eslint.config.mjs": "export default [];\n", "apps/web/package.json": "{}" });
    expect(lintStep(join(dir, "apps/web"), "src/app.css").manual).toContain('tailwindEntry: "apps/web/src/app.css"');
    expect(lintStep(folder({}), "src/app.css").edit?.content).toContain("**/*.{ts,tsx,js,jsx}");
  });
});

describe("providerStep", () => {
  const layout = (body: string) => folder({ "app/layout.tsx": `export default function Layout({ children }: { children: React.ReactNode }) {\n  return <html lang="en">${body}</html>;\n}\n` });

  it.each([
    ["the page alone", '<body className={cn("a", { b: true })}>\n{children}\n</body>', "<NextKitProvider>{children}</NextKitProvider>\n</body>"],
    ["a page beside a comment in another place", "{/* {children} */}<body>{ children }</body>", "<body><NextKitProvider>{ children }</NextKitProvider></body>"],
  ])("goes around %s", (_name, body, expected) => {
    expect(providerStep(layout(body), "next").edit?.content).toContain(expected);
  });

  it.each(["<body><Header />{children}</body>", "<body><main>{children}</main><Toaster /></body>", "<body>{children}{modal}</body>", "<body>{/* {children} */}</body>"])("leaves %s to a person", (body) => {
    const step = providerStep(layout(body), "next");
    expect(step.edit).toBeUndefined();
    expect(step.manual).toContain("also what stands beside the page");
  });

  it("goes around the app of Vite, but not between its neighbors", () => {
    const main = (tree: string) => providerStep(folder({ "src/main.tsx": `import App from "./App";\ncreateRoot(root).render(${tree});\n` }), "vite").edit?.content;
    expect(main("<App />")).toContain("render(<KitProvider><App /></KitProvider>)");
    expect(main("\n  <StrictMode>\n    <App />\n  </StrictMode>,\n")).toContain("    <KitProvider><App /></KitProvider>\n  </StrictMode>");
    expect(main("<><App /><Toaster /></>")).toBeUndefined();
    expect(main("<><Top></Top><App /></>")).toBeUndefined();
    expect(main('<StrictMode><Query client={client} label="a > b"><App /></Query></StrictMode>')).toContain("<KitProvider><App /></KitProvider></Query></StrictMode>");
    expect(main("<StrictMode><Query><App /></Query><Toaster /></StrictMode>")).toBeUndefined();
    expect(main("<StrictMode><Toaster /><Query><App /></Query></StrictMode>")).toBeUndefined();
    expect(main("isLoading ? <Loading /> : <App />")).toBeUndefined();
    expect(main('<RouterProvider router={createBrowserRouter([{ path: "/", element: <App />, errorElement: <ErrorPage /> }])} />')).toBeUndefined();
  });

  it("does not edit a string that looks like the page", () => {
    const code = 'const text = "<body>{children}</body>";\nexport default ({ children }) => <html><body><Shell>{children}</Shell></body></html>;\n';
    expect(providerStep(folder({ "app/layout.tsx": code }), "next").edit).toBeUndefined();
  });

  it("reads a long file without tags in a moment", () => {
    const start = performance.now();
    providerStep(folder({ "src/main.tsx": `${"x".repeat(60_000)}> <App />)` }), "vite");
    providerStep(folder({ "src/main.tsx": `${"x ".repeat(30_000)}> <App />)` }), "vite");
    expect(performance.now() - start).toBeLessThan(2000);
  });
});

describe("scriptStep", () => {
  it("adds one line and leaves the rest of the file as it is", () => {
    const text = '{\r\n  "files": ["a", "b"],\r\n  "scripts": {\r\n    "dev": "vite"\r\n  }\r\n}\r\n';
    expect(scriptStep(folder({ "package.json": text }))?.edit?.content).toBe(text.replace('"vite"', '"vite",\r\n    "kit:check": "revido check"'));
    expect(scriptStep(folder({ "package.json": "{}\n" }))?.edit?.content).toBe('{\n  "scripts": {\n    "kit:check": "revido check"\n  }\n}\n');
  });

  it("lets the build stop on a screen that does not follow the Kit", () => {
    const text = '{\n  "scripts": {\n    "build": "next build",\n    "dev": "next dev"\n  }\n}\n';
    const step = scriptStep(folder({ "package.json": text }));
    expect(step?.edit?.content).toBe(text.replace('"next build"', '"revido check && next build"').replace('"next dev"', '"next dev",\n    "kit:check": "revido check"'));
    expect(step?.manual).toContain("check --save");
    // An app that an earlier Kit set up has the script, but builds without it.
    const before = folder({ "package.json": '{ "scripts": { "build": "vite build", "kit:check": "revido check" } }\n' });
    expect(buildRunsCheck(before)).toBe(false);
    expect(JSON.parse(scriptStep(before)!.edit!.content)).toEqual({ scripts: { build: "revido check && vite build", "kit:check": "revido check" } });
  });

  it("sees a build that runs the check by another name", () => {
    for (const scripts of [{ build: "revido check && vite build" }, { build: "npx @revido/kit check && vite build" }, { build: "pnpm kit:check && vite build", "kit:check": "revido check" }, { prebuild: "npm run lint", lint: "eslint . && revido check", build: "next build" }, { dev: "vite", "kit:check": "revido check" }, { build: "run-s kit:check bundle", bundle: "vite build", "kit:check": "revido check" }, { build: "npm run -s kit:check && vite build", "kit:check": "npx revido check" }]) {
      const dir = folder({ "package.json": JSON.stringify({ scripts }) });
      expect(buildRunsCheck(dir), JSON.stringify(scripts)).toBe(true);
      expect(scriptStep(dir)?.edit, JSON.stringify(scripts)).toBeUndefined();
    }
    expect(buildRunsCheck(folder({ "package.json": '{ "scripts": { "build": "revido check-types && vite build" } }' }))).toBe(false);
    expect(buildRunsCheck(folder({ "package.json": '{ "scripts": { "build": "pnpm kit:check-all", "kit:check": "revido check", "kit:check-all": "pnpm build" } }' }))).toBe(false);
  });

  it("keeps a script of that name", () => {
    expect(scriptStep(folder({ "package.json": '{ "scripts": { "kit:check": "node my-check.js" } }' }))?.edit).toBeUndefined();
  });
});

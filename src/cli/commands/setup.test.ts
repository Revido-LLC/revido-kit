import { describe, expect, it } from "vitest";
import { addImport, addKitLint } from "./setup";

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
  ])("adds the rules at the end of %s", (_name, before, after) => {
    expect(addKitLint(before, ENTRY)).toBe(after);
  });

  it.each(["export default makeConfig();\n", "export default async () => [];\n", "module.exports = [];\n"])("leaves %s to a person", (code) => {
    expect(addKitLint(code, ENTRY)).toBeUndefined();
  });
});

describe("addImport", () => {
  it("goes below the last import, also one over several lines", () => {
    expect(addImport('import {\n  a,\n} from "a";\nimport "./x.css";\n\nrun();\n', 'import b from "b";')).toBe('import {\n  a,\n} from "a";\nimport "./x.css";\nimport b from "b";\n\nrun();\n');
  });

  it("stays below a directive and keeps Windows line endings", () => {
    expect(addImport('"use client";\r\nrun();\r\n', 'import b from "b";')).toBe('"use client";\r\nimport b from "b";\r\nrun();\r\n');
  });
});

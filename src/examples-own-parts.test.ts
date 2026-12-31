import { globSync, readFileSync } from "node:fs";
import * as parser from "@typescript-eslint/parser";
import { Linter } from "eslint";
import { expect, it } from "vitest";
import noOwnPart from "../eslint/no-own-part.js";

// People and agents copy the examples, so an example uses the part and never writes it again.
it("uses the Kit's own parts in every example", () => {
  const linter = new Linter();
  const files = globSync("src/**/*.{examples,demo,recipe}.tsx");
  expect(files.length).toBeGreaterThan(100);
  const found = files.flatMap((file) => linter.verify(readFileSync(file, "utf8"), {
    files: ["**/*.tsx"],
    linterOptions: { reportUnusedDisableDirectives: "off" },
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { "revido-kit": { rules: { "no-own-part": noOwnPart as never } } },
    rules: { "revido-kit/no-own-part": ["error", { importSources: ["../*", "./*"] }] },
  }, file).filter(({ ruleId, fatal }) => fatal || ruleId === "revido-kit/no-own-part").map(({ line, message }) => `${file}:${line} ${message}`));
  expect(found).toEqual([]);
}, 60_000);

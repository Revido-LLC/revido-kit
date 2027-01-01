import { globSync, readFileSync } from "node:fs";
import * as parser from "@typescript-eslint/parser";
import { Linter } from "eslint";
import { expect, it } from "vitest";
import noMisuse from "../eslint/no-misuse.js";
import noOwnPart from "../eslint/no-own-part.js";

const RULES = ["revido-kit/no-own-part", "revido-kit/no-misuse"];

// People and agents copy the examples, so an example uses the part, never writes it again, and gives it what it needs.
it("uses the Kit's own parts in every example, and uses them right", () => {
  const linter = new Linter();
  const files = globSync("src/**/*.{examples,demo,recipe}.tsx");
  expect(files.length).toBeGreaterThan(100);
  const found = files.flatMap((file) => linter.verify(readFileSync(file, "utf8"), {
    files: ["**/*.tsx"],
    linterOptions: { reportUnusedDisableDirectives: "off" },
    languageOptions: { parser, parserOptions: { ecmaFeatures: { jsx: true } } },
    plugins: { "revido-kit": { rules: { "no-own-part": noOwnPart as never, "no-misuse": noMisuse as never } } },
    rules: Object.fromEntries(RULES.map((rule) => [rule, ["error", { importSources: ["../*", "./*"] }]])),
  }, file).filter(({ ruleId, fatal }) => fatal || RULES.includes(ruleId ?? "")).map(({ line, message }) => `${file}:${line} ${message}`));
  expect(found).toEqual([]);
}, 60_000);

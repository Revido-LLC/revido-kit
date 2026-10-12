import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

describe("optional agent package entry", () => {
  it("publishes matching source, JavaScript and type exports", () => {
    const pkg = JSON.parse(readFileSync(resolve(__dirname, "../../package.json"), "utf8"));
    expect(pkg.exports["./agent"]).toBe("./src/agent/index.ts");
    expect(pkg.publishConfig.exports["./agent"]).toEqual({ types: "./dist/agent/index.d.ts", default: "./dist/agent/index.js" });
  });
  it("keeps agent and editor modules outside the core runtime import graph", () => {
    const root = resolve(__dirname, "..");
    const seen = new Set<string>();
    const visit = (file: string) => {
      if (seen.has(file)) return;
      seen.add(file);
      const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
      for (const statement of source.statements) {
        if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
        if (ts.isExportDeclaration(statement) && statement.isTypeOnly || ts.isImportDeclaration(statement) && statement.importClause?.isTypeOnly) continue;
        const specifier = statement.moduleSpecifier;
        if (!specifier || !ts.isStringLiteral(specifier) || !specifier.text.startsWith(".")) continue;
        const base = resolve(dirname(file), specifier.text.replace(/\.js$/, ""));
        const dependency = [base + ".ts", base + ".tsx", resolve(base, "index.ts"), resolve(base, "index.tsx")].find(existsSync);
        if (!dependency) continue;
        expect(dependency).not.toMatch(/\/src\/(agent|compose|editor|manifest)\//);
        visit(dependency);
      }
    };
    visit(resolve(root, "index.ts"));
  });
});

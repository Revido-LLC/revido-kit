import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

function isTypeOnly(statement: ts.ImportDeclaration | ts.ExportDeclaration): boolean {
  if (ts.isExportDeclaration(statement)) {
    const names = statement.exportClause;
    return statement.isTypeOnly || Boolean(names && ts.isNamedExports(names) && names.elements.length > 0 && names.elements.every((item) => item.isTypeOnly));
  }
  const clause = statement.importClause;
  const names = clause?.namedBindings;
  return clause?.isTypeOnly === true || Boolean(!clause?.name && names && ts.isNamedImports(names) && names.elements.length > 0 && names.elements.every((item) => item.isTypeOnly));
}

describe("optional compose package entry", () => {
  it("publishes matching source, JavaScript and type exports", () => {
    const pkg = JSON.parse(readFileSync(resolve(__dirname, "../../package.json"), "utf8"));
    expect(pkg.exports["./compose"]).toBe("./src/compose/index.ts");
    expect(pkg.publishConfig.exports["./compose"]).toEqual({ types: "./dist/compose/index.d.ts", default: "./dist/compose/index.js" });
  });

  it("publishes editor registration through a separate optional entry", () => {
    const pkg = JSON.parse(readFileSync(resolve(__dirname, "../../package.json"), "utf8"));
    expect(pkg.exports["./compose/editor"]).toBe("./src/compose/editor-component-map.ts");
    expect(pkg.publishConfig.exports["./compose/editor"]).toEqual({ types: "./dist/compose/editor-component-map.d.ts", default: "./dist/compose/editor-component-map.js" });
  });

  it("loads compose without agent modules or TipTap peers", () => {
    const root = resolve(__dirname, "..");
    const entry = resolve(root, "compose/index.ts");
    expect(existsSync(entry), "compose source entry").toBe(true);
    if (!existsSync(entry)) return;
    const seen = new Set<string>();
    const visit = (file: string) => {
      if (seen.has(file)) return;
      seen.add(file);
      const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
      for (const statement of source.statements) {
        if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
        if (isTypeOnly(statement)) continue;
        const specifier = statement.moduleSpecifier;
        if (!specifier || !ts.isStringLiteral(specifier)) continue;
        expect(specifier.text, file).not.toMatch(/^@tiptap\//);
        if (!specifier.text.startsWith(".")) continue;
        const base = resolve(dirname(file), specifier.text.replace(/\.js$/, ""));
        const dependency = [base + ".ts", base + ".tsx", resolve(base, "index.ts"), resolve(base, "index.tsx")].find(existsSync);
        if (!dependency) continue;
        expect(dependency, file).not.toMatch(/\/src\/agent\//);
        // The codec's media URL validator is pure and has no optional editor peers.
        expect(dependency, file).not.toMatch(/\/src\/editor\/(?!codec\/|media-url\.ts$)/);
        visit(dependency);
      }
    };
    visit(entry);
  });
});

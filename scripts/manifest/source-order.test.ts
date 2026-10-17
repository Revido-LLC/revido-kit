import ts from "typescript";
import { describe, expect, it } from "vitest";
import { literalComparator, sortLiteralRuns, sortPropsBySource } from "./source-order";

function declarationOf(source: string, name: string) {
  const file = ts.createSourceFile("props.ts", source, ts.ScriptTarget.Latest, true);
  const host = ts.createCompilerHost({});
  const original = host.getSourceFile.bind(host);
  host.getSourceFile = (fileName, ...rest) => (fileName === "props.ts" ? file : original(fileName, ...rest));
  const checker = ts.createProgram(["props.ts"], { noLib: true }, host).getTypeChecker();
  let found: ts.Declaration | undefined;
  const visit = (node: ts.Node) => { if (ts.isPropertySignature(node) && node.name.getText() === name) found = node; ts.forEachChild(node, visit); };
  visit(file);
  return { checker, declaration: found };
}

describe("literal ordering", () => {
  it("follows the declaration, including aliases, then falls back to alphabetical", () => {
    const { checker, declaration } = declarationOf(`type Tone = "warm" | "cold"; interface P { tone: Tone | "neutral"; other: "z" | "a" }`, "tone");
    const compare = literalComparator(checker, declaration);
    expect(["neutral", "cold", "extra", "warm", "alpha"].sort(compare)).toEqual(["warm", "cold", "neutral", "alpha", "extra"]);
  });

  it("sorts printed literal runs without touching other text", () => {
    const compare = literalComparator(ts.createProgram([], {}).getTypeChecker(), undefined);
    expect(sortLiteralRuns(`"b" | "a" | undefined`, compare)).toBe(`"a" | "b" | undefined`);
    expect(sortLiteralRuns(`Array<"y" | "x"> | string`, compare)).toBe(`Array<"x" | "y"> | string`);
  });
});

/** A program over in-memory files; paths under /node_modules/ count as dependencies. */
function programOf(files: Record<string, string>) {
  const host = ts.createCompilerHost({});
  const original = host.getSourceFile.bind(host);
  host.getSourceFile = (fileName, ...rest) => (fileName in files ? ts.createSourceFile(fileName, files[fileName]!, ts.ScriptTarget.Latest, true) : original(fileName, ...rest));
  host.fileExists = (fileName) => fileName in files;
  host.readFile = (fileName) => files[fileName];
  return ts.createProgram(Object.keys(files), { noLib: true, types: [] }, host);
}

describe("sortPropsBySource", () => {
  it("orders Kit props before dependency props, then by file path and declaration offset, with the name breaking ties", () => {
    // Script files (no imports) share one global scope, so no module resolution is involved.
    const program = programOf({
      "/kit/b.ts": "interface B { bSecond: string; bFirst: string }",
      "/kit/a.ts": "interface A { aSecond: string; aFirst: string }",
      "/kit/node_modules/dep/index.d.ts": "interface Dep { depOnly: string }",
      "/kit/props.ts": 'type Mapped<K extends string> = { [P in K]: string }; type Props = Dep & B & A & Mapped<"zMapped" | "yMapped">;',
    });
    const checker = program.getTypeChecker();
    const alias = program.getSourceFile("/kit/props.ts")!.statements.filter(ts.isTypeAliasDeclaration).find((entry) => entry.name.text === "Props")!;
    const props = checker.getPropertiesOfType(checker.getTypeAtLocation(alias.name));
    // a.ts before b.ts (path), aSecond before aFirst (offset); the dependency and the declaration-less
    // mapped members sort after every Kit prop, the mapped ones (no file, no offset) by name.
    expect(sortPropsBySource([...props].reverse()).map((prop) => prop.name)).toEqual(["aSecond", "aFirst", "bSecond", "bFirst", "yMapped", "zMapped", "depOnly"]);
  });
});

import ts from "typescript";
import { describe, expect, it } from "vitest";
import { literalComparator, sortLiteralRuns } from "./source-order";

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

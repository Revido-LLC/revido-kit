import ts from "typescript";
import { describe, expect, it } from "vitest";
import { literalKey, memberComparator, sortPropsBySource, sortUnionText, sourceDeclarations } from "./source-order";

function declarationOf(source: string, name: string) {
  const file = ts.createSourceFile("props.ts", source, ts.ScriptTarget.Latest, true);
  const host = ts.createCompilerHost({});
  const original = host.getSourceFile.bind(host);
  host.getSourceFile = (fileName, ...rest) => (fileName === "props.ts" ? file : original(fileName, ...rest));
  const checker = ts.createProgram(["props.ts"], { noLib: true }, host).getTypeChecker();
  let found: ts.Declaration | undefined;
  const visit = (node: ts.Node) => { if ((ts.isPropertySignature(node) || ts.isPropertyAssignment(node)) && node.name.getText() === name) found = node; ts.forEachChild(node, visit); };
  visit(file);
  return { checker, declaration: found };
}

/** Orders literal values with the member comparator, as props-schema's `byLiteral` does for enums. */
function literalComparator(checker: ts.TypeChecker, declarations: Parameters<typeof memberComparator>[1]) {
  const compare = memberComparator(checker, declarations);
  return (a: string | number, b: string | number) => compare(literalKey(a), literalKey(b));
}

describe("literal ordering", () => {
  it("follows the declaration, including aliases, then falls back to alphabetical", () => {
    const { checker, declaration } = declarationOf(`type Tone = "warm" | "cold"; interface P { tone: Tone | "neutral"; other: "z" | "a" }`, "tone");
    const compare = literalComparator(checker, declaration);
    expect(["neutral", "cold", "extra", "warm", "alpha"].sort(compare)).toEqual(["warm", "cold", "neutral", "alpha", "extra"]);
  });

  it("follows a cva config's key order for variants it declares", () => {
    const { checker, declaration } = declarationOf(`const config = { variants: { tone: { warm: "", cold: "", "very-cold": "" } } };`, "tone");
    expect(["very-cold", "cold", "warm"].sort(literalComparator(checker, declaration))).toEqual(["warm", "cold", "very-cold"]);
  });

  it("joins the single members that several union branches declare, in source order", () => {
    const { checker, declaration } = declarationOf(`interface P { props: { mode?: "single"; value: string } | { mode: "multiple"; value: string[] } }`, "props");
    const union = checker.getTypeAtLocation((declaration as ts.PropertySignature).type!);
    const mode = checker.getPropertyOfType(union, "mode")!;
    expect(["multiple", "single"].sort(literalComparator(checker, sourceDeclarations(mode)))).toEqual(["single", "multiple"]);
  });

  it("follows an indexed access to the property that spells the union", () => {
    const { checker, declaration } = declarationOf(`interface Base { children: "z" | "a" } interface P { children: Base["children"] }`, "children");
    // declarationOf finds the last "children" signature: the one in P.
    expect(["a", "z"].sort(literalComparator(checker, declaration))).toEqual(["z", "a"]);
  });

  it("puts null and undefined last, after unspelled members", () => {
    const { checker, declaration } = declarationOf(`interface P { value?: null | "b" | "a" }`, "value");
    expect(["undefined", "null", literalKey("a"), literalKey("b"), "string"].sort(memberComparator(checker, declaration))).toEqual(['"b"', '"a"', "string", "null", "undefined"]);
  });
});

describe("printed union order", () => {
  const unspelled = memberComparator(ts.createProgram([], {}).getTypeChecker(), undefined);

  it("orders every member, literal or not, as the declaration spells it", () => {
    const { checker, declaration } = declarationOf(`interface Icon { x: 1 } type Name = "info" | "bell"; interface P { icon: Name | Icon | "search"; size: 1 | 2 | 3; width: { value: 3 | 2 }[] }`, "icon");
    const compare = memberComparator(checker, declaration);
    expect(sortUnionText(`"bell" | "search" | Icon | "info" | undefined`, compare)).toBe(`"info" | "bell" | Icon | "search" | undefined`);
  });

  it("reorders unions nested in arrays, objects and function types", () => {
    const { checker, declaration } = declarationOf(`interface E { e: 1 } interface P { size: { width?: 1 | 2 | 3; check: (value: string) => E | true }[] }`, "size");
    const compare = memberComparator(checker, declaration);
    expect(sortUnionText(`{ width?: 3 | 1 | 2; check: (value: string) => true | E; }[]`, compare)).toBe(`{ width?: 1 | 2 | 3; check: (value: string) => E | true; }[]`);
  });

  it("orders the instantiated members of a generic alias by the names it spells", () => {
    const { checker, declaration } = declarationOf(`interface FnLike<P> { (props: P): unknown } interface ClassLike<P> { new (props: P): unknown } type IconLike<P> = ClassLike<P> | FnLike<P>; interface Q { icon: IconLike<{ a?: string }> }`, "icon");
    const compare = memberComparator(checker, declaration);
    expect(sortUnionText(`FnLike<{ a?: string; }> | React.ClassLike<{ a?: string; }>`, compare)).toBe(`React.ClassLike<{ a?: string; }> | FnLike<{ a?: string; }>`);
  });

  it("places a union alias by its printed name, and an unnamed union's members by name", () => {
    const { checker, declaration } = declarationOf(`type Node = string | number; const icons = { search: 1, info: 2 }; interface P { icon: "bell" | keyof typeof icons | Node | (() => Node) }`, "icon");
    expect(sortUnionText(`(() => Node) | Node | "search" | "info" | "bell"`, memberComparator(checker, declaration))).toBe(`"bell" | Node | (() => Node) | "info" | "search"`);
  });

  it("falls back to alphabetical (numbers numerically) and leaves unparsable text alone", () => {
    expect(sortUnionText(`"b" | "a" | undefined`, unspelled)).toBe(`"a" | "b" | undefined`);
    expect(sortUnionText(`Array<"y" | "x"> | string`, unspelled)).toBe(`Array<"x" | "y"> | string`);
    expect(sortUnionText(`10 | 9 | null | string | Date`, unspelled)).toBe(`9 | 10 | Date | string | null`);
    expect(sortUnionText(`"b" | "a…`, unspelled)).toBe(`"b" | "a…`);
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

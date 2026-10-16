import ts from "typescript";

/**
 * TypeScript orders union members by internal type id, which shifts whenever
 * another component adds literals to the program. Generated output must not
 * depend on that, so literal members are ordered by where the prop's own
 * declaration spells them out, and any member the source does not spell out
 * (for example variants inferred from a cva config) sorts after them by value.
 */
export type LiteralComparator = (a: string | number, b: string | number) => number;

const alphabetical: LiteralComparator = (a, b) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "en");

function collectLiterals(node: ts.Node | undefined, checker: ts.TypeChecker, ranks: Map<string | number, number>, seen: Set<ts.Node>): void {
  if (!node || seen.has(node)) return;
  seen.add(node);
  if (ts.isLiteralTypeNode(node)) {
    const literal = node.literal;
    if (ts.isStringLiteral(literal) || ts.isNoSubstitutionTemplateLiteral(literal)) {
      if (!ranks.has(literal.text)) ranks.set(literal.text, ranks.size);
    } else if (ts.isNumericLiteral(literal) && !ranks.has(Number(literal.text))) {
      ranks.set(Number(literal.text), ranks.size);
    }
    return;
  }
  if (ts.isTypeReferenceNode(node)) {
    const symbol = checker.getSymbolAtLocation(node.typeName);
    const target = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    for (const declaration of target?.declarations ?? []) if (ts.isTypeAliasDeclaration(declaration)) collectLiterals(declaration.type, checker, ranks, seen);
  }
  ts.forEachChild(node, (child) => collectLiterals(child, checker, ranks, seen));
}

/** Comparator ordering literals by their first spelling in a prop declaration's type annotation. */
export function literalComparator(checker: ts.TypeChecker, declaration: ts.Declaration | undefined): LiteralComparator {
  const ranks = new Map<string | number, number>();
  if (declaration && (ts.isPropertySignature(declaration) || ts.isPropertyDeclaration(declaration) || ts.isParameter(declaration))) {
    collectLiterals(declaration.type, checker, ranks, new Set());
  }
  return (a, b) => {
    const rankA = ranks.get(a);
    const rankB = ranks.get(b);
    if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
    if (rankA !== undefined) return -1;
    if (rankB !== undefined) return 1;
    return alphabetical(a, b);
  };
}

/** Sorts every run of adjacent quoted string literals in printed type text (`"b" | "a"` becomes `"a" | "b"`). */
export function sortLiteralRuns(text: string, compare: LiteralComparator): string {
  const literal = String.raw`"(?:[^"\\]|\\.)*"`;
  return text.replace(new RegExp(`${literal}(?: \\| ${literal})+`, "g"), (run) => {
    const members = run.match(new RegExp(literal, "g")) ?? [];
    return [...members].sort((a, b) => compare(JSON.parse(a) as string, JSON.parse(b) as string)).join(" | ");
  });
}

function declarationKey(symbol: ts.Symbol): [number, string, number] {
  const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
  const file = declaration?.getSourceFile().fileName ?? "";
  // Kit-authored props first, then props inherited from dependencies.
  return [file.includes("/node_modules/") || !file ? 1 : 0, file, declaration?.getStart() ?? 0];
}

/** Orders props by declaration (Kit files first, then file path, then offset); name breaks ties. Union members and merged types otherwise arrive in type-id order. */
export function sortPropsBySource<T extends ts.Symbol>(symbols: Iterable<T>): T[] {
  return [...symbols].sort((a, b) => {
    const [groupA, fileA, posA] = declarationKey(a);
    const [groupB, fileB, posB] = declarationKey(b);
    return groupA - groupB || fileA.localeCompare(fileB, "en") || posA - posB || a.name.localeCompare(b.name, "en");
  });
}

import ts from "typescript";

/**
 * TypeScript orders union members by internal type id, which shifts whenever
 * another component adds types to the program. Generated output must not
 * depend on that, so every union follows the declaration of the prop that
 * owns it:
 *
 * 1. Members appear in the order the declaration's type annotation first
 *    spells them, following type aliases, type-parameter constraints and
 *    `Props["key"]` lookups where they are referenced. A cva
 *    variant (declared by its config object) follows the config's key order.
 * 2. Members the source does not spell out sort after those: by where their
 *    own declaration sits (object types, e.g. the branches of a generic
 *    constraint or of a distributed intersection), else alphabetically
 *    (numbers numerically).
 * 3. `null` and then `undefined` always come last, as TypeScript prints them.
 *
 * Members are identified by keys, most specific first: literals by their JSON
 * value, every other type by its printed text. A generic instantiation prints
 * differently from its spelling (`ComponentClass<{ a?: string }>` vs
 * `ComponentClass<P>`), so a named type also has the declaration it
 * instantiates as a key (`decl:`, symbol identity), and printed text, which
 * has no symbols, the referenced name (`ref:`).
 */
export type MemberKey = string;
/** A member's keys, most specific first; a lone key is a one-element list. */
export type MemberKeys = MemberKey | readonly MemberKey[];
/** `byPosition` orders two members the declaration does not spell, before the alphabetical fallback. */
export type MemberComparator = (a: MemberKeys, b: MemberKeys, byPosition?: () => number) => number;
export type LiteralComparator = (a: string | number, b: string | number) => number;

const PRINT_FLAGS = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
const TRAILING: MemberKey[] = ["null", "undefined"];

/** Key of a string or number literal member. */
export const literalKey = (value: string | number): MemberKey => JSON.stringify(value);

/** Identity key of the declaration a named type (alias, interface, class, type literal) instantiates. */
function declarationIdentity(type: ts.Type): MemberKey | undefined {
  const declaration = (type.aliasSymbol ?? type.symbol)?.declarations?.[0];
  return declaration && `decl:${declaration.getSourceFile().fileName}:${declaration.getStart()}`;
}

/** Name key of a type reference as printed text spells it (`React.ComponentClass<P>` → `ref:ComponentClass`). */
function referenceName(node: ts.TypeNode): MemberKey | undefined {
  if (!ts.isTypeReferenceNode(node)) return undefined;
  return `ref:${ts.isQualifiedName(node.typeName) ? node.typeName.right.text : node.typeName.text}`;
}

/** Keys of a union member type: its literal value, or its printed text and its declaration's identity. */
export function typeKeys(checker: ts.TypeChecker, type: ts.Type): MemberKey[] {
  if (type.isStringLiteral() || type.isNumberLiteral()) return [literalKey(type.value)];
  const identity = declarationIdentity(type);
  return [checker.typeToString(type, undefined, PRINT_FLAGS), ...(identity ? [identity] : [])];
}

/** Keys of a literal or keyword type node; undefined for a type that needs printing. */
function syntaxKeys(node: ts.TypeNode): MemberKey[] | undefined {
  if (ts.isLiteralTypeNode(node)) {
    const literal = node.literal;
    if (ts.isStringLiteral(literal) || ts.isNoSubstitutionTemplateLiteral(literal)) return [literalKey(literal.text)];
    if (ts.isNumericLiteral(literal)) return [literalKey(Number(literal.text))];
    if (ts.isPrefixUnaryExpression(literal) && literal.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(literal.operand)) return [literalKey(-Number(literal.operand.text))];
    if (literal.kind === ts.SyntaxKind.TrueKeyword) return ["true"];
    if (literal.kind === ts.SyntaxKind.FalseKeyword) return ["false"];
    if (literal.kind === ts.SyntaxKind.NullKeyword) return ["null"];
  }
  // `boolean` prints as one member but converts as `false | true`.
  if (node.kind === ts.SyntaxKind.BooleanKeyword) return ["boolean", "false", "true"];
  if (node.kind === ts.SyntaxKind.UndefinedKeyword) return ["undefined"];
  return undefined;
}

function unwrap(node: ts.TypeNode): ts.TypeNode {
  return ts.isParenthesizedTypeNode(node) ? unwrap(node.type) : node;
}

function rankMember(node: ts.TypeNode, checker: ts.TypeChecker, rank: (key: MemberKey) => void): void {
  const syntax = syntaxKeys(node);
  if (syntax) { syntax.forEach(rank); return; }
  // A node that resolves to a union is ranked too: printed text keeps alias names (`ReactNode | ((…) =>
  // ReactNode)`, `ValidationError | true`), so the alias's key places it. A union with no name, such as
  // `keyof typeof icons`, prints as `"info" | "search"`, a key no member has; ranking it is harmless and
  // its members fall back to position and name.
  for (const key of [...typeKeys(checker, checker.getTypeFromTypeNode(node)), referenceName(node)]) if (key) rank(key);
}

function collectMembers(node: ts.Node | undefined, checker: ts.TypeChecker, rank: (key: MemberKey) => void, seen: Set<ts.Node>): void {
  if (!node || seen.has(node)) return;
  seen.add(node);
  if (ts.isUnionTypeNode(node)) {
    for (const member of node.types) {
      const inner = unwrap(member);
      rankMember(inner, checker, rank);
      collectMembers(inner, checker, rank, seen);
    }
    return;
  }
  if (ts.isTypeReferenceNode(node)) {
    const symbol = checker.getSymbolAtLocation(node.typeName);
    const target = symbol && symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    for (const declaration of target?.declarations ?? []) {
      if (ts.isTypeAliasDeclaration(declaration)) collectMembers(declaration.type, checker, rank, seen);
      else if (ts.isTypeParameterDeclaration(declaration)) collectMembers(declaration.constraint, checker, rank, seen);
    }
  }
  // `Props["children"]` is spelled where that property is declared.
  if (ts.isIndexedAccessTypeNode(node) && ts.isLiteralTypeNode(node.indexType) && ts.isStringLiteral(node.indexType.literal)) {
    const property = checker.getPropertyOfType(checker.getTypeFromTypeNode(node.objectType), node.indexType.literal.text);
    for (const declaration of property ? sourceDeclarations(property) : []) collectDeclaration(declaration, checker, rank, seen);
  }
  ts.forEachChild(node, (child) => collectMembers(child, checker, rank, seen));
}

function collectDeclaration(declaration: ts.Declaration, checker: ts.TypeChecker, rank: (key: MemberKey) => void, seen: Set<ts.Node>): void {
  if (ts.isPropertySignature(declaration) || ts.isPropertyDeclaration(declaration) || ts.isParameter(declaration)) {
    // A union branch may declare a single member (`selectionMode?: "single"`); it still has its place.
    const type = declaration.type && unwrap(declaration.type);
    if (type && !ts.isUnionTypeNode(type)) rankMember(type, checker, rank);
    collectMembers(type, checker, rank, seen);
  } else if (ts.isPropertyAssignment(declaration) && ts.isObjectLiteralExpression(declaration.initializer)) {
    // A cva variant: `VariantProps` turns the config object's keys into the prop's literals.
    for (const property of declaration.initializer.properties) {
      const name = property.name;
      if (name && (ts.isIdentifier(name) || ts.isStringLiteral(name))) rank(literalKey(name.text));
      else if (name && ts.isNumericLiteral(name)) rank(literalKey(Number(name.text)));
    }
  }
}

/** A literal key's value (so unspelled literals sort by value, not by their quotes); other keys as they are. */
function label(key: MemberKey): string | number {
  if (!/^["\d-]/.test(key)) return key;
  try {
    const value: unknown = JSON.parse(key);
    return typeof value === "string" || typeof value === "number" ? value : key;
  } catch {
    return key;
  }
}

/**
 * Comparator ordering union members by their first spelling in a prop's declarations (see the module
 * comment). Pass every declaration of a prop that several union branches declare, in source order
 * (`sourceDeclarations`): each spells part of the union.
 */
export function memberComparator(checker: ts.TypeChecker, declarations: ts.Declaration | readonly ts.Declaration[] | undefined): MemberComparator {
  const ranks = new Map<MemberKey, number>();
  const rank = (key: MemberKey) => { if (!ranks.has(key)) ranks.set(key, ranks.size); };
  const seen = new Set<ts.Node>();
  for (const declaration of declarations === undefined ? [] : "kind" in declarations ? [declarations] : declarations) collectDeclaration(declaration, checker, rank, seen);
  // A member ranks by its most specific key the declarations spell.
  const rankOf = (keys: readonly MemberKey[]) => keys.map((key) => ranks.get(key)).find((found) => found !== undefined);
  return (keysA, keysB, byPosition) => {
    const listA = typeof keysA === "string" ? [keysA] : keysA;
    const listB = typeof keysB === "string" ? [keysB] : keysB;
    const a = listA[0]!;
    const b = listB[0]!;
    const trailA = TRAILING.indexOf(a);
    const trailB = TRAILING.indexOf(b);
    if (trailA !== -1 || trailB !== -1) return trailA === -1 ? -1 : trailB === -1 ? 1 : trailA - trailB;
    const rankA = rankOf(listA);
    const rankB = rankOf(listB);
    // Equal ranks: two instantiations of one spelled declaration; the fallbacks below order them.
    if (rankA !== undefined && rankB !== undefined && rankA !== rankB) return rankA - rankB;
    if (rankA !== undefined && rankB === undefined) return -1;
    if (rankB !== undefined && rankA === undefined) return 1;
    const positioned = byPosition?.() ?? 0;
    if (positioned) return positioned;
    const labelA = label(a);
    const labelB = label(b);
    return typeof labelA === "number" && typeof labelB === "number" ? labelA - labelB : String(labelA).localeCompare(String(labelB), "en");
  };
}

type SourcePosition = [group: number, file: string, offset: number];

function positionOf(declaration: ts.Declaration): SourcePosition {
  const file = declaration.getSourceFile().fileName;
  // Kit-authored declarations first, then those of dependencies.
  return [file.includes("/node_modules/") ? 1 : 0, file, declaration.getStart()];
}

function comparePositions(a: SourcePosition, b: SourcePosition): number {
  return a[0] - b[0] || a[1].localeCompare(b[1], "en") || a[2] - b[2];
}

/** A symbol's declarations in source order (a union's synthesized prop lists them in type-id order). */
export function sourceDeclarations(symbol: ts.Symbol): ts.Declaration[] {
  return [...(symbol.declarations ?? [])].sort((a, b) => comparePositions(positionOf(a), positionOf(b)));
}

/** Where an object type is spelled; for an intersection, where each object part is, in source order. */
function sourcePositions(type: ts.Type): SourcePosition[] {
  return (type.isIntersection() ? type.types : [type])
    .flatMap((part) => {
      const declaration = part.flags & ts.TypeFlags.Object ? part.symbol?.declarations?.[0] : undefined;
      return declaration ? [positionOf(declaration)] : [];
    })
    .sort(comparePositions);
}

/**
 * Compares union member types with the member comparator; members it does not spell are ordered by
 * where they are declared (intersections part by part, so `Base & A` precedes `Base & B` when A does).
 */
export function typeComparator(checker: ts.TypeChecker, compare: MemberComparator): (a: ts.Type, b: ts.Type) => number {
  return (a, b) => compare(typeKeys(checker, a), typeKeys(checker, b), () => {
    const positionsA = sourcePositions(a);
    const positionsB = sourcePositions(b);
    if (!positionsA.length || !positionsB.length) return 0;
    for (let index = 0; index < Math.min(positionsA.length, positionsB.length); index++) {
      const order = comparePositions(positionsA[index]!, positionsB[index]!);
      if (order) return order;
    }
    return positionsA.length - positionsB.length;
  });
}

/** The member comparator applied to literal values (for JSON-schema enums). */
export function literalComparator(checker: ts.TypeChecker, declarations: ts.Declaration | readonly ts.Declaration[] | undefined): LiteralComparator {
  const compare = memberComparator(checker, declarations);
  return (a, b) => compare(literalKey(a), literalKey(b));
}

/**
 * Reorders every union in printed type text (`checker.typeToString` output) with the comparator,
 * including unions nested in arrays, objects and function types. Text that does not parse as one
 * type (for example a truncated string) is returned unchanged.
 */
export function sortUnionText(text: string, compare: MemberComparator): string {
  if (!text.includes("|")) return text;
  const prefix = "type Printed = ";
  const source = `${prefix}${text};`;
  const file = ts.createSourceFile("printed.ts", source, ts.ScriptTarget.Latest, true);
  const statement = file.statements[0];
  // parseDiagnostics is internal but stable; without it the end-offset check below still rejects most damage.
  const diagnostics = (file as unknown as { parseDiagnostics?: readonly ts.Diagnostic[] }).parseDiagnostics ?? [];
  if (diagnostics.length || file.statements.length !== 1 || !statement || !ts.isTypeAliasDeclaration(statement) || statement.type.end !== prefix.length + text.length) return text;
  const textOf = (node: ts.Node) => source.slice(node.getStart(file), node.end);
  const keyOf = (member: ts.TypeNode): MemberKey[] => {
    const inner = unwrap(member);
    const syntax = syntaxKeys(inner)?.[0];
    if (syntax) return [syntax];
    const name = referenceName(inner);
    return [textOf(inner).replace(/\s+/g, " "), ...(name ? [name] : [])];
  };
  const rewrite = (node: ts.Node): string => {
    if (ts.isUnionTypeNode(node)) {
      return node.types
        .map((member) => ({ key: keyOf(member), text: rewrite(member) }))
        .sort((a, b) => compare(a.key, b.key))
        .map((member) => member.text)
        .join(" | ");
    }
    const start = node.getStart(file);
    let out = textOf(node);
    const children: ts.Node[] = [];
    ts.forEachChild(node, (child) => { children.push(child); });
    // Splice from the end so earlier offsets stay valid.
    for (const child of children.reverse()) {
      out = out.slice(0, child.getStart(file) - start) + rewrite(child) + out.slice(child.end - start);
    }
    return out;
  };
  return rewrite(statement.type);
}

function declarationKey(symbol: ts.Symbol): SourcePosition {
  const declaration = sourceDeclarations(symbol)[0];
  // A prop without a declaration (e.g. a mapped key) sorts with the dependency props.
  return declaration ? positionOf(declaration) : [1, "", 0];
}

/**
 * Orders props by their earliest declaration (Kit files first, then file path, then offset); name breaks
 * ties. Union members and merged types otherwise arrive in type-id order.
 */
export function sortPropsBySource<T extends ts.Symbol>(symbols: Iterable<T>): T[] {
  return [...symbols].sort((a, b) => comparePositions(declarationKey(a), declarationKey(b)) || a.name.localeCompare(b.name, "en"));
}

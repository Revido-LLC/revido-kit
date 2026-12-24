import ts from "typescript";

/** Names an example file imports, by the public module a copied recipe gets them from. */
export type ImportSources = ReadonlyMap<string, string>;

const parse = (code: string) => ts.createSourceFile("example.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

/** True when the code has no syntax errors. */
export function isValidTsx(code: string): boolean {
  return !ts.transpileModule(code, { fileName: "example.tsx", reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ESNext } }).diagnostics?.length;
}

/** What an examples file imports from packages an app has too. Kit files are relative there; `kit` names their public entry. */
export function importSources(source: string, kit: (name: string) => string | undefined): Map<string, string> {
  const found = new Map<string, string>();
  for (const statement of parse(source).statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const from = statement.moduleSpecifier.text;
    const named = statement.importClause?.namedBindings;
    if (!named || !ts.isNamedImports(named)) continue;
    for (const { name, propertyName } of named.elements) {
      const path = from.startsWith(".") ? kit(name.text) : from;
      if (path && !propertyName) found.set(name.text, path);
    }
  }
  return found;
}

/** Identifiers the code reads but does not declare: components, hooks, values and types. */
function freeNames(source: ts.SourceFile): Set<string> {
  const used = new Set<string>();
  const declared = new Set<string>();
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node)) {
      const parent = node.parent as ts.Node & { name?: ts.Node; propertyName?: ts.Node; tagName?: ts.Node };
      const isMember = (ts.isPropertyAccessExpression(parent) || ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent) || ts.isMethodDeclaration(parent) || ts.isJsxAttribute(parent)) && parent.name === node;
      const isDeclaration = (ts.isVariableDeclaration(parent) || ts.isParameter(parent) || ts.isBindingElement(parent) || ts.isFunctionDeclaration(parent) || ts.isTypeAliasDeclaration(parent) || ts.isInterfaceDeclaration(parent) || ts.isImportSpecifier(parent)) && parent.name === node;
      const isHtmlTag = parent.tagName === node && /^[a-z]/.test(node.text);
      if (isDeclaration) declared.add(node.text);
      else if (!isMember && !isHtmlTag && parent.propertyName !== node) used.add(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return new Set([...used].filter((name) => !declared.has(name)));
}

const BROWSER = new Set(["window", "document", "location", "navigator", "undefined", "const", "HTMLElement"]);
const indent = (code: string, spaces: number) => code.split("\n").map((line) => line && " ".repeat(spaces) + line).join("\n");

/** A line comment between two elements would be shown as text. */
const jsxComments = (code: string) => code.replace(/^\/\/ ?(.*)$/gm, "{/* $1 */}");

/** `<FilterButton … />` leaves props out; between attributes only a comment may stand there. */
const omittedProps = (code: string) => code.replace(/(<[A-Z][^<]*?|\/>\}) …(?= )/g, "$1 /* … */");

/** Wraps a usage fragment in a component: statements stay in front of the return, and siblings share a fragment. */
function wrap(code: string): string {
  const source = parse(code);
  if (source.statements.some((statement) => ts.canHaveModifiers(statement) && ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword))) return code;
  const at = source.statements.findIndex((statement) => /^[<{]/.test(statement.getText(source)));
  // Only calls, such as `toast("Saved")`: something to call, not something to render.
  if (at === -1) return `export function example() {\n${indent(code, 2)}\n}`;
  const start = source.statements[at]!.getFullStart();
  const before = code.slice(0, start).trim();
  const markup = code.slice(start).trim();
  const one = `export function Example() {\n${before ? `${indent(before, 2)}\n\n` : ""}  return (\n${indent(markup, 4)}\n  );\n}`;
  if (isValidTsx(one) && !/^\/\//m.test(markup)) return one;
  return `export function Example() {\n${before ? `${indent(before, 2)}\n\n` : ""}  return (\n    <>\n${indent(jsxComments(markup), 6)}\n    </>\n  );\n}`;
}

/**
 * The file `revido add-recipe` writes for an example. Examples are fragments that use an app's own data, so the
 * names the reader has to supply are listed on top.
 */
export function exampleComponent(code: string, { header, own, sources }: { header: string; own: { name: string; path: string; isTypeOnly?: boolean | undefined }; sources: ImportSources }): string {
  const isClient = /^\s*["']use client["'];?/.test(code);
  const existing: ImportSources = importSources(code, () => undefined);
  const bare = omittedProps(code).replace(/^\s*["']use client["'];?[^\S\n]*\n?/, "").replace(/^import .*;\n?/gm, "").trim();
  const free = freeNames(parse(bare));
  const byPath = new Map<string, Set<string>>([[own.path, new Set([own.isTypeOnly ? `type ${own.name}` : own.name])]]);
  const missing: string[] = [];
  for (const name of free) {
    if (name === own.name) continue;
    const path = existing.get(name) ?? sources.get(name);
    if (path) byPath.set(path, (byPath.get(path) ?? new Set()).add(name));
    else if (!(name in globalThis) && !BROWSER.has(name)) missing.push(name);
  }
  const imports = [...byPath].sort(([a], [b]) => Number(b === own.path) - Number(a === own.path) || a.localeCompare(b)).map(([path, names]) => `import { ${[...names].join(", ")} } from "${path}";`).join("\n");
  const supply = missing.length ? `// Supply your own: ${missing.join(", ")}\n` : "";
  return `${isClient || [...free].some((name) => /^use[A-Z]/.test(name)) || /\son[A-Z]\w*=/.test(bare) ? '"use client";\n\n' : ""}${header}${supply}${imports}\n\n${wrap(bare)}\n`;
}

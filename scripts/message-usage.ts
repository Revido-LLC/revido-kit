/**
 * Finds Kit-owned copy in component source: the catalog keys each file translates, and the English that skips the
 * catalog. `build-docs.ts` writes the first into LOCALIZATION.md; `src/messages-guard.test.ts` rejects the second.
 */
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";

export interface MessageUsage {
  /** Path without `src/components/` or extension, e.g. `calendar/calendar`, `editor/composer` or `map/map-view`. */
  file: string;
  keys: string[];
}

/** Source that ships to consumers: no tests, examples, recipes, demos or generated output. */
export function componentSources(root: string): string[] {
  return ["src/components", "src/editor", "src/map", "src/agent", "src/compose"].flatMap((dir) =>
    readdirSync(resolve(root, dir), { recursive: true, encoding: "utf8" })
      .filter((file) => /\.tsx?$/.test(file) && !/\.(test|examples|recipe|demo|fixtures|actions)\.tsx?$/.test(file) && !/__/.test(file))
      .map((file) => `${dir}/${file}`))
    .sort();
}

const parse = (root: string, file: string) =>
  ts.createSourceFile(file, readFileSync(resolve(root, file), "utf8"), ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

/** String literals an argument can evaluate to, through `a ? "x" : "y"`. */
function literals(node: ts.Node): string[] {
  if (ts.isStringLiteralLike(node)) return [node.text];
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return literals(node.expression);
  if (ts.isConditionalExpression(node)) return [...literals(node.whenTrue), ...literals(node.whenFalse)];
  return [];
}

/** Keys per file. A key that reaches t() through a lookup table or a cast is listed where its text is written. */
export function messageUsage(root: string, catalog: ReadonlySet<string>): MessageUsage[] {
  const shared = readdirSync(resolve(root, "src/lib")).filter((file) => /\.tsx?$/.test(file) && !/\.test\./.test(file) && file !== "messages.ts").map((file) => `src/lib/${file}`);
  const files = [...componentSources(root), ...shared].map((file) => {
    const direct = new Set<string>(), written = new Set<string>();
    const visit = (node: ts.Node) => {
      if (ts.isStringLiteralLike(node) && catalog.has(node.text)) written.add(node.text);
      if (ts.isCallExpression(node) && node.arguments[0] && /^(t|translate|message|format)$/.test(node.expression.getText())) for (const key of literals(node.arguments[0])) if (catalog.has(key)) direct.add(key);
      ts.forEachChild(node, visit);
    };
    visit(parse(root, file));
    return { file, direct, written };
  });
  const called = new Set(files.flatMap(({ direct }) => [...direct]));
  return files.flatMap(({ file, direct, written }) => {
    const keys = [...new Set([...direct, ...[...written].filter((key) => !called.has(key))])].sort();
    return keys.length ? [{ file: file.replace(/^src\/(components\/)?/, "").replace(/\.tsx?$/, ""), keys }] : [];
  });
}

const COPY_ATTRIBUTES = new Set(["aria-label", "aria-description", "aria-roledescription", "aria-valuetext", "title", "label", "placeholder", "alt", "description"]);
const COPY_NAME = /(label|text|title|placeholder|announcement|message|hint)$/i;
const WORDS = /[A-Za-z]{2,}/;
const SENTENCE = /^[A-Z][a-z]+(\W|$)/;

/** English shown or announced to people without going through `t()`. */
export function hardcodedCopy(root: string, file: string, source?: string): string[] {
  const parsed = source === undefined ? parse(root, file) : ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const lines = parsed.text.split("\n");
  // An adjacent `copy-exception: <reason>` comment marks text that must stay outside the catalog.
  const report = (node: ts.Node, text: string) => {
    const line = parsed.getLineAndCharacterOfPosition(node.getStart(parsed)).line;
    if (!/copy-exception: \S/.test(`${lines[line - 1] ?? ""}\n${lines[line]}`)) found.push(`${file}:${line + 1}: ${text.trim().slice(0, 80)}`);
  };
  /** The English a value can fall back to: a literal, a template, or either side of `??` and `?:`. */
  const fallback = (node: ts.Node | undefined): string | undefined => {
    if (!node) return undefined;
    if (ts.isParenthesizedExpression(node)) return fallback(node.expression);
    if (ts.isStringLiteralLike(node)) return SENTENCE.test(node.text) ? node.text : undefined;
    if (ts.isTemplateExpression(node)) return SENTENCE.test(node.head.text) || /\s[a-z]{3,}/.test(node.head.text + node.templateSpans.map((span) => span.literal.text).join(" ")) ? node.getText(parsed) : undefined;
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.BarBarToken].includes(node.operatorToken.kind)) return fallback(node.right);
    if (ts.isConditionalExpression(node)) return fallback(node.whenTrue) ?? fallback(node.whenFalse);
    if (ts.isArrowFunction(node) && !ts.isBlock(node.body)) return fallback(node.body);
    return undefined;
  };
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) && WORDS.test(node.text)) report(node, node.text);
    else if (ts.isJsxAttribute(node) && COPY_ATTRIBUTES.has(node.name.getText(parsed)) && node.initializer) {
      const text = ts.isStringLiteral(node.initializer) ? (WORDS.test(node.initializer.text) ? node.initializer.text : undefined) : ts.isJsxExpression(node.initializer) ? fallback(node.initializer.expression) : undefined;
      if (text) report(node, text);
    } else if (ts.isBindingElement(node) && COPY_NAME.test((node.propertyName ?? node.name).getText(parsed).replace(/["']/g, ""))) {
      const text = fallback(node.initializer);
      if (text) report(node, text);
    } else if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent)) {
      const text = fallback(node.expression);
      if (text) report(node, text);
    } else if (ts.isVariableDeclaration(node) && COPY_NAME.test(node.name.getText(parsed))) {
      const text = fallback(node.initializer);
      if (text) report(node, text);
    }
    ts.forEachChild(node, visit);
  };
  visit(parsed);
  return found;
}

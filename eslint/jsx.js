// Shared by the Kit rules: small questions about a JSX element.

import { classStrings, classTokens } from "./class-strings.js";

export const attribute = (opening, name) => opening.attributes.find((attr) => attr.type === "JSXAttribute" && attr.name.name === name);
export const classes = (opening) => classStrings(attribute(opening, "className")?.value).flatMap(classTokens);
/** `{...props}` can bring any prop. */
export const hasSpread = (opening) => opening.attributes.some((attr) => attr.type === "JSXSpreadAttribute");
/** The expression of `name={…}` or the string of `name="…"`. */
export const valueOf = (attr) => (attr?.value?.type === "JSXExpressionContainer" ? attr.value.expression : attr?.value);

/** The children that are more than the spaces between elements and comments. */
export const shown = (children) => children.filter((child) => !(child.type === "JSXText" && child.value.trim() === "") && !(child.type === "JSXExpressionContainer" && child.expression.type === "JSXEmptyExpression"));

/** The variable behind a name at this place. */
export function findVariable(sourceCode, node, name) {
  for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
    const variable = scope.set.get(name);
    if (variable) return variable;
  }
  return null;
}

/** The module a name was imported from, or undefined. */
export function importSource(sourceCode, node, name) {
  const def = findVariable(sourceCode, node, name)?.defs[0];
  return def?.type === "ImportBinding" ? { source: def.parent.source.value, imported: def.node.imported?.name ?? def.node.imported?.value ?? "default" } : undefined;
}

/** The classes of a plain `className="…"`, or undefined when a part of them is worked out somewhere else. */
export const plainClasses = (opening) => {
  const value = attribute(opening, "className")?.value;
  const literal = value?.type === "JSXExpressionContainer" ? value.expression : value;
  return literal?.type === "Literal" && typeof literal.value === "string" ? classTokens(literal) : undefined;
};

/** Writes these props in place of an attribute, with what is left of its classes. */
export const inPlaceOf = (attr, props, rest) => (fixer) => fixer.replaceText(attr, [...props, ...(rest.length ? [`className="${rest.join(" ")}"`] : [])].join(" "));

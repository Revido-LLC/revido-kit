// Shared by the Kit rules: which Kit component a JSX tag stands for.

function matchesSource(source, sources) {
  return sources.some((entry) =>
    entry.endsWith("*") ? source.startsWith(entry.slice(0, -1)) : source === entry,
  );
}

/** The imported Kit name of a JSX opening element, also when it was renamed, or null. */
export function kitComponent(sourceCode, node, sources) {
  if (node.name.type !== "JSXIdentifier") return null;
  let variable = null;
  for (let scope = sourceCode.getScope(node); scope && !variable; scope = scope.upper) variable = scope.set.get(node.name.name) ?? null;
  const def = variable?.defs[0];
  if (!def || def.type !== "ImportBinding" || def.node.type !== "ImportSpecifier") return null;
  const decl = def.parent;
  if (decl.importKind === "type" || def.node.importKind === "type") return null;
  if (typeof decl.source.value !== "string" || !matchesSource(decl.source.value, sources)) return null;
  return def.node.imported.name ?? def.node.imported.value;
}

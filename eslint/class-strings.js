// Shared by the Kit rules: finds the static class strings under a node.

/** The whole class tokens of one string or template part; a fragment that touches an expression is not a known class. */
export function classTokens(node) {
  if (node.type === "Literal") return typeof node.value === "string" ? node.value.split(/\s+/).filter(Boolean) : [];
  if (node.type !== "TemplateElement") return [];
  const text = node.value.cooked ?? node.value.raw ?? "";
  const quasis = node.parent?.quasis ?? [node];
  const tokens = text.split(/\s+/).filter(Boolean);
  // `p-${n}` and `${a}p-4` are dropped: only whitespace or the edge of the template ends a class.
  if (tokens.length && quasis[0] !== node && !/^\s/.test(text)) tokens.shift();
  if (tokens.length && quasis[quasis.length - 1] !== node && !/\s$/.test(text)) tokens.pop();
  return tokens;
}

/** Strings that are compared or looked up, not used as classes: `view === "my-tasks"`, `styles["m-1"]`. */
const NOT_CLASSES = { SwitchCase: ["test"], MemberExpression: ["property"] };
const isComparison = (node) => node.type === "BinaryExpression" && /^[!=]==?$/.test(node.operator);

/** Every string and template part under a node: cn() arguments, object keys and conditionals alike. */
export function classStrings(node, found = [], seen = new Set()) {
  if (!node || typeof node.type !== "string" || seen.has(node)) return found;
  seen.add(node);
  if (isComparison(node)) return found;
  if (node.type === "Literal" || node.type === "TemplateElement") {
    found.push(node);
    return found;
  }
  for (const key of Object.keys(node)) {
    if (key === "parent" || key === "loc" || key === "range" || NOT_CLASSES[node.type]?.includes(key)) continue;
    const child = node[key];
    if (Array.isArray(child)) child.forEach((each) => classStrings(each, found, seen));
    else if (child && typeof child === "object") classStrings(child, found, seen);
  }
  return found;
}

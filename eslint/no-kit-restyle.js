// `revido-kit/no-kit-restyle`: reports utility classes passed to a Kit
// component via `className` that override what the component owns (colour,
// type, spacing, size, shape). Placement classes are always fine. Only static
// strings are checked; dynamic values are ignored.

import { classifyClass, DEFAULT_KIT_SOURCES, findRestyle } from "./restyle.js";

function matchesSource(source, sources) {
  return sources.some((entry) =>
    entry.endsWith("*") ? source.startsWith(entry.slice(0, -1)) : source === entry,
  );
}

/**
 * Collect static class tokens from every string under a node. Every static
 * string under the className value is collected on purpose (cn() args, object
 * keys, conditionals).
 */
function collectClasses(node, out, seen = new Set()) {
  if (!node || typeof node.type !== "string" || seen.has(node)) return;
  seen.add(node);
  if (node.type === "Literal") {
    if (typeof node.value === "string") out.push(...node.value.split(/\s+/).filter(Boolean));
    return;
  }
  if (node.type === "TemplateElement") {
    const text = node.value.cooked ?? node.value.raw ?? "";
    const quasis = node.parent?.quasis ?? [node];
    const first = quasis[0] === node;
    const last = quasis[quasis.length - 1] === node;
    const tokens = text.split(/\s+/).filter(Boolean);
    // Keep only tokens delimited by whitespace or a template edge: a fragment
    // touching an expression (`p-${n}`, `${a}p-4`) is not a known class.
    if (tokens.length && !first && !/^\s/.test(text)) tokens.shift();
    if (tokens.length && !last && !/\s$/.test(text)) tokens.pop();
    out.push(...tokens);
    return;
  }
  for (const key of Object.keys(node)) {
    if (key === "parent" || key === "loc" || key === "range") continue;
    const child = node[key];
    if (Array.isArray(child)) child.forEach((c) => collectClasses(c, out, seen));
    else if (child && typeof child === "object") collectClasses(child, out, seen);
  }
}

/** Prop suggestions as one "Use …." sentence, then each note as written. */
function hintText({ hints, notes }) {
  const sentences = [...(hints.length ? [`Use ${hints.join("; ")}.`] : []), ...notes];
  return sentences.length ? `${sentences.join(" ")} ` : "";
}

/** @type {import("eslint").Rule.RuleModule} */
const noKitRestyle = {
  meta: {
    type: "suggestion",
    schema: [
      {
        type: "object",
        properties: {
          importSources: { type: "array", items: { type: "string" } },
          only: { type: "array", items: { type: "string" } },
          except: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      restyle:
        "`{{component}}` owns {{groups}}: {{classes}}. {{hint}}Placement classes (margin, width, position) are fine. If no prop fits, keep it with `// eslint-disable-next-line {{rule}} -- reason`.",
    },
  },
  create(context) {
    const options = context.options[0] ?? {};
    const sources = options.importSources ?? DEFAULT_KIT_SOURCES;
    const only = options.only;
    const except = options.except ?? [];
    const rule = context.id || "revido-kit/no-kit-restyle";
    const sourceCode = context.sourceCode ?? context.getSourceCode();

    /** Resolve a JSX tag name to its imported Kit name, or null. */
    function resolveImported(node, name) {
      let scope = sourceCode.getScope(node);
      let variable = null;
      for (; scope; scope = scope.upper) {
        variable = scope.set.get(name);
        if (variable) break;
      }
      const def = variable?.defs[0];
      if (!def || def.type !== "ImportBinding" || def.node.type !== "ImportSpecifier") return null;
      const decl = def.parent;
      if (decl.importKind === "type" || def.node.importKind === "type") return null;
      if (typeof decl.source.value !== "string" || !matchesSource(decl.source.value, sources)) return null;
      return def.node.imported.name ?? def.node.imported.value;
    }

    return {
      JSXOpeningElement(node) {
        if (node.name.type !== "JSXIdentifier") return;
        const component = resolveImported(node, node.name.name);
        if (!component) return;
        if (only && !only.includes(component)) return;
        if (except.includes(component)) return;
        for (const attr of node.attributes) {
          if (attr.type !== "JSXAttribute" || attr.name.name !== "className" || !attr.value) continue;
          const classes = [];
          collectClasses(attr.value, classes);
          const found = findRestyle(component, classes);
          if (!found) continue;
          const groups = [];
          for (const cls of found.classes) {
            const group = classifyClass(cls);
            if (group && group !== "placement" && !groups.includes(group)) groups.push(group);
          }
          context.report({
            node: attr,
            messageId: "restyle",
            data: {
              component,
              groups: groups.join(", "),
              classes: found.classes.join(", "),
              hint: hintText(found),
              rule,
            },
          });
        }
      },
    };
  },
};

export default noKitRestyle;

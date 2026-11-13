// `revido-kit/no-kit-restyle`: reports utility classes passed to a Kit
// component via `className` that override what the component owns (colour,
// type, spacing, size, shape). Placement classes are always fine. Only static
// strings are checked; dynamic values are ignored.

import { classifyClass, findRestyle } from "./restyle.js";

const DEFAULT_SOURCES = ["@revido-llc/kit", "@revido-llc/kit/next"];

function matchesSource(source, sources) {
  return sources.some((entry) =>
    entry.endsWith("*") ? source.startsWith(entry.slice(0, -1)) : source === entry,
  );
}

/** Collect static class tokens from every string under a node. */
function collectClasses(node, out, seen = new Set()) {
  if (!node || typeof node.type !== "string" || seen.has(node)) return;
  seen.add(node);
  if (node.type === "Literal") {
    if (typeof node.value === "string") out.push(...node.value.split(/\s+/).filter(Boolean));
    return;
  }
  if (node.type === "TemplateElement") {
    const text = node.value.cooked ?? node.value.raw ?? "";
    // Fragments next to an expression may be partial classes; keep whole words only
    out.push(...text.split(/\s+/).filter(Boolean));
    return;
  }
  for (const key of Object.keys(node)) {
    if (key === "parent" || key === "loc" || key === "range") continue;
    const child = node[key];
    if (Array.isArray(child)) child.forEach((c) => collectClasses(c, out, seen));
    else if (child && typeof child === "object") collectClasses(child, out, seen);
  }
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
    const sources = options.importSources ?? DEFAULT_SOURCES;
    const only = options.only;
    const except = options.except ?? [];
    const rule = context.id || "revido-kit/no-kit-restyle";
    /** local name -> imported name */
    const tracked = new Map();

    return {
      ImportDeclaration(node) {
        if (node.importKind === "type" || typeof node.source.value !== "string") return;
        if (!matchesSource(node.source.value, sources)) return;
        for (const spec of node.specifiers) {
          if (spec.type !== "ImportSpecifier" || spec.importKind === "type") continue;
          const imported = spec.imported.name ?? spec.imported.value;
          tracked.set(spec.local.name, imported);
        }
      },
      JSXOpeningElement(node) {
        if (node.name.type !== "JSXIdentifier") return;
        const component = tracked.get(node.name.name);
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
              hint: found.hints.length ? `Use ${found.hints.join("; ")}. ` : "",
              rule,
            },
          });
        }
      },
    };
  },
};

export default noKitRestyle;

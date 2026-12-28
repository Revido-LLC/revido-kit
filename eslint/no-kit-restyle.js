// `revido-kit/no-kit-restyle`: reports utility classes passed to a Kit
// component via `className` that override what the component owns (colour,
// type, spacing, size, shape). Placement classes are fine here; margins have
// their own rule, `revido-kit/no-margin`. Only static strings are checked.

import { classStrings, classTokens } from "./class-strings.js";
import { classifyClass, DEFAULT_KIT_SOURCES, findRestyle } from "./restyle.js";

function matchesSource(source, sources) {
  return sources.some((entry) =>
    entry.endsWith("*") ? source.startsWith(entry.slice(0, -1)) : source === entry,
  );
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
        "`{{component}}` owns {{groups}}: {{classes}}. {{hint}}Placement classes (width, position, order) are fine; space with the parent's `gap-*`. If no prop fits, keep it with `// eslint-disable-next-line {{rule}} -- reason`.",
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
          const found = findRestyle(component, classStrings(attr.value).flatMap(classTokens));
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

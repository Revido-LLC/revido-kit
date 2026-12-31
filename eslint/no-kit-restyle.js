// `revido-kit/no-kit-restyle`: reports utility classes passed to a Kit
// component via `className` that override what the component owns (colour,
// type, spacing, size, shape). Placement classes are fine here; margins have
// their own rule, `revido-kit/no-margin`. Only static strings are checked.

import { classStrings, classTokens } from "./class-strings.js";
import { kitComponent } from "./kit-import.js";
import { DEFAULT_KIT_SOURCES, findRestyle, restyleGroup } from "./restyle.js";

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

    return {
      JSXOpeningElement(node) {
        const component = kitComponent(sourceCode, node, sources);
        if (!component) return;
        if (only && !only.includes(component)) return;
        if (except.includes(component)) return;
        for (const attr of node.attributes) {
          if (attr.type !== "JSXAttribute" || attr.name.name !== "className" || !attr.value) continue;
          const all = classStrings(attr.value).flatMap(classTokens);
          const found = findRestyle(component, all);
          if (!found) continue;
          const groups = [];
          for (const cls of found.classes) {
            const group = restyleGroup(component, cls, all);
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

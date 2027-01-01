// `revido-kit/no-kit-restyle`: reports utility classes passed to a Kit
// component via `className` that override what the component owns (colour,
// type, spacing, size, shape). Placement classes are fine here; margins have
// their own rule, `revido-kit/no-margin`. Only static strings are checked.

import { classStrings, classTokens } from "./class-strings.js";
import { attribute, hasSpread, inPlaceOf, plainClasses, shown } from "./jsx.js";
import { kitComponent } from "./kit-import.js";
import { remedy } from "./remedy.js";
import { DEFAULT_KIT_SOURCES, EXACT_PROPS, findRestyle, restyleGroup } from "./restyle.js";

/** Prop suggestions as one "Use …." sentence, then each note as written. */
function hintText({ hints, notes }) {
  const sentences = [...(hints.length ? [`Use ${hints.join("; ")}.`] : []), ...notes];
  return sentences.length ? `${sentences.join(" ")} ` : "";
}

/** The props that say the same as classes of this element, with the classes that stay; undefined when there are none. */
function exactProps(component, opening) {
  const all = plainClasses(opening);
  if (!all || hasSpread(opening)) return undefined;
  const found = EXACT_PROPS.filter((each) => each.component === component && all.includes(each.class) && !attribute(opening, each.prop.split("=")[0]));
  // Two classes for one prop: which one wins is not ours to say.
  if (!found.length || new Set(found.map(({ prop }) => prop.split("=")[0])).size !== found.length) return undefined;
  if (component === "Button" && attribute(opening, "variant")?.value?.value === "link") return undefined;
  const gone = found.map((each) => each.class);
  if (component === "Card") {
    // The padding of a Card comes with a gap between its children, and takes the padding of its own parts away.
    const gaps = all.filter((each) => /^gap-/.test(each));
    const [only, ...more] = shown(opening.parent.children);
    const isAlone = only?.type === "JSXElement" && !more.length && /^[a-z]/.test(only.openingElement.name.name ?? "");
    if (all.some((each) => /(?:^|:)p[trblxyse]?-/.test(each) && !gone.includes(each)) || /^Card[A-Z]/.test(only?.openingElement?.name.name ?? "")) return undefined;
    if (!(gaps.length ? gaps.length === 1 && gaps[0] === found[0].gap && opening.parent.children.every((child) => !/^Card[A-Z]/.test(child.openingElement?.name.name ?? "")) : isAlone)) return undefined;
    gone.push(...gaps);
  }
  return { props: found.map(({ prop }) => prop), rest: all.filter((each) => !gone.includes(each)), isVisible: found.some((each) => each.isVisible) };
}

/** @type {import("eslint").Rule.RuleModule} */
const noKitRestyle = {
  meta: {
    type: "suggestion",
    fixable: "code",
    hasSuggestions: true,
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
      useProp: "Write {{props}} instead of the class",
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
          const exact = exactProps(component, node);
          const fix = exact && inPlaceOf(attr, exact.props, exact.rest);
          context.report({
            node: attr,
            messageId: "restyle",
            ...(exact?.isVisible ? remedy(context, "useProp", { props: exact.props.join(" ") }, fix) : fix ? { fix } : {}),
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

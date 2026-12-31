// `revido-kit/no-cut-off-button`: a Kit Button is one line high and cuts off
// whatever stands below the first line. Several lines need `height="content"`,
// a row in a list needs ListRowButton. Only what the code shows is checked: a
// line break, a column, or two blocks under each other.

import { classStrings, classTokens } from "./class-strings.js";
import { kitComponent } from "./kit-import.js";
import { DEFAULT_KIT_SOURCES } from "./restyle.js";

const BLOCK_TAGS = new Set(["p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "dl", "dt", "dd", "section", "header"]);
/** Classes that give the button a height of its own; `revido-kit/no-kit-restyle` speaks about those. */
const OWN_HEIGHT = /^(?:h-|min-h-|size-)/;

const attribute = (opening, name) => opening.attributes.find((attr) => attr.type === "JSXAttribute" && attr.name.name === name);
const classes = (opening) => classStrings(attribute(opening, "className")?.value).flatMap(classTokens);
const literal = (attr) => attr?.value?.type === "Literal" ? attr.value.value : attr?.value?.expression?.value;

/** The elements a node renders: through fragments, `a && b`, `a ? b : c` and `{…}`. */
function rendered(node) {
  switch (node?.type) {
    case "JSXElement": return [node];
    case "JSXFragment": return node.children.flatMap(rendered);
    case "JSXExpressionContainer": return rendered(node.expression);
    case "LogicalExpression": return rendered(node.right);
    // One branch is shown at a time; the longer one counts.
    case "ConditionalExpression": return [rendered(node.consequent), rendered(node.alternate)].sort((a, b) => b.length - a.length)[0];
    default: return [];
  }
}

const tag = (element) => element.openingElement.name.name;
const isBlock = (element) => {
  const own = classes(element.openingElement);
  // Out of the flow it takes no line.
  if (own.some((name) => name === "absolute" || name === "fixed")) return false;
  return own.includes("block") || (BLOCK_TAGS.has(tag(element)) && !own.some((name) => /^(?:inline(?:-|$)|contents$|hidden$|sr-only$)/.test(name)));
};

/** What makes the content taller than one line, in words, or null. */
function severalLines(children, inRow) {
  const elements = children.flatMap(rendered);
  if (elements.some((element) => tag(element) === "br")) return "a line break";
  if (!inRow && elements.filter(isBlock).length > 1) return "blocks under each other";
  for (const element of elements) {
    const own = classes(element.openingElement);
    if (own.includes("flex-col") && element.children.flatMap(rendered).length > 1) return "a column";
    const found = severalLines(element.children, own.some((name) => /^(?:inline-)?(?:flex|grid)$/.test(name)));
    if (found) return found;
  }
  return null;
}

/** @type {import("eslint").Rule.RuleModule} */
const noCutOffButton = {
  meta: {
    type: "problem",
    schema: [{ type: "object", properties: { importSources: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
    messages: {
      cutOff: "`Button` is one line high and cuts off the rest, and this one holds {{what}}. Use `height=\"content\"`, or `ListRowButton` for a row in a list.",
    },
  },
  create(context) {
    const sources = context.options[0]?.importSources ?? DEFAULT_KIT_SOURCES;
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    return {
      JSXElement(node) {
        const opening = node.openingElement;
        if (kitComponent(sourceCode, opening, sources) !== "Button") return;
        if (attribute(opening, "height") || literal(attribute(opening, "variant")) === "link") return;
        const own = classes(opening);
        if (own.some((name) => OWN_HEIGHT.test(name))) return;
        const what = own.includes("flex-col") && node.children.flatMap(rendered).length > 1 ? "a column" : severalLines(node.children, true);
        if (what) context.report({ node: opening, messageId: "cutOff", data: { what } });
      },
    };
  },
};

export default noCutOffButton;

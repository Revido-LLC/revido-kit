// `revido-kit/no-own-part`: the small things every app writes again. A heading
// with its own size, a date in its own format, a color picked for a status, the
// browser's confirm, a name beside an avatar and an icon with its own size each
// have a Kit part, so they look and read the same on every screen.

import { classStrings, classTokens } from "./class-strings.js";
import { kitComponent } from "./kit-import.js";
import { DEFAULT_KIT_SOURCES } from "./restyle.js";

/** The parts the rule knows, for its `except` option. */
export const OWN_PARTS = ["heading", "date", "status", "confirm", "person", "icon-size"];

const HEADING = /^h[1-6]$/;
const TEXT_LOOK = /^(?:text-(?:2xs|xs|sm|body|base|lg|xl|[2-9]xl)|font-(?:medium|semibold|bold|extrabold))$/;
const ICON_SIZE = /^(?:size|w|h)-/;
const DATE_METHODS = new Set(["toLocaleDateString", "toLocaleTimeString"]);
const DATE_FORMATTERS = new Set(["DateTimeFormat", "RelativeTimeFormat"]);
/** What the date libraries call writing a date; parsing and arithmetic are fine. */
const DATE_FUNCTIONS = /^(?:format|lightFormat|formatDistance\w*|formatRelative|formatDate|intlFormat\w*)$/;
const DATE_LIBRARIES = /^date-fns(?:-tz)?(?:\/|$)/;
const DIALOGS = new Set(["confirm", "alert", "prompt"]);
const WINDOW = new Set(["window", "globalThis", "self"]);
const TONED = new Set(["Badge", "InlineStatus"]);

const attribute = (opening, name) => opening.attributes.find((attr) => attr.type === "JSXAttribute" && attr.name.name === name);
const classes = (opening) => classStrings(attribute(opening, "className")?.value).flatMap(classTokens);
/** `md:hover:text-lg!` is `text-lg`. */
const bare = (name) => name.split(":").at(-1).replace(/^!|!$/g, "");
const isText = (node) => node.type === "JSXText" ? node.value.trim() !== "" : node.type === "Literal";

function findVariable(sourceCode, node, name) {
  for (let scope = sourceCode.getScope(node); scope; scope = scope.upper) {
    const variable = scope.set.get(name);
    if (variable) return variable;
  }
  return null;
}

/** The module a name was imported from, or undefined. */
function importSource(sourceCode, node, name) {
  const def = findVariable(sourceCode, node, name)?.defs[0];
  return def?.type === "ImportBinding" ? { source: def.parent.source.value, imported: def.node.imported?.name ?? def.node.imported?.value ?? "default" } : undefined;
}

/** A tone looked up or chosen by the words of a status: `TONES[status]`, `status === "paid" ? … : …`. */
function choosesTone(node) {
  if (!node) return false;
  if (node.type === "TSAsExpression" || node.type === "TSNonNullExpression") return choosesTone(node.expression);
  if (node.type === "LogicalExpression") return choosesTone(node.left);
  if (node.type === "MemberExpression") return node.computed && node.property.type !== "Literal";
  if (node.type !== "ConditionalExpression") return false;
  const { test } = node;
  return test.type === "BinaryExpression" && /^[!=]==?$/.test(test.operator) && [test.left, test.right].some((side) => side.type === "Literal" && typeof side.value === "string");
}

/** The expression of `{…}`, without spaces between elements. */
const shown = (children) => children.filter((child) => !(child.type === "JSXText" && child.value.trim() === "") && !(child.type === "JSXExpressionContainer" && child.expression.type === "JSXEmptyExpression"));

/** `person.name` as text, to compare what the avatar and the text beside it say. */
function sourceOf(sourceCode, node) {
  const value = node?.type === "JSXAttribute" ? node.value : node;
  if (!value) return "";
  if (value.type === "Literal") return String(value.value).trim();
  if (value.type === "JSXText") return value.value.trim();
  return value.type === "JSXExpressionContainer" ? sourceOf(sourceCode, value.expression) : sourceCode.getText(value).replaceAll("?.", ".");
}

/** The one text an element holds: `<span>{person.name}</span>`. */
function onlyText(sourceCode, node) {
  if (node.type === "JSXExpressionContainer" || isText(node)) return sourceOf(sourceCode, node);
  if (node.type !== "JSXElement" || !/^(?:span|p|div|strong|b)$/.test(node.openingElement.name.name ?? "")) return "";
  const inside = shown(node.children);
  return inside.length === 1 ? onlyText(sourceCode, inside[0]) : "";
}

/** @type {import("eslint").Rule.RuleModule} */
const noOwnPart = {
  meta: {
    type: "suggestion",
    schema: [{
      type: "object",
      properties: { importSources: { type: "array", items: { type: "string" } }, except: { type: "array", items: { enum: OWN_PARTS } } },
      additionalProperties: false,
    }],
    messages: {
      heading: "Own heading: '{{name}}' sets the size of a heading. Use `SectionHeading` for a part of a page, `PageHeader` for its title, or `CardTitle` in a Card.",
      date: "Own date: '{{name}}' writes a date in its own format. Use `<DateText value={…} />`, or `formatDate(…)` outside a component.",
      status: "Own status color: `{{name}}` picks its tone from a status here. Put the words and colors in one `defineStatuses({ … })` and show `<Status of={…} value={…} />`.",
      confirm: "Browser dialog: '{{name}}()' stops the page and follows no theme. Use `useConfirm()` to ask, and `toast` to tell.",
      person: "Own person: an `Avatar` with the same name beside it. Use `<PersonName name={…} src={…} />`.",
      iconSize: "Own icon size: '{{name}}' gives a Lucide icon a size. Use `<Icon as={{{icon}}} size=\"sm\" />` (xs 12, sm 14, md 16, lg 20, xl 24px); in a Kit component leave the size out.",
    },
  },
  create(context) {
    const { importSources = DEFAULT_KIT_SOURCES, except = [] } = context.options[0] ?? {};
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const isOn = (part) => !except.includes(part);
    let hasScreen = false;
    /** Dates are reported at the end: only a file with a screen in it has to use the Kit for them. */
    const dates = [];
    const date = (node, name) => dates.push({ node, name });

    return {
      JSXOpeningElement(node) {
        hasScreen = true;
        const name = node.name.type === "JSXIdentifier" ? node.name.name : "";
        if (HEADING.test(name) && isOn("heading")) {
          const look = classes(node).find((each) => TEXT_LOOK.test(bare(each)));
          if (look) context.report({ node, messageId: "heading", data: { name: look } });
        }
        if (isOn("status") && TONED.has(kitComponent(sourceCode, node, importSources) ?? "")) {
          const tone = attribute(node, "tone")?.value;
          if (tone?.type === "JSXExpressionContainer" && choosesTone(tone.expression)) context.report({ node, messageId: "status", data: { name } });
        }
        if (isOn("icon-size") && name && importSource(sourceCode, node, name)?.source === "lucide-react") {
          const size = attribute(node, "size") ? "size" : classes(node).find((each) => ICON_SIZE.test(bare(each)));
          if (size) context.report({ node, messageId: "iconSize", data: { name: size, icon: name } });
        }
      },
      JSXElement(node) {
        if (!isOn("person")) return;
        const children = shown(node.children);
        if (children.length !== 2) return;
        const [first, second] = children;
        if (first.type !== "JSXElement" || kitComponent(sourceCode, first.openingElement, importSources) !== "Avatar") return;
        const person = sourceOf(sourceCode, attribute(first.openingElement, "name"));
        if (person && onlyText(sourceCode, second) === person) context.report({ node: first.openingElement, messageId: "person" });
      },
      CallExpression(node) {
        const { callee } = node;
        const isMember = callee.type === "MemberExpression" && !callee.computed;
        const name = isMember ? callee.property.name : callee.type === "Identifier" ? callee.name : "";
        if (DIALOGS.has(name) && isOn("confirm")) {
          const isBrowser = isMember ? callee.object.type === "Identifier" && WINDOW.has(callee.object.name) : !findVariable(sourceCode, node, name)?.defs.length;
          if (isBrowser) context.report({ node, messageId: "confirm", data: { name } });
        }
        const isDate = isMember && callee.object.type === "NewExpression" && callee.object.callee.name === "Date";
        if (isMember && (DATE_METHODS.has(name) || (isDate && name === "toLocaleString"))) date(node, name);
        if (!isMember && name) {
          const from = importSource(sourceCode, node, name);
          if (from && DATE_LIBRARIES.test(String(from.source)) && DATE_FUNCTIONS.test(from.imported)) date(node, name);
        }
      },
      NewExpression(node) {
        const { callee } = node;
        if (callee.type === "MemberExpression" && callee.object.type === "Identifier" && callee.object.name === "Intl" && DATE_FORMATTERS.has(callee.property.name)) date(node, `Intl.${callee.property.name}`);
      },
      "Program:exit"() {
        if (!hasScreen || !isOn("date")) return;
        for (const { node, name } of dates) context.report({ node, messageId: "date", data: { name } });
      },
    };
  },
};

export default noOwnPart;

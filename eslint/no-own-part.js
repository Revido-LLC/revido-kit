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
const DATE_FUNCTIONS = /^(?:format|lightFormat|formatDistance\w*|formatRelative|formatDate|formatInTimeZone|intlFormat\w*)$/;
const DATE_LIBRARIES = /^date-fns(?:-tz)?(?:\/|$)/;
/** The libraries with a date object of their own, and how it writes itself. */
const DATE_OBJECTS = /^(?:dayjs|moment|moment-timezone|luxon)$/;
const DATE_OBJECT_METHODS = new Set(["format", "fromNow", "toFormat", "toRelative"]);
const DIALOGS = new Set(["confirm", "alert", "prompt"]);
const WINDOW = new Set(["window", "globalThis", "self"]);
/** The sizes of Icon, in pixels. */
const ICON_SIZES = [["xs", 12], ["sm", 14], ["md", 16], ["lg", 20], ["xl", 24]];
/** What something is, not how far it is: Badge with a category tone is right there. */
const KIND = /(?:kind|type|category|tag|label|group|index|role)s?$/i;
const STATE = /(?:status|state|stage|phase|priority)$/i;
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

/** The last name of `task.status`, `status` or `row.original.status!`. */
function lastName(node) {
  if (node?.type === "TSAsExpression" || node?.type === "TSNonNullExpression") return lastName(node.expression);
  if (node?.type === "ChainExpression") return lastName(node.expression);
  if (node?.type === "MemberExpression") return node.computed ? "" : node.property.name;
  return node?.type === "Identifier" ? node.name : "";
}

/** A tone looked up or chosen by the words of a status: `TONES[status]`, `status === "paid" ? … : …`, `toneOf(status)`. */
function choosesTone(node) {
  if (!node) return false;
  if (node.type === "TSAsExpression" || node.type === "TSNonNullExpression") return choosesTone(node.expression);
  if (node.type === "LogicalExpression") return choosesTone(node.left);
  if (node.type === "CallExpression") return node.arguments.some((argument) => STATE.test(lastName(argument)));
  // A tone per place in a list, `TONES[i % 5]`, is no status.
  if (node.type === "MemberExpression") return node.computed && node.property.type !== "Literal" && node.property.type !== "BinaryExpression" && !KIND.test(lastName(node.property));
  if (node.type !== "ConditionalExpression") return false;
  const { test } = node;
  if (test.type !== "BinaryExpression" || !/^[!=]==?$/.test(test.operator)) return false;
  const isWord = (side) => side.type === "Literal" && typeof side.value === "string";
  return (isWord(test.left) && !KIND.test(lastName(test.right))) || (isWord(test.right) && !KIND.test(lastName(test.left)));
}

/** "yyyy-MM-dd" is for a field, a key or an address, not for people. */
const isMachinePattern = (node) => node?.type === "Literal" && typeof node.value === "string" && /^y/i.test(node.value) && !/MMM|E|do|a/.test(node.value.replaceAll(/'[^']*'|\[[^\]]*\]/g, ""));

/** The names in `{ month: "long", year: "numeric" }`, or undefined when they are not all there to read. */
function optionNames(node) {
  if (node?.type !== "ObjectExpression" || !node.properties.every((property) => property.type === "Property" && !property.computed)) return undefined;
  return node.properties.map(({ key }) => key.name ?? key.value);
}

/** A part of a date, as over a calendar ("December 2026", "Mon"), and the locales whose date is an ISO date: no `DateText`. */
function isNoDateText([locale, options]) {
  const names = optionNames(options);
  const isIso = locale?.type === "Literal" && (locale.value === "en-CA" || locale.value === "sv-SE");
  if (isIso && (!options || names?.every((name) => name === "timeZone"))) return true;
  return Boolean(names?.some((name) => /^(?:month|weekday|year|era|timeZoneName)$/.test(name)) && !names.some((name) => /^(?:day|hour|minute|dateStyle|timeStyle)$/.test(name)));
}

/** The import a chain such as `dayjs(date).tz(zone).add(1, "day")` starts with. */
function chainSource(sourceCode, node) {
  let start = node;
  while (start.type === "CallExpression" || start.type === "NewExpression" || start.type === "MemberExpression") start = start.type === "MemberExpression" ? start.object : start.callee;
  return start.type === "Identifier" ? importSource(sourceCode, start, start.name) : undefined;
}

/** `size-4` and `size={16}` as the size of Icon that comes closest. */
function iconSize(opening) {
  const value = attribute(opening, "size")?.value;
  const literal = value?.type === "JSXExpressionContainer" ? value.expression : value;
  const step = classes(opening).map((each) => /^(?:size|w|h)-(\d+(?:\.\d+)?)$/.exec(bare(each))?.[1]).find(Boolean);
  const pixels = literal?.type === "Literal" ? Number(literal.value) : Number(step) * 4;
  if (!pixels) return "md";
  return ICON_SIZES.reduce((best, size) => (Math.abs(size[1] - pixels) < Math.abs(best[1] - pixels) ? size : best))[0];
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
      date: "Own date: '{{name}}' writes a date in its own format. Use `<DateText value={…} />`, or `formatDate(…)` for a string. For something they do not write, such as a file name or a value for another program, disable the rule there with the reason.",
      status: "Own status color: `{{name}}` picks its tone from a status here. Put the words and colors in one `defineStatuses({ … })` and show `<Status of={…} value={…} />`. For a kind or a tag a tone of its own is fine: disable the rule there with the reason.",
      confirm: "Browser dialog: '{{name}}()' stops the page and follows no theme. Use `useConfirm()` to ask, `toast` to tell, and a `Dialog` with a `TextField` for an answer in words.",
      person: "Own person: an `Avatar` with the same name beside it. Use `<PersonName name={…} src={…} />`.",
      iconSize: "Own icon size: '{{name}}' gives a Lucide icon a size. Use `<Icon as={{{icon}}} size=\"{{size}}\" />` (xs 12, sm 14, md 16, lg 20, xl 24px); in a Kit component leave the size out.",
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
    /** `Intl.DateTimeFormat(…)`, with or without `new`; not the reader's zone, `Intl.DateTimeFormat().resolvedOptions()`. */
    const intl = (node) => {
      const { callee, parent } = node;
      if (callee.type !== "MemberExpression" || callee.object.type !== "Identifier" || callee.object.name !== "Intl" || !DATE_FORMATTERS.has(callee.property.name)) return;
      if (parent.type === "MemberExpression" && parent.property.name === "resolvedOptions") return;
      if (!isNoDateText(node.arguments)) date(node, `Intl.${callee.property.name}`);
    };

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
          if (size) context.report({ node, messageId: "iconSize", data: { name: size, icon: name, size: iconSize(node) } });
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
        if (isMember && (DATE_METHODS.has(name) || (isDate && name === "toLocaleString")) && !isNoDateText(node.arguments)) date(node, name);
        if (isMember && DATE_OBJECT_METHODS.has(name) && DATE_OBJECTS.test(chainSource(sourceCode, callee.object)?.source ?? "")) {
          // Without a pattern dayjs and moment write an ISO date.
          const isIso = (name === "format" && !node.arguments.length) || isMachinePattern(node.arguments[0]);
          if (!isIso) date(node, name);
        }
        const isNamespace = isMember && callee.object.type === "Identifier";
        const from = isNamespace ? importSource(sourceCode, node, callee.object.name) : !isMember && name ? importSource(sourceCode, node, name) : undefined;
        if (from && DATE_LIBRARIES.test(String(from.source)) && !node.arguments.some(isMachinePattern)) {
          // `import format from "date-fns/format"` and `import * as dates from "date-fns"`.
          const written = isNamespace ? name : from.imported === "default" ? String(from.source).split("/").at(-1) : from.imported;
          if (DATE_FUNCTIONS.test(written)) date(node, name);
        }
        intl(node);
      },
      NewExpression: intl,
      "Program:exit"() {
        if (!hasScreen || !isOn("date")) return;
        for (const { node, name } of dates) context.report({ node, messageId: "date", data: { name } });
      },
    };
  },
};

export default noOwnPart;

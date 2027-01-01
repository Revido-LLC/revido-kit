// `revido-kit/no-own-part`: the small things every app writes again. A heading
// with its own size, a date in its own format, a color picked for a status, the
// browser's confirm, a name beside an avatar and an icon with its own size each
// have a Kit part, so they look and read the same on every screen.

import { attribute, classes, findVariable, hasSpread, importSource, plainClasses, shown, valueOf } from "./jsx.js";
import { kitComponent } from "./kit-import.js";
import { remedy } from "./remedy.js";
import { classifyClass, DEFAULT_KIT_SOURCES, EXACT_PROPS } from "./restyle.js";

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

/** `md:hover:text-lg!` is `text-lg`. */
const bare = (name) => name.split(":").at(-1).replace(/^!|!$/g, "");
const isText = (node) => node.type === "JSXText" ? node.value.trim() !== "" : node.type === "Literal";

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

/** Attributes a Lucide icon and `Icon` read the same way. */
const SHARED = /^(?:className|size|key|ref|id|aria-hidden|data-.+)$/;
/** In the Kit's Icon already. */
const ICON_CLASSES = new Set(["shrink-0", "inline-block"]);
const DISPLAY = /^(?:block|inline|hidden|contents|flex|grid|table|inline-(?:block|flex|grid))$/;

/** `<Inbox className="size-4 text-success" />` as Icon, when it says everything the icon says now. */
function asIcon(opening, name) {
  const own = attribute(opening, "className") ? plainClasses(opening) : [];
  if (!own || hasSpread(opening) || !opening.selfClosing || !opening.attributes.every((attr) => SHARED.test(attr.name.name))) return undefined;
  const isHidden = attribute(opening, "aria-hidden");
  if (isHidden?.value && String(valueOf(isHidden).value) !== "true") return undefined;
  // A spinner is no icon: `Spinner` is the part for it.
  if (name.startsWith("Loader") || own.some((each) => bare(each) === "animate-spin")) return undefined;
  const sizes = own.filter((each) => ICON_SIZE.test(bare(each)));
  const steps = sizes.map((each) => /^(?:size|w|h)-(\d+(?:\.\d+)?)$/.exec(each)?.[1]);
  const written = attribute(opening, "size")?.value;
  const pixels = written?.type === "JSXExpressionContainer" ? written.expression.value : written?.value;
  const isSquare = new Set(steps).size === 1 && (sizes.length === 1 ? sizes[0].startsWith("size-") : sizes.length === 2 && !sizes.some((each) => each.startsWith("size-")));
  const exact = ICON_SIZES.find(([, each]) => each === (sizes.length ? isSquare && Number(steps[0]) * 4 : Number(pixels)));
  if (!exact) return undefined;
  const rest = own.filter((each) => !sizes.includes(each) && !ICON_CLASSES.has(each));
  // Only a single color that is a tone by itself can go; two, or one for hover or dark, say more than a tone.
  const color = rest.filter((each) => classifyClass(each) === "color");
  if (color.length > 1) return undefined;
  const tone = color.length ? EXACT_PROPS.find((each) => each.component === "Icon" && each.class === color[0])?.prop : 'tone="inherit"';
  if (!tone || rest.some((each) => !color.includes(each) && ![null, "placement"].includes(classifyClass(each)))) return undefined;
  const others = opening.attributes.filter((attr) => !/^(?:className|size|aria-hidden)$/.test(attr.name.name));
  return { props: [`as={${name}}`, `size="${exact[0]}"`, tone], others, rest: rest.filter((each) => !color.includes(each)), hasDisplay: own.some((each) => DISPLAY.test(bare(each))) };
}

/** A bare svg is a block, and Icon stands in the line of the text. In a flex or grid parent that is the same. */
function isLaidOut(node, kit) {
  let parent = node.parent.parent;
  while (/^(?:JSXExpressionContainer|JSXFragment|LogicalExpression|ConditionalExpression)$/.test(parent?.type)) parent = parent.parent;
  // An entry with a `kind` is drawn by a part that lays its icon out.
  if (parent?.type === "Property") return parent.parent.properties.some((each) => each.key?.name === "kind");
  return parent?.type === "JSXElement" && (kit(parent.openingElement) === "Button" || classes(parent.openingElement).some((each) => /^(?:inline-)?(?:flex|grid)$/.test(each)));
}

/** Parts that give an icon their own size unless it has a size class: for `size={14}` they do not look. */
const SIZES_ICONS = /Button$|Close$|Trigger$|^Tab$|^SegmentedControl$/;

/** What `size={…}` of an icon does at this place: "kept", "ignored" by the Button around it, or "unknown". */
function sizeFate(node, kit) {
  for (let child = node.parent, parent = child.parent; parent; child = parent, parent = parent.parent) {
    // Handed to a part, which may size it; the leading icon of a row or an option has one size anyway.
    if (parent.type === "JSXAttribute") return "unknown";
    if (parent.type === "Property") return parent.parent.properties.some((each) => each.key?.name === "kind") ? "kept" : "unknown";
    if (/Function/.test(parent.type) && parent.parent.type !== "CallExpression") return "kept";
    if (parent.type !== "JSXElement") continue;
    const opening = parent.openingElement;
    const component = kit(opening);
    if (component === "Button") {
      const size = attribute(opening, "size") ? valueOf(attribute(opening, "size"))?.value : "md";
      if (hasSpread(opening) || typeof size !== "string") return "unknown";
      return /^(?:sm|md|lg)$/.test(size) ? "ignored" : "kept";
    }
    if (component ? SIZES_ICONS.test(component) : !/^[a-z]/.test(opening.name.name ?? "")) return "unknown";
  }
  return "kept";
}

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
    fixable: "code",
    hasSuggestions: true,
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
      useIcon: "Use `Icon`, with its own line weight",
    },
  },
  create(context) {
    const { importSources = DEFAULT_KIT_SOURCES, except = [] } = context.options[0] ?? {};
    const sourceCode = context.sourceCode ?? context.getSourceCode();
    const isOn = (part) => !except.includes(part);
    /** The name of the Kit's Icon here, and how to import it when it is not yet; undefined when the name is taken. */
    function kitIcon(node) {
      const imports = sourceCode.ast.body.filter((each) => each.type === "ImportDeclaration" && each.importKind !== "type");
      const fromKit = imports.filter(({ source }) => DEFAULT_KIT_SOURCES.includes(source.value) && !/\/next$/.test(source.value));
      const isIcon = (each) => each.type === "ImportSpecifier" && each.importKind !== "type" && (each.imported.name ?? each.imported.value) === "Icon";
      const known = fromKit.flatMap((each) => each.specifiers).find(isIcon);
      if (known) return findVariable(sourceCode, node, known.local.name)?.defs[0]?.node === known ? { name: known.local.name } : undefined;
      if (findVariable(sourceCode, node, "Icon")) return undefined;
      const last = fromKit.flatMap((each) => each.specifiers).findLast((each) => each.type === "ImportSpecifier");
      const before = imports.at(-1);
      const quote = before.source.raw[0];
      const line = `${sourceCode.text.includes("\r\n") ? "\r\n" : "\n"}import { Icon } from ${quote}@revido/kit${quote}${sourceCode.getText(before).endsWith(";") ? ";" : ""}`;
      const write = (fixer) => (last ? fixer.insertTextAfter(last, ", Icon") : fixer.insertTextAfter(before, line));
      return { name: "Icon", write };
    }

    function iconFix(node, name) {
      // A comment in the tag would be lost.
      const icon = sourceCode.getCommentsInside(node).length ? undefined : asIcon(node, name);
      if (!icon) return {};
      const size = attribute(node, "size");
      const kit = (opening) => kitComponent(sourceCode, opening, importSources);
      // Only a `size-*` class is stronger than the size a part gives its icons.
      const fate = classes(node).some((each) => bare(each).startsWith("size-")) ? "kept" : sizeFate(node, kit);
      // The Button sizes it already, so the prop can go and nothing moves.
      if (fate === "ignored" && size && !classes(node).some((each) => ICON_SIZE.test(bare(each)))) return { fix: (fixer) => fixer.removeRange([sourceCode.getTokenBefore(size).range[1], size.range[1]]) };
      const part = fate === "kept" ? kitIcon(node) : undefined;
      if (!part) return {};
      if (!icon.hasDisplay && !isLaidOut(node, kit)) icon.rest.unshift("block");
      const text = [part.name, ...icon.props, ...icon.others.map((attr) => sourceCode.getText(attr)), ...(icon.rest.length ? [`className="${icon.rest.join(" ")}"`] : [])].join(" ");
      return remedy(context, "useIcon", {}, (fixer) => [...(part.write ? [part.write(fixer)] : []), fixer.replaceText(node, `<${text} />`)]);
    }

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
          if (size) context.report({ node, messageId: "iconSize", data: { name: size, icon: name, size: iconSize(node) }, ...iconFix(node, name) });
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

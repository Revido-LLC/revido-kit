// Import-free data and classifier for `revido-kit/no-kit-restyle`: which
// utility classes an app may pass to a Kit component via `className`
// (placement) and which override what the component owns (colour, type,
// spacing, size, shape). Unknown utilities are never reported.

/** Import sources whose named imports are Kit components by default. */
export const DEFAULT_KIT_SOURCES = ["@revido/kit", "@revido/kit/next", "@revido-llc/kit", "@revido-llc/kit/next"];

/** Strip variant prefixes, a leading `!` and a leading `-` from a class. */
export function baseUtility(token) {
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < token.length; i += 1) {
    const ch = token[i];
    if (ch === "[" || ch === "(") depth += 1;
    else if (ch === "]" || ch === ")") depth = Math.max(0, depth - 1);
    else if (ch === ":" && depth === 0) cut = i;
  }
  let base = token.slice(cut + 1);
  if (base.startsWith("!")) base = base.slice(1);
  if (base.endsWith("!")) base = base.slice(0, -1);
  if (base.startsWith("-")) base = base.slice(1);
  return base;
}

const SIDES = "[trblxyse]?";
const TYPE_SIZES = "(?:xs|sm|base|lg|xl|[2-9]xl|2xs|body|reading)";

const PLACEMENT = [
  new RegExp(`^m${SIDES}-`),
  /^(?:min-|max-)?w-/,
  // Vertical twin of `min-w-0`: lets a flex/grid child shrink below its content.
  /^min-h-0$/,
  /^(?:grow|shrink)(?:-|$)/,
  /^(?:basis|self|justify-self|place-self|order)-/,
  /^(?:col|row)-/,
  /^(?:absolute|relative|fixed|sticky|static|hidden|block|contents|sr-only|truncate)$/,
  /^inline(?:-|$)/,
  /^(?:top|right|bottom|left|start|end|z)-/,
  /^inset(?:-|$)/,
  /^overflow(?:-|$)/,
  /^text-(?:left|center|right|start|end)$/,
  new RegExp(`^scroll-m${SIDES}-`),
];

// Checked in order; the first match wins. `text-*` and `border*` need care.
const OWNED = [
  ["type", new RegExp(`^text-${TYPE_SIZES}(?:/.+)?$`)],
  ["type", /^text-\[(?:length:|\d|\.)/],
  ["type", /^text-(?:wrap|nowrap|balance|pretty)$/],
  [null, /^text-(?:ellipsis|clip)$/],
  ["color", /^text-/],
  ["type", /^(?:font|leading|tracking|whitespace|break|line-clamp)-/],
  ["type", /^(?:uppercase|lowercase|capitalize|normal-case)$/],
  // border: width is shape, style keywords are ignored, everything else is colour.
  ["shape", /^border(?:-\d+|-\[\d[^\]]*\])?$/],
  ["shape", new RegExp(`^border-[trblxyse](?:-(?:\\d+|\\[\\d[^\\]]*\\]))?$`)],
  [null, /^border-(?:solid|dashed|dotted|double|hidden|none|collapse|separate|spacing-.*)$/],
  ["color", /^border-/],
  ["shape", /^ring(?:-\d+|-\[\d[^\]]*\])?$/],
  [null, /^ring-(?:inset|offset-\d+)$/],
  ["color", /^ring-/],
  [null, /^outline(?:-(?:none|hidden|dashed|dotted|double|\d+|offset-.*))?$/],
  ["color", /^outline-/],
  ["shape", /^rounded(?:-|$)/],
  ["shape", /^shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl|inner|none)|-\[(?!color:|#|rgb|var\().*\])?$/],
  ["color", /^shadow-/],
  ["color", /^(?:bg|fill|placeholder|decoration|opacity)-/],
  [null, /^stroke-\d+$/],
  ["color", /^stroke-/],
  ["spacing", new RegExp(`^p${SIDES}-`)],
  ["spacing", /^(?:gap|space)-/],
  ["size", /^(?:h|min-h|max-h|size)-/],
];

/** Classify a class token: an owned group, "placement", or null (unknown). */
export function classifyClass(token) {
  const base = baseUtility(token);
  if (PLACEMENT.some((re) => re.test(base))) return "placement";
  for (const [group, re] of OWNED) if (re.test(base)) return group;
  return null;
}

const GAP_CLASSES = ["gap-", "space-"];
// Free-content containers take whatever height their layout gives them.
const HEIGHT_CLASSES = ["h-full", "min-h-", "max-h-"];
const CONTAINER = { classes: [...GAP_CLASSES, ...HEIGHT_CLASSES] };
const CARD_PART = { groups: ["spacing"], classes: ["border-t", "border-b"] };
const BODY_PART = { groups: ["spacing"], classes: ["border-t", "border-b", ...HEIGHT_CLASSES] };

/**
 * Per-component allowances. A `classes` entry ending in `-` matches by
 * prefix; any other entry matches the base utility exactly.
 */
export const COMPONENT_ALLOWANCES = {
  Card: CONTAINER,
  Popover: CONTAINER,
  PopoverContent: CONTAINER,
  TabPanel: CONTAINER,
  Page: CONTAINER,
  PageInset: CONTAINER,
  DialogBody: BODY_PART,
  SheetBody: BODY_PART,
  CardHeader: CARD_PART,
  CardContent: CARD_PART,
  CardFooter: CARD_PART,
  // A scrolling log with no height of its own: its height is the caller's layout decision.
  ChatThread: { groups: ["size"] },
  // Draws with `currentColor` and has no tone prop: colour comes from the caller.
  Spinner: { groups: ["color"] },
  Skeleton: { groups: ["size", "shape"] },
};

const note = (text) => ({ kind: "note", hint: text });
const ICON_HINTS = (component) => [
  { component, match: /^size-/, hint: "the `size` prop" },
  { component, group: "color", match: /^text-/, hint: "the `tone` prop" },
];

/**
 * Hints for a reported class; `match` tests the base utility and an optional
 * `group` must equal the class's group. Code in a hint stands in backticks. A `kind: "prop"` hint (the default)
 * names the prop that replaces the class and is rendered as "Use …."; a
 * `kind: "note"` hint is a full sentence rendered as written.
 */
export const RESTYLE_HINTS = [
  { component: "Card", match: /^p-3$/, hint: '`padding="sm"`' },
  { component: "Card", match: /^p-4$/, hint: '`padding="md"`' },
  { component: "Card", match: /^p-5$/, hint: '`padding="md"` or `"lg"`' },
  { component: "Card", match: /^p-6$/, hint: '`padding="lg"`' },
  { component: "Label", match: /^text-(?:muted-foreground|foreground-tertiary)$/, hint: '`tone="muted"`' },
  { component: "Label", match: /^text-body$/, hint: '`size="md"`' },
  { component: "PageBar", match: /^text-(?:lg|xl|2xl)$/, hint: '`titleSize="large"`' },
  { component: "Button", match: /^text-muted-foreground$/, hint: '`variant="quiet"`' },
  { component: "Button", match: /^(?:h-auto|whitespace-normal)$/, hint: '`height="content"`' },
  { component: "Button", match: /^h-6$/, hint: '`size="xs"` (or `"icon-xs"`)' },
  { component: "Button", match: /^h-7$/, hint: '`size="sm"` (or `"icon-sm"`)' },
  { component: "Button", match: /^h-8$/, ...note("`h-8` is already the default height; remove it.") },
  { component: "Button", match: /^h-9$/, hint: '`size="lg"`' },
  { component: "Button", match: /^size-6$/, hint: '`size="icon-xs"`' },
  { component: "Button", match: /^size-7$/, hint: '`size="icon-sm"`' },
  { component: "Button", match: /^size-8$/, hint: '`size="icon"`' },
  { component: "Button", match: /^size-9$/, hint: '`size="icon-lg"`' },
  { component: "Button", match: /^rounded-full$/, hint: '`shape="pill"`' },
  { component: "Input", match: /^h-7$/, hint: '`size="compact"`' },
  { component: "Input", match: /^h-8$/, ...note("`h-8` is already the default height; remove it.") },
  { component: "Input", match: /^h-9$/, ...note("`Input` has no 36px size; remove `h-9` for the default 32px.") },
  ...ICON_HINTS("Icon"),
  ...ICON_HINTS("IconTile"),
  { component: "IconTile", match: /^ring(?:-|$)/, hint: '`variant="ring"`' },
  { component: "ProgressRing", match: /^size-/, hint: "the `size` prop" },
  { component: "ProgressRing", group: "color", match: /^(?:text|stroke)-/, hint: "the `tone` prop" },
  ...["DialogTitle", "SheetTitle", "DialogHeader", "SheetHeader", "DialogDescription", "SheetDescription"].map((component) => ({ component, match: /-center$/, ...note("The heading of every dialog and sheet starts at the start edge; remove it.") })),
  // StatusIcon takes a CSS colour and a pixel size, not tone or named sizes.
  { component: "StatusIcon", match: /^size-/, hint: "`size={px}`" },
  { component: "StatusIcon", group: "color", match: /^text-/, hint: "the `color` prop" },
];

/**
 * Classes with a prop that looks exactly the same. Card is not among them: its `padding` also spaces and reshapes what is inside. `isVisible` marks a prop that brings a little more, such as the
 * stroke of an icon size: `revido upgrade` and the editor offer that one, `eslint --fix` does not make it unasked.
 */
export const EXACT_PROPS = [
  { component: "Button", class: "rounded-full", prop: 'shape="pill"' },
  { component: "Label", class: "text-body", prop: 'size="md"' },
  { component: "Label", class: "text-muted-foreground", prop: 'tone="muted"' },
  { component: "Label", class: "text-foreground-tertiary", prop: 'tone="muted"' },
  ...[["3", "xs"], ["3.5", "sm"], ["4", "md"], ["5", "lg"], ["6", "xl"]].map(([step, size]) => ({ component: "Icon", class: `size-${step}`, prop: `size="${size}"`, isVisible: true })),
  ...[["foreground-secondary", "secondary"], ["foreground-tertiary", "tertiary"], ["muted-foreground", "tertiary"], ["primary-text", "primary"], ["success", "success"], ["warning", "warning"], ["destructive", "danger"], ["info", "info"]]
    .map(([token, tone]) => ({ component: "Icon", class: `text-${token}`, prop: `tone="${tone}"` })),
];

/** Headings of overlays start at the start, everywhere: a centered one beside the others looks like a mistake. */
const START_ALIGNED = /^(?:Dialog|Sheet|AlertDialog)(?:Header|Title|Description)$/;
/** `items-*` moves the text sideways only in a column: DialogTitle and the descriptions are rows, and a header can be made one. */
const movesSideways = (component, classes) => component.endsWith("Header") && !classes.some((token) => /^(?:flex-row|(?:inline-)?grid)(?:-|$)/.test(baseUtility(token)));
const ALIGNMENT = /^(?:text-(?:center|right|end)|justify-(?:center|end)|items-(?:center|end)|(?:place|justify)-items-(?:center|end))$/;

/** The group of a class on this component, among its other `classes`. The same alignment class is placement on most of them. */
export function restyleGroup(component, token, classes = []) {
  const base = baseUtility(token);
  if (START_ALIGNED.test(component) && ALIGNMENT.test(base) && (!base.startsWith("items-") || movesSideways(component, classes))) return "alignment";
  return classifyClass(token);
}

function isAllowed(component, token, group) {
  const allowance = COMPONENT_ALLOWANCES[component];
  if (!allowance) return false;
  if (allowance.groups?.includes(group)) return true;
  const base = baseUtility(token);
  return (allowance.classes ?? []).some((entry) => (entry.endsWith("-") ? base.startsWith(entry) : base === entry));
}

/**
 * The owned, non-allowed classes passed to `component` (original tokens,
 * deduped, in order) plus the distinct hints they trigger, or null. `hints`
 * are prop suggestions ("Use …"); `notes` are full sentences.
 */
export function findRestyle(component, classes) {
  const reported = [];
  for (const token of classes) {
    if (reported.includes(token)) continue;
    const group = restyleGroup(component, token, classes);
    if (group === null || group === "placement") continue;
    if (isAllowed(component, token, group)) continue;
    reported.push(token);
  }
  if (reported.length === 0) return null;
  const hints = [];
  const notes = [];
  for (const token of reported) {
    const base = baseUtility(token);
    for (const entry of RESTYLE_HINTS) {
      if (entry.component !== component || !entry.match.test(base)) continue;
      if (entry.group && classifyClass(token) !== entry.group) continue;
      const list = entry.kind === "note" ? notes : hints;
      if (!list.includes(entry.hint)) list.push(entry.hint);
    }
  }
  return { classes: reported, hints, notes };
}

const MARGIN = /^(?:m[trblxyse]?|space-[xy])-|^\[margin/;
// Zero adds no space: it takes away a margin the browser, or a smaller screen, put there.
const NO_SPACE = /^(?:m[trblxyse]?|space-[xy])-(?:0|\[0(?:px|rem|em)?\])$|^space-[xy]-reverse$|^\[margin[a-z-]*:0(?:px|rem|em)?\]$/;

/** The classes that make space with a margin (`mt-4`, `-mx-2`, `mx-auto`, `space-y-2`), in order and without doubles. */
export function findMargins(classes) {
  return [...new Set(classes)].filter((token) => {
    const base = baseUtility(token);
    return MARGIN.test(base) && !NO_SPACE.test(base);
  });
}

/** What to write in place of these margins. */
export function marginHint(classes) {
  const bases = classes.map((token) => [token, baseUtility(token)]);
  const isAuto = ([, base]) => /-auto$/.test(base);
  const isNegative = ([token, base]) => token.replaceAll("!", "").endsWith(`-${base}`);
  const hints = [];
  if (bases.some(isAuto)) hints.push("Align on the parent: `justify-center` or `items-center` to center, `justify-between` to push apart.");
  if (bases.some(isNegative)) hints.push("Put the padding on the parts that need it, so nothing has to reach out of it.");
  if (hints.length === 0 || bases.some((each) => !isAuto(each) && !isNegative(each))) hints.push("Put `gap-*` on the parent `flex` or `grid`, or padding on the container that owns the inset.");
  return hints.join(" ");
}

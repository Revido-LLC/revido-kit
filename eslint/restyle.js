// Import-free data and classifier for `revido-kit/no-kit-restyle`: which
// utility classes an app may pass to a Kit component via `className`
// (placement) and which override what the component owns (colour, type,
// spacing, size, shape). Unknown utilities are never reported.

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
const TYPE_SIZES = "(?:xs|sm|base|lg|xl|[2-9]xl|2xs|body)";

const PLACEMENT = [
  new RegExp(`^m${SIDES}-`),
  /^(?:min-|max-)?w-/,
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
const CARD_PART = { groups: ["spacing"], classes: ["border-t", "border-b"] };

/**
 * Per-component allowances. A `classes` entry ending in `-` matches by
 * prefix; any other entry matches the base utility exactly.
 */
export const COMPONENT_ALLOWANCES = {
  Card: { classes: GAP_CLASSES },
  Popover: { classes: GAP_CLASSES },
  PopoverContent: { classes: GAP_CLASSES },
  TabPanel: { classes: GAP_CLASSES },
  Page: { classes: GAP_CLASSES },
  PageInset: { classes: GAP_CLASSES },
  DialogBody: { classes: GAP_CLASSES },
  SheetBody: { classes: GAP_CLASSES },
  CardHeader: CARD_PART,
  CardContent: CARD_PART,
  CardFooter: CARD_PART,
  Skeleton: { groups: ["size", "shape"] },
};

const RESTATED_SHAPE = "rounded-full is already the default shape; remove it";
const RESTATED_HEIGHT = "h-8 is already the default height; remove it";
const ICON_HINTS = (component) => [
  { component, match: /^size-/, hint: "the size prop" },
  { component, match: /^text-(?!left$|center$|right$|start$|end$|\[(?:length:|\d|\.)|(?:xs|sm|base|lg|xl|[2-9]xl|2xs|body)(?:\/|$))/, hint: "the tone prop" },
];

/** Hints name the prop that replaces a class; `match` tests the base utility. */
export const RESTYLE_HINTS = [
  { component: "Card", match: /^p-3$/, hint: 'padding="sm"' },
  { component: "Card", match: /^p-4$/, hint: 'padding="md"' },
  { component: "Card", match: /^p-5$/, hint: 'padding="md" or "lg"' },
  { component: "Card", match: /^p-6$/, hint: 'padding="lg"' },
  { component: "Label", match: /^text-(?:muted-foreground|foreground-tertiary)$/, hint: 'tone="muted"' },
  { component: "Label", match: /^text-body$/, hint: 'size="md"' },
  { component: "Button", match: /^text-muted-foreground$/, hint: 'variant="quiet"' },
  { component: "Button", match: /^h-7$/, hint: 'size="sm" (or "icon-sm")' },
  { component: "Button", match: /^h-6$/, hint: 'size="xs" (or "icon-xs")' },
  { component: "Button", match: /^rounded-full$/, hint: RESTATED_SHAPE },
  { component: "Input", match: /^h-7$/, hint: 'size="compact"' },
  { component: "Input", match: /^h-8$/, hint: RESTATED_HEIGHT },
  { component: "Input", match: /^h-9$/, hint: "no 36px field size; use the default or keep it with a disable reason" },
  ...ICON_HINTS("Icon"),
  ...ICON_HINTS("IconTile"),
  ...ICON_HINTS("StatusIcon"),
];

function isAllowed(component, token, group) {
  const allowance = COMPONENT_ALLOWANCES[component];
  if (!allowance) return false;
  if (allowance.groups?.includes(group)) return true;
  const base = baseUtility(token);
  return (allowance.classes ?? []).some((entry) => (entry.endsWith("-") ? base.startsWith(entry) : base === entry));
}

/**
 * The owned, non-allowed classes passed to `component` (original tokens,
 * deduped, in order) plus the distinct hints they trigger, or null.
 */
export function findRestyle(component, classes) {
  const reported = [];
  for (const token of classes) {
    if (reported.includes(token)) continue;
    const group = classifyClass(token);
    if (group === null || group === "placement") continue;
    if (isAllowed(component, token, group)) continue;
    reported.push(token);
  }
  if (reported.length === 0) return null;
  const hints = [];
  for (const token of reported) {
    const base = baseUtility(token);
    for (const entry of RESTYLE_HINTS) {
      if (entry.component === component && entry.match.test(base) && !hints.includes(entry.hint)) hints.push(entry.hint);
    }
  }
  return { classes: reported, hints };
}

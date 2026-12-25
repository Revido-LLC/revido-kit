import {createTheme, type Theme} from '@revido/kit/tokens';

/**
 * The playground's whole state lives in its address, so a person can share a view and an agent can open one without
 * clicking: every theme value has the name it has in `createTheme()`, such as `?radius.button=8&shadow.card=0`.
 */

/** From this many px up a corner is a full pill; the address also takes the word `pill`. */
export const PILL = 9999;

interface ValueBase {
  path: string;
  label: string;
  /** Also takes one value per mode, as `path.light` and `path.dark`. */
  perMode?: boolean;
}
export interface NumberValue extends ValueBase {
  min: number; max: number; step: number; base: number;
  pill?: boolean;
  /** Takes the value of this other path until it has its own. */
  follows?: string;
}
/** A value picked from a list. `base` is what `createTheme()` uses when it is left out. */
export interface ChoiceValue extends ValueBase {options: readonly string[]; base: string}
export type ThemeValue = NumberValue | ChoiceValue;
export interface ValueGroup {label: string; hint?: string; values: readonly ThemeValue[]}

export const isChoice = (value: ThemeValue): value is ChoiceValue => 'options' in value;

const PAGE_STEPS = ['0', '25', '50'] as const;
const SURFACES = ['page', 'canvas', 'raised', 'sunken', 'brand'] as const;
const SURFACE_HINT = 'Canvas is the app shell, raised is like a card, sunken is below the page';
const strength = (path: string, label: string, max: number): NumberValue => ({path, label, min: 0, max, step: 0.1, base: 1, perMode: true});
const surface = (path: string, label: string, base: (typeof SURFACES)[number]): ChoiceValue => ({path, label, options: SURFACES, base, perMode: true});

export const VALUE_GROUPS: readonly ValueGroup[] = [
  {label: 'Corners', hint: 'Pixels', values: [
    {path: 'radius.button', label: 'Buttons and tabs', min: 0, max: 24, step: 1, base: PILL, pill: true},
    {path: 'radius.badge', label: 'Badges and chips', min: 0, max: 16, step: 1, base: PILL, pill: true},
    {path: 'radius.control', label: 'Fields', min: 0, max: 16, step: 1, base: 6},
    {path: 'radius.card', label: 'Cards', min: 0, max: 24, step: 1, base: 8},
    {path: 'radius.dialog', label: 'Dialogs', min: 0, max: 28, step: 1, base: 10},
  ]},
  {label: 'Shadows', hint: '1 is the Revido look, 0 is flat', values: [
    {path: 'shadow.card', label: 'Cards, light mode', min: 0, max: 2, step: 0.1, base: 1},
    strength('shadow.hover', 'Hover', 2),
  ]},
  {label: 'Lines', hint: '1 is the Revido look, 0.5 is half as strong', values: [
    strength('border.subtle', 'Quiet', 3),
    strength('border.default', 'Default', 3),
    strength('border.strong', 'Strong', 3),
    strength('border.input', 'Fields', 3),
  ]},
  {label: 'Messages', hint: SURFACE_HINT, values: [
    surface('chat.surface', 'Background', 'canvas'),
    surface('chat.incoming', 'Received', 'raised'),
    surface('chat.outgoing', 'Sent', 'brand'),
    strength('chat.border', 'Bubble line', 3),
    {path: 'chat.radius', label: 'Bubble corners, pixels', min: 0, max: 28, step: 1, base: 10, follows: 'radius.dialog'},
  ]},
  {label: 'Sidebar', hint: SURFACE_HINT, values: [
    surface('sidebar.surface', 'Background', 'canvas'),
    {path: 'sidebar.current', label: 'Current item', options: ['neutral', 'brand'], base: 'neutral'},
    {path: 'sidebar.marker', label: 'Current item marker, pixels', min: 0, max: 6, step: 1, base: 0},
  ]},
  {label: 'Page, labels and size', hint: 'Page and app shell: a higher number is a darker gray', values: [
    {path: 'surface.page', label: 'Page, light mode', options: PAGE_STEPS, base: '25'},
    {path: 'surface.canvas', label: 'App shell, light mode', options: [...PAGE_STEPS, '75', '100'], base: '75'},
    {path: 'font.labels', label: 'Group labels', options: ['uppercase', 'sentence'], base: 'uppercase'},
    {path: 'density', label: 'Density', options: ['compact', 'balanced', 'comfortable'], base: 'balanced'},
  ]},
];
const VALUES = new Map(VALUE_GROUPS.flatMap(group => group.values).map(value => [value.path, value]));
export const COLORS = ['colors.brand', 'colors.gray'] as const;

/** Changed values only, by their `createTheme()` path; one that differs per mode is under `path.light` or `path.dark`. */
export type Look = Readonly<Record<string, string | number>>;
export type ModeView = 'light' | 'dark' | 'both';
/** Which mode a change applies to. */
export type Scope = ModeView;
export interface PlaygroundState {
  look: Look;
  show: readonly string[];
  mode: ModeView;
  /** Shows the unchanged Kit beside the theme. */
  compare: boolean;
  /** Every documented example instead of one preview per component. */
  examples: boolean;
  /** Only the components: no site header, controls or footer. For screenshots. */
  bare: boolean;
}

/** What opens by default: one real screen, then the parts a look changes most. */
export const DEFAULT_SHOW = ['inbox', 'invoice-review', 'button', 'badge', 'segmented-control', 'text-field', 'select', 'card', 'chat-thread', 'sidebar', 'calendar', 'callout', 'filter-bar'] as const;
export const DEFAULT_STATE: PlaygroundState = {look: {}, show: DEFAULT_SHOW, mode: 'light', compare: true, examples: false, bare: false};

/** Two places to start from. They only fill in values; there is no soft or sharp kit behind them. */
export const STARTING_POINTS: readonly {label: string; look: Look}[] = [
  {label: 'Softer', look: {'radius.button': 8, 'radius.badge': 6, 'shadow.card': 0, 'shadow.hover': 0, 'border.strong': 0.6, 'surface.page': '0'}},
  {label: 'Sharper', look: {'radius.button': 2, 'radius.badge': 2, 'radius.control': 2, 'radius.card': 2, 'radius.dialog': 4, 'shadow.card': 0, 'border.default': 1.6, 'border.input': 1.8}},
];

const HEX = /^#?([0-9a-f]{6})$/i;

const MODES = ['light', 'dark'] as const;

/** Splits `border.strong.dark` into the value and its mode. */
function locate(path: string): {value: ThemeValue; scope: Scope} | undefined {
  const whole = VALUES.get(path);
  if (whole) return {value: whole, scope: 'both'};
  const mode = MODES.find(each => path.endsWith(`.${each}`));
  const value = mode && VALUES.get(path.slice(0, -mode.length - 1));
  return value?.perMode ? {value, scope: mode!} : undefined;
}

/** One value as the theme takes it, or undefined when it is not usable. */
export function readValue(path: string, raw: string): string | number | undefined {
  const value = locate(path)?.value;
  if (value && isChoice(value)) return value.options.includes(raw) ? raw : undefined;
  if (value) {
    if (value.pill && raw === 'pill') return PILL;
    const number = raw.trim() === '' ? NaN : Number(raw);
    if (!Number.isFinite(number) || number < 0) return undefined;
    return value.pill ? Math.min(number, PILL) : number;
  }
  if ((COLORS as readonly string[]).includes(path)) {
    const hex = HEX.exec(raw.trim());
    return hex ? `#${hex[1]!.toUpperCase()}` : undefined;
  }
  return undefined;
}

/** What the theme uses for a value that is not set. */
function unset(look: Look, path: string): string | number | undefined {
  const value = VALUES.get(path);
  return value && !isChoice(value) && value.follows ? valueOf(look, value.follows) : value?.base;
}

/** What a value is in one mode. For both modes at once it is the light value when the two differ. */
export function valueOf(look: Look, path: string, scope: Scope = 'both'): string | number | undefined {
  return look[`${path}.${scope === 'both' ? 'light' : scope}`] ?? look[path] ?? unset(look, path);
}

/** True when light and dark have their own value. */
export const differs = (look: Look, path: string) => valueOf(look, path, 'light') !== valueOf(look, path, 'dark');

/** True when the theme does not use the Kit default for a value. */
export const isChanged = (look: Look, path: string) => differs(look, path) || valueOf(look, path) !== unset(look, path);

/** Sets one value, or drops it when it is what the theme would use anyway. */
export function withValue(look: Look, path: string, value: string | number | undefined, scope: Scope = 'both'): Look {
  const next: Record<string, string | number> = {...look};
  const key = scope === 'both' ? path : `${path}.${scope}`;
  if (scope === 'both') for (const mode of MODES) delete next[`${path}.${mode}`];
  delete next[key];
  if (value !== undefined && value !== (next[path] ?? unset(next, path))) next[key] = value;
  // Two modes that end up the same are one value again, so a theme has one address.
  return scope === 'both' || differs(next, path) ? next : withValue(next, path, valueOf(next, path));
}

const PATHS = [...[...VALUES.values()].flatMap(({path, perMode}) => perMode ? [path, `${path}.light`, `${path}.dark`] : [path]), ...COLORS];
const SETTINGS = new Set(['show', 'mode', 'compare', 'examples', 'bare']);

/** Reads an address. Anything it cannot use is listed in `ignored`, so a typo never looks like a result. */
export function parsePlayground(search: string, known: ReadonlySet<string>): {state: PlaygroundState; ignored: string[]} {
  const params = new URLSearchParams(search);
  const ignored: string[] = [];
  const given = new Map<string, string | number>();
  for (const [name, raw] of params) {
    if (SETTINGS.has(name)) continue;
    const value = readValue(name, raw);
    if (value === undefined) ignored.push(`${name}=${raw}`);
    else given.set(name, value);
  }
  // In the order of PATHS, so a value for one mode always lands on top of the one for both.
  let look: Look = {};
  for (const path of PATHS) {
    const at = locate(path);
    if (given.has(path)) look = withValue(look, at?.value.path ?? path, given.get(path), at?.scope);
  }
  const listed = params.get('show');
  const asked = [...new Set((listed ?? '').split(',').map(slug => slug.trim()).filter(Boolean))];
  const show = asked.filter(slug => known.has(slug));
  ignored.push(...asked.filter(slug => !known.has(slug)).map(slug => `show=${slug}`));
  const flag = (name: string, base: boolean) => {
    const raw = params.get(name);
    if (raw !== null && raw !== '0' && raw !== '1') ignored.push(`${name}=${raw}`);
    return raw === '1' || (raw !== '0' && base);
  };
  const mode = params.get('mode');
  if (mode !== null && mode !== 'light' && mode !== 'dark' && mode !== 'both') ignored.push(`mode=${mode}`);
  return {
    state: {
      look,
      show: listed === null ? DEFAULT_SHOW : show,
      mode: mode === 'dark' || mode === 'both' ? mode : 'light',
      compare: flag('compare', true),
      examples: flag('examples', false),
      bare: flag('bare', false),
    },
    ignored,
  };
}

/** The shortest address for a state, with its leading `?`, or an empty string for the default view. */
export function serializePlayground(state: PlaygroundState): string {
  const parts: string[] = [];
  if (state.show.join() !== DEFAULT_SHOW.join()) parts.push(`show=${state.show.join(',')}`);
  for (const path of PATHS) {
    const value = state.look[path];
    if (value === undefined) continue;
    parts.push(`${path}=${value === PILL ? 'pill' : String(value).replace('#', '')}`);
  }
  if (state.mode !== 'light') parts.push(`mode=${state.mode}`);
  if (!state.compare) parts.push('compare=0');
  if (state.examples) parts.push('examples=1');
  if (state.bare) parts.push('bare=1');
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

type Entry = string | number | {light?: string | number; dark?: string | number};
type ThemeValues = Record<string, Record<string, Entry> | string>;

/** The changed values nested the way `createTheme()` takes them. */
function nested(look: Look): ThemeValues {
  const values: ThemeValues = {};
  const put = (path: string, entry: Entry) => {
    const [group, key] = path.split('.') as [string, string | undefined];
    if (!key) values[group] = String(entry);
    else values[group] = {...(values[group] as Record<string, Entry> | undefined), [key]: group === 'surface' ? Number(entry) : entry};
  };
  for (const {path, base} of VALUES.values()) {
    if (differs(look, path)) put(path, Object.fromEntries(MODES.map(mode => [mode, valueOf(look, path, mode)!] as const).filter(([, value]) => value !== base)));
    else if (isChanged(look, path)) put(path, valueOf(look, path)!);
  }
  for (const path of COLORS) if (look[path] !== undefined) put(path, look[path]);
  return values;
}

export function themeFromLook(look: Look): Theme {
  // The address is checked value by value, so the nested object has the shape createTheme() takes.
  return createTheme({name: 'playground', ...nested(look)} as Parameters<typeof createTheme>[0]);
}

/** The `createTheme()` call for a look: what to paste into an app. */
export function themeCode(look: Look): string {
  const written = (value: object | string | number): string => typeof value === 'object'
    ? `{ ${Object.entries(value).map(([key, entry]) => `${key}: ${written(entry)}`).join(', ')} }`
    : JSON.stringify(value);
  const lines = Object.entries(nested(look)).map(([group, value]) => `  ${group}: ${written(value)},`);
  return ['createTheme({', '  name: "my-theme",', ...lines, '});'].join('\n');
}

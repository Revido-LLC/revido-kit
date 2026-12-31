import {createTheme, type Mode, type SurfaceName, type Theme} from '@revido/kit/tokens';
import {FONT_IDS, fontTheme} from './fonts';

/**
 * The editor's whole state lives in its address, so a person can share a view and an agent can open one without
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
export interface NumberValue extends ValueBase {min: number; max: number; step: number; pill?: boolean}
/** A value picked from a list. */
export interface ChoiceValue extends ValueBase {options: readonly string[]}
export type ThemeValue = NumberValue | ChoiceValue;
export interface ValueGroup {label: string; hint?: string; values: readonly ThemeValue[]}

export const isChoice = (value: ThemeValue): value is ChoiceValue => 'options' in value;

const PAGE_STEPS = ['0', '25', '50'] as const;
const DARK_PAGE_STEPS = ['925', '950'] as const;
const SURFACES = ['page', 'canvas', 'raised', 'sunken', 'brand'] as const;
const SURFACE_HINT = 'Canvas is the app shell, raised is like a card, sunken is below the page';
const strength = (path: string, label: string, max: number): NumberValue => ({path, label, min: 0, max, step: 0.1, perMode: true});
const pixels = (path: string, label: string, max: number): NumberValue => ({path, label, min: 0, max, step: 1});
const choice = (path: string, label: string, options: readonly string[]): ChoiceValue => ({path, label, options, perMode: true});

/** Every look value of `createTheme()`, without its default: that is read from the Kit itself. */
export const VALUE_GROUPS: readonly ValueGroup[] = [
  {label: 'Corners', hint: 'Pixels', values: [
    {...pixels('radius.button', 'Buttons and tabs', 24), pill: true},
    {...pixels('radius.badge', 'Badges and chips', 16), pill: true},
    pixels('radius.control', 'Fields', 16),
    pixels('radius.card', 'Cards', 24),
    pixels('radius.dialog', 'Dialogs', 28),
    pixels('radius.composer', 'Reply box', 28),
  ]},
  {label: 'Shadows', hint: '0 is flat, 1 is full depth', values: [
    {path: 'shadow.card', label: 'Cards, light mode', min: 0, max: 2, step: 0.1},
    strength('shadow.hover', 'Hover', 2),
    strength('shadow.button', 'Primary buttons', 2),
    strength('shadow.control', 'Fields and outlined buttons', 2),
  ]},
  {label: 'Lines', hint: '1 is the Revido look, 0.5 is half as strong', values: [
    strength('border.subtle', 'Quiet', 3),
    strength('border.default', 'Default', 3),
    strength('border.strong', 'Strong', 3),
    strength('border.input', 'Fields', 3),
  ]},
  {label: 'App frame', hint: 'Pixels. With room around it, the page is a raised sheet', values: [
    pixels('frame.inset', 'Room around the page', 24),
    pixels('frame.radius', 'Corners of the sheet', 28),
  ]},
  {label: 'Messages', hint: SURFACE_HINT, values: [
    choice('chat.surface', 'Background', SURFACES),
    choice('chat.incoming', 'Received', SURFACES),
    choice('chat.outgoing', 'Sent', [...SURFACES, 'brand-solid']),
    strength('chat.border', 'Bubble line', 3),
    pixels('chat.radius', 'Bubble corners, pixels', 28),
  ]},
  {label: 'Sidebar', hint: SURFACE_HINT, values: [
    choice('sidebar.surface', 'Background', SURFACES),
    choice('sidebar.current', 'Current item', ['neutral', 'brand', 'raised']),
    pixels('sidebar.marker', 'Current item marker, pixels', 6),
  ]},
  {label: 'Page and details', hint: 'Page and app shell: a higher number is a darker gray', values: [
    // Each mode has its own steps, so these are separate values.
    {path: 'surface.page.light', label: 'Page, light mode', options: PAGE_STEPS},
    {path: 'surface.page.dark', label: 'Page, dark mode', options: DARK_PAGE_STEPS},
    {path: 'surface.canvas.light', label: 'App shell, light mode', options: [...PAGE_STEPS, '75', '100']},
    {path: 'surface.canvas.dark', label: 'App shell, dark mode', options: [...DARK_PAGE_STEPS, '975', '1000']},
    {path: 'font.sans', label: 'Font', options: FONT_IDS},
    {path: 'font.labels', label: 'Group labels', options: ['uppercase', 'sentence']},
    choice('avatar.color', 'Initials without a photo', ['neutral', 'auto']),
    {path: 'density', label: 'Density', options: ['compact', 'balanced', 'comfortable']},
  ]},
];
export const VALUES: ReadonlyMap<string, ThemeValue> = new Map(VALUE_GROUPS.flatMap(group => group.values).map(value => [value.path, value]));
export const CATEGORIES = 'colors.categories';
/** Main colors, with the Kit default as the hex a color picker starts from. */
export const MAIN_COLORS = [
  {path: 'colors.brand', label: 'Brand color', base: '#4460E6'},
  {path: 'colors.gray', label: 'Tint of the grays', base: '#83807B'},
  {path: 'colors.success', label: 'Success', base: '#137738'},
  {path: 'colors.warning', label: 'Warning', base: '#8A5600'},
  {path: 'colors.error', label: 'Error', base: '#BE2323'},
  {path: 'colors.info', label: 'Info', base: '#006EAE'},
] as const;
const COLORS: readonly string[] = [...MAIN_COLORS.map(color => color.path), CATEGORIES];

/** Changed values only, by their `createTheme()` path; one that differs per mode is under `path.light` or `path.dark`. */
export type Look = Readonly<Record<string, string | number>>;
export type ModeView = 'light' | 'dark' | 'both';
/** Which mode a change applies to. */
export type Scope = ModeView;
export interface PlaygroundState {
  look: Look;
  /** What the person calls this theme; empty until they name it. */
  name: string;
  show: readonly string[];
  mode: ModeView;
  /** Shows the unchanged Kit too: beside the theme in a bare view, behind the divider in the editor. */
  compare: boolean;
  /** A phone-sized window in the editor. */
  phone: boolean;
  /** Every documented example instead of one preview per component. */
  examples: boolean;
  /** Only the components: no site header, controls or footer. For screenshots. */
  bare: boolean;
  /** Only the first one, in this theme, filling the window like the real app: no box, name or padding. */
  screen: boolean;
}

/** What the editor opens with: one real screen. */
export const DEFAULT_SCREEN = ['inbox'] as const;
/** What a bare view shows when the address names nothing: that screen, then the parts a look changes most. */
export const DEFAULT_SHOW = ['inbox', 'invoice-review', 'button', 'badge', 'segmented-control', 'text-field', 'select', 'card', 'chat-thread', 'sidebar', 'calendar', 'callout', 'filter-bar'] as const;
export const DEFAULT_STATE: PlaygroundState = {look: {}, name: '', show: DEFAULT_SCREEN, mode: 'light', compare: false, phone: false, examples: false, bare: false, screen: false};
/** A bare view is for comparing pictures, so it starts with more to see and with the Kit beside it. */
const defaultsFor = (bare: boolean) => ({show: bare ? DEFAULT_SHOW : DEFAULT_SCREEN, compare: bare});


const MAX_CATEGORIES = 8;
export const HEX = /^#?([0-9a-f]{6})$/i;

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
    // More than the slider offers is fine, but not so much that nothing of the app is left on screen.
    if (!Number.isFinite(number) || number < 0 || (!value.pill && number > value.max * 4)) return undefined;
    return value.pill ? Math.min(number, PILL) : number;
  }
  if (!COLORS.includes(path)) return undefined;
  const colors = raw.split(',').map(color => HEX.exec(color.trim())?.[1]!.toUpperCase());
  if (colors.length > (path === CATEGORIES ? MAX_CATEGORIES : 1) || colors.includes(undefined)) return undefined;
  return colors.map(color => `#${color}`).join();
}

const KIT = createTheme({name: 'kit'});
const FONT = 'font.sans';
/** Without the characters a theme name cannot have, because it ends up in CSS. */
export const cleanName = (name: string) => name.replace(/["\\<\p{Cc}]|\*\//gu, '').trimStart().slice(0, 40);

/** What the theme uses in one mode for a value that is not set. */
function unset(look: Look, path: string, mode: Mode): string | number | undefined {
  if (!VALUES.has(path)) return undefined;
  if (path === FONT) return FONT_IDS[0];
  // Received bubbles fit the surface behind them, so ask the Kit which one that is.
  const theme = path !== 'chat.incoming' ? KIT
    : createTheme({name: 'kit', chat: {surface: valueOf(look, 'chat.surface', mode) as SurfaceName}});
  const value = path.split('.').reduce<unknown>((set, key) => (set as Record<string, unknown>)[key], theme);
  const own = typeof value === 'object' ? (value as Record<Mode, string | number>)[mode] : value as string | number;
  // The gray steps are a list here, so they are text.
  return isChoice(VALUES.get(path)!) ? String(own) : own;
}

/** What a value is in one mode. For both modes at once it is the light value when the two differ. */
export function valueOf(look: Look, path: string, scope: Scope = 'both'): string | number | undefined {
  const mode = scope === 'both' ? 'light' : scope;
  return look[`${path}.${mode}`] ?? look[path] ?? unset(look, path, mode);
}

/** True when light and dark have their own value. */
export const differs = (look: Look, path: string) => valueOf(look, path, 'light') !== valueOf(look, path, 'dark');

/** True when the theme does not use the Kit default for a value. */
export const isChanged = (look: Look, path: string) => MODES.some(mode => valueOf(look, path, mode) !== unset(look, path, mode));

/**
 * Sets one value, or drops it with `undefined`. Each theme has one look: a value for both modes, or one for each mode
 * that is not the Kit default.
 */
export function withValue(look: Look, path: string, value: string | number | undefined, scope: Scope = 'both'): Look {
  const next: Record<string, string | number> = {...look};
  for (const key of [path, ...MODES.map(mode => `${path}.${mode}`)]) delete next[key];
  const [light, dark] = MODES.map(mode => ({
    key: `${path}.${mode}`, base: unset(next, path, mode),
    value: scope === 'both' || scope === mode ? value ?? unset(next, path, mode) : valueOf(look, path, mode),
  })) as [Entry, Entry];
  const changed = [light, dark].filter(each => each.value !== each.base);
  if (changed.length > 0 && light.value === dark.value) next[path] = light.value!;
  else for (const each of changed) next[each.key] = each.value!;
  return next;
}
interface Entry {key: string; base?: string | number; value?: string | number}

const PATHS = [...[...VALUES.values()].flatMap(({path, perMode}) => perMode ? [path, `${path}.light`, `${path}.dark`] : [path]), ...COLORS];
const SETTINGS = new Set(['show', 'mode', 'compare', 'examples', 'bare', 'screen', 'phone', 'name']);

/** `surface.page=0` is the light step, as in `createTheme`. */
const SHORT = new Map(['surface.page', 'surface.canvas'].map(path => [path, `${path}.light`]));

/** Reads an address. Anything it cannot use is listed in `ignored`, so a typo never looks like a result. */
export function parsePlayground(search: string, known: ReadonlySet<string>): {state: PlaygroundState; ignored: string[]} {
  const params = new URLSearchParams(search);
  const ignored: string[] = [];
  const given = new Map<string, string | number>();
  for (const [name, raw] of params) {
    if (SETTINGS.has(name)) continue;
    const path = SHORT.get(name) ?? name;
    const value = readValue(path, raw);
    if (value === undefined) ignored.push(`${name}=${raw}`);
    else if (path === name || !params.has(path)) given.set(path, value);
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
  const examples = flag('examples', false);
  const bare = flag('bare', false);
  const base = defaultsFor(bare);
  return {
    state: {
      look,
      name: cleanName(params.get('name') ?? '').trimEnd(),
      show: listed === null ? base.show : show,
      mode: mode === 'dark' || mode === 'both' ? mode : 'light',
      compare: flag('compare', base.compare),
      phone: flag('phone', false),
      examples,
      bare,
      screen: flag('screen', false),
    },
    ignored,
  };
}

/** The shortest address for a state, with its leading `?`, or an empty string for the default view. */
export function serializePlayground(state: PlaygroundState): string {
  const parts: string[] = [];
  const base = defaultsFor(state.bare);
  if (state.show.join() !== base.show.join()) parts.push(`show=${state.show.join(',')}`);
  for (const path of PATHS) {
    const value = state.look[path];
    if (value === undefined) continue;
    parts.push(`${path}=${value === PILL ? 'pill' : String(value).replaceAll('#', '')}`);
  }
  if (state.mode !== 'light') parts.push(`mode=${state.mode}`);
  if (state.compare !== base.compare) parts.push(`compare=${state.compare ? 1 : 0}`);
  if (state.phone) parts.push('phone=1');
  if (state.examples) parts.push('examples=1');
  if (state.bare) parts.push('bare=1');
  if (state.screen) parts.push('screen=1');
  if (state.name.trim()) parts.push(`name=${encodeURIComponent(state.name.trim())}`);
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

type ThemeValues = Record<string, unknown>;

/** The changed values nested the way `createTheme()` takes them: `border.strong.light` is `{border: {strong: {light}}}`. */
export function themeValues(look: Look): ThemeValues {
  const values: ThemeValues = {};
  for (const path of PATHS) {
    const value = look[path];
    if (value === undefined) continue;
    if (path === FONT) {
      values.font = {...values.font as object, ...fontTheme(value)};
      continue;
    }
    const keys = path.split('.');
    const last = keys.pop()!;
    let group = values;
    for (const key of keys) group = (group[key] ??= {}) as ThemeValues;
    group[last] = path === CATEGORIES ? String(value).split(',') : keys[0] === 'surface' ? Number(value) : value;
  }
  return values;
}

export function themeFromLook(look: Look, name = 'playground'): Theme {
  // The address is checked value by value, so the nested object has the shape createTheme() takes.
  return createTheme({name, ...themeValues(look)} as Parameters<typeof createTheme>[0]);
}

/** Two looks that draw the same theme. */
export const sameLook = (a: Look, b: Look) => PATHS.every(path => a[path] === b[path]);

import {createTheme, type SurfaceStep, type Theme} from '@revido/kit/tokens';

/**
 * The playground's whole state lives in its address, so a person can share a view and an agent can open one without
 * clicking: every theme value has the name it has in `createTheme()`, such as `?radius.button=8&shadow.card=0`.
 */

/** From this many px up a corner is a full pill; the address also takes the word `pill`. */
export const PILL = 9999;

export interface NumberValue {path: string; label: string; min: number; max: number; step: number; base: number; pill?: boolean}
export interface ValueGroup {label: string; hint: string; values: readonly NumberValue[]}

export const VALUE_GROUPS: readonly ValueGroup[] = [
  {label: 'Corners', hint: 'Pixels', values: [
    {path: 'radius.button', label: 'Buttons and tabs', min: 0, max: 24, step: 1, base: PILL, pill: true},
    {path: 'radius.badge', label: 'Badges and chips', min: 0, max: 16, step: 1, base: PILL, pill: true},
    {path: 'radius.control', label: 'Fields', min: 0, max: 16, step: 1, base: 6},
    {path: 'radius.card', label: 'Cards', min: 0, max: 24, step: 1, base: 8},
    {path: 'radius.dialog', label: 'Dialogs', min: 0, max: 28, step: 1, base: 10},
  ]},
  {label: 'Shadows', hint: '1 is the Revido look, 0 is flat', values: [
    {path: 'shadow.card', label: 'Cards', min: 0, max: 2, step: 0.1, base: 1},
    {path: 'shadow.hover', label: 'Hovered fields', min: 0, max: 2, step: 0.1, base: 1},
  ]},
  {label: 'Lines', hint: '1 is the Revido look, 0.5 is half as strong', values: [
    {path: 'border.subtle', label: 'Quiet', min: 0, max: 3, step: 0.1, base: 1},
    {path: 'border.default', label: 'Default', min: 0, max: 3, step: 0.1, base: 1},
    {path: 'border.strong', label: 'Strong', min: 0, max: 3, step: 0.1, base: 1},
    {path: 'border.input', label: 'Fields', min: 0, max: 3, step: 0.1, base: 1},
  ]},
];
const NUMBERS = new Map(VALUE_GROUPS.flatMap(group => group.values).map(value => [value.path, value]));

const PAGE_STEPS = ['0', '25', '50'] as const;
const CANVAS_STEPS = [...PAGE_STEPS, '75', '100'] as const;
const DENSITIES = ['compact', 'balanced', 'comfortable'] as const;
/** Values picked from a list. `base` is what `createTheme()` uses when the value is left out. */
export const CHOICES: Readonly<Record<string, {options: readonly string[]; base: string}>> = {
  'surface.page': {options: PAGE_STEPS, base: '25'},
  'surface.canvas': {options: CANVAS_STEPS, base: '75'},
  density: {options: DENSITIES, base: 'balanced'},
};
export const COLORS = ['colors.brand', 'colors.gray'] as const;

/** Changed values only, by their `createTheme()` path. */
export type Look = Readonly<Record<string, string | number>>;
export type ModeView = 'light' | 'dark' | 'both';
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
export const DEFAULT_SHOW = ['invoice-review', 'button', 'badge', 'segmented-control', 'text-field', 'select', 'card', 'sidebar', 'calendar', 'callout', 'filter-bar'] as const;
export const DEFAULT_STATE: PlaygroundState = {look: {}, show: DEFAULT_SHOW, mode: 'light', compare: true, examples: false, bare: false};

/** Two places to start from. They only fill in values; there is no soft or sharp kit behind them. */
export const STARTING_POINTS: readonly {label: string; look: Look}[] = [
  {label: 'Softer', look: {'radius.button': 8, 'radius.badge': 6, 'shadow.card': 0, 'shadow.hover': 0, 'border.strong': 0.6, 'surface.page': '0'}},
  {label: 'Sharper', look: {'radius.button': 2, 'radius.badge': 2, 'radius.control': 2, 'radius.card': 2, 'radius.dialog': 4, 'shadow.card': 0, 'border.default': 1.6, 'border.input': 1.8}},
];

const HEX = /^#?([0-9a-f]{6})$/i;

/** One value as the theme takes it, or undefined when it is not usable. */
export function readValue(path: string, raw: string): string | number | undefined {
  const number = NUMBERS.get(path);
  if (number) {
    if (number.pill && raw === 'pill') return PILL;
    const value = raw.trim() === '' ? NaN : Number(raw);
    if (!Number.isFinite(value) || value < 0) return undefined;
    if (number.pill && value >= PILL) return PILL;
    return value <= number.max ? value : undefined;
  }
  if (Object.hasOwn(CHOICES, path)) return CHOICES[path]!.options.includes(raw) ? raw : undefined;
  if ((COLORS as readonly string[]).includes(path)) {
    const hex = HEX.exec(raw.trim());
    return hex ? `#${hex[1]!.toUpperCase()}` : undefined;
  }
  return undefined;
}

const baseOf = (path: string) => NUMBERS.get(path)?.base ?? (Object.hasOwn(CHOICES, path) ? CHOICES[path]!.base : undefined);
export const valueOf = (look: Look, path: string) => look[path] ?? baseOf(path);

/** Sets one value, or drops it when it is back at the Kit's own. */
export function withValue(look: Look, path: string, value: string | number | undefined): Look {
  const next: Record<string, string | number> = {...look};
  if (value === undefined || value === baseOf(path)) delete next[path];
  else next[path] = value;
  return next;
}

const PATHS = [...NUMBERS.keys(), ...Object.keys(CHOICES), ...COLORS];
const SETTINGS = new Set(['show', 'mode', 'compare', 'examples', 'bare']);

/** Reads an address. Anything it cannot use is listed in `ignored`, so a typo never looks like a result. */
export function parsePlayground(search: string, known: ReadonlySet<string>): {state: PlaygroundState; ignored: string[]} {
  const params = new URLSearchParams(search);
  const ignored: string[] = [];
  let look: Look = {};
  for (const [name, raw] of params) {
    if (SETTINGS.has(name)) continue;
    const value = PATHS.includes(name) ? readValue(name, raw) : undefined;
    if (value === undefined) ignored.push(`${name}=${raw}`);
    else look = withValue(look, name, value);
  }
  const asked = [...new Set((params.get('show') ?? '').split(',').map(slug => slug.trim()).filter(Boolean))];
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
      show: asked.length > 0 ? show : DEFAULT_SHOW,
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

type ThemeValues = Record<string, Record<string, string | number> | string>;

/** The changed values nested the way `createTheme()` takes them. */
function nested(look: Look): ThemeValues {
  const values: ThemeValues = {};
  for (const path of PATHS) {
    const value = look[path];
    if (value === undefined) continue;
    const [group, key] = path.split('.') as [string, string | undefined];
    if (!key) values[group] = String(value);
    else (values[group] ??= {}) && ((values[group] as Record<string, string | number>)[key] = group === 'surface' ? (Number(value) as SurfaceStep) : value);
  }
  return values;
}

export function themeFromLook(look: Look): Theme {
  return createTheme({name: 'playground', ...nested(look)});
}

/** The `createTheme()` call for a look: what to paste into an app. */
export function themeCode(look: Look): string {
  const lines = Object.entries(nested(look)).map(([group, value]) => typeof value === 'string'
    ? `  ${group}: ${JSON.stringify(value)},`
    : `  ${group}: { ${Object.entries(value).map(([key, entry]) => `${key}: ${JSON.stringify(entry)}`).join(', ')} },`);
  return ['createTheme({', '  name: "my-theme",', ...lines, '});'].join('\n');
}

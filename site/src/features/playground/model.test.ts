import registry from '@revido/kit/registry.json';
import {createTheme, type Theme} from '@revido/kit/tokens';
import {describe, expect, it} from 'vitest';
import {workflowExamples} from '../examples/workflow-examples';
import {STARTING_POINTS} from './choices';
import {themeCode} from './export-theme';
import {FONTS} from './fonts';
import {CATEGORIES, DEFAULT_SHOW, DEFAULT_STATE, MAIN_COLORS, VALUE_GROUPS, cleanName, differs, isChanged, isChoice, parsePlayground, serializePlayground, themeFromLook, valueOf, withValue, type Look, type PlaygroundState, readValue} from './model';

const known = new Set<string>([...registry.components.map(entry => entry.slug), ...workflowExamples.map(entry => entry.slug)]);
const read = (search: string) => parsePlayground(search, known);
const lookOf = (search: string) => read(`?${search}`).state.look;
const VALUES = VALUE_GROUPS.flatMap(group => group.values);
/** A look value of a theme by its path, as the Kit resolves it. */
const inTheme = (theme: Theme, path: string): unknown => path.split('.').reduce<unknown>((at, key) => (at as Record<string, unknown>)[key], theme);
/** One look per kind of difference: shared, one mode, both modes, a list, a list of colors, and a default that depends on another value. */
const LOOKS: readonly Look[] = [
  {},
  ...STARTING_POINTS.map(point => point.look),
  {'radius.button': 32, 'shadow.card': 2.5},
  {'radius.control': 0, 'colors.brand': '#136F53', 'colors.gray': '#EEE4D7', 'colors.error': '#AA0000', 'surface.canvas.light': '100', 'surface.page.dark': '925', density: 'compact'},
  {'colors.categories': '#7C3AED,#0D9488,#DB2777'},
  {'border.strong.light': 0.6},
  {'border.strong.light': 0.6, 'border.strong.dark': 1.5, 'shadow.hover.dark': 0, 'shadow.button': 0, 'shadow.control.light': 0.5},
  {'chat.surface': 'canvas'},
  {'chat.surface.light': 'canvas', 'chat.incoming.light': 'sunken'},
  {'chat.incoming': 'sunken', 'chat.outgoing.light': 'raised', 'chat.outgoing.dark': 'brand', 'chat.border': 1, 'chat.radius': 6},
  {'frame.inset': 12, 'frame.radius': 8, 'sidebar.current.dark': 'raised', 'avatar.color.light': 'auto'},
  {'font.sans': 'geist', 'font.labels': 'sentence'},
  {'sidebar.surface.dark': 'brand', 'sidebar.current': 'brand', 'sidebar.marker': 3, 'font.labels': 'sentence'},
];

describe('playground address', () => {
  it('opens the default view without parameters, and every default exists', () => {
    expect(read('')).toEqual({state: DEFAULT_STATE, ignored: []});
    expect(serializePlayground(DEFAULT_STATE)).toBe('');
    expect(DEFAULT_SHOW.filter(slug => !known.has(slug))).toEqual([]);
  });

  it('takes theme values by their createTheme path', () => {
    const {state, ignored} = read('?show=button,badge&radius.button=10&radius.badge=pill&shadow.card=0&surface.page.light=0&density=compact&colors.brand=16a34a&mode=both&compare=0&examples=1&bare=1&screen=1');
    expect(ignored).toEqual([]);
    expect(state).toEqual({
      look: {'radius.button': 10, 'shadow.card': 0, 'surface.page.light': '0', density: 'compact', 'colors.brand': '#16A34A'},
      name: '', show: ['button', 'badge'], mode: 'both', compare: false, phone: false, examples: true, bare: true, screen: true,
    });
  });

  it('starts a bare view with more parts and the Kit beside them, as scripts expect', () => {
    expect(read('?bare=1').state).toEqual({...DEFAULT_STATE, bare: true, compare: true, show: DEFAULT_SHOW});
    expect(serializePlayground(read('?bare=1').state)).toBe('?bare=1');
    expect(read('?screen=1').state.show).toEqual(['inbox']);
  });

  it('keeps the name of a theme, without what a theme name cannot have', () => {
    expect(serializePlayground({...DEFAULT_STATE, name: 'Spoke & Co'})).toBe('?name=Spoke%20%26%20Co');
    expect(read('?name=Spoke%20%26%20Co').state.name).toBe('Spoke & Co');
    for (const [name, clean] of [['a"b\\c<d>', 'abcd>'], ['*/x', 'x'], ['\nline', 'line']]) {
      expect(cleanName(name!)).toBe(clean);
      expect(() => createTheme({name: clean!})).not.toThrow();
    }
  });

  it('round-trips every state it can show', () => {
    const states: PlaygroundState[] = [
      DEFAULT_STATE,
      {...DEFAULT_STATE, show: []},
      ...LOOKS.map((look): PlaygroundState => ({look, name: '', show: ['tabs'], mode: 'dark', compare: true, phone: true, examples: true, bare: false, screen: false})),
      {...DEFAULT_STATE, look: LOOKS[1]!, mode: 'both', bare: true, screen: true},
    ];
    for (const state of states) expect(read(serializePlayground(state)), serializePlayground(state)).toEqual({state, ignored: []});
  });

  it('names what it could not use instead of quietly showing something else', () => {
    const {state, ignored} = read('?show=button,buton&radius.buttons=8&radius.button=soft&radius.card=-4&shadow.card=&surface.page.light=10&colors.brand=green&mode=night&constructor=1&examples=true&screen=yes&colors.categories=7c3aed,teal&chat.outgoing=solid');
    expect(ignored).toEqual(['radius.buttons=8', 'radius.button=soft', 'radius.card=-4', 'shadow.card=', 'surface.page.light=10', 'colors.brand=green', 'constructor=1', 'colors.categories=7c3aed,teal', 'chat.outgoing=solid', 'show=buton', 'mode=night', 'examples=true', 'screen=yes']);
    expect(state.look).toEqual({});
    expect(state.show).toEqual(['button']);
  });

  it('takes a gray step without a mode as the light one, like createTheme', () => {
    expect(read('?surface.page=0&surface.canvas=100')).toEqual({state: {...DEFAULT_STATE, look: {'surface.page.light': '0', 'surface.canvas.light': '100'}}, ignored: []});
    expect(read('?surface.page=50&surface.page.light=0').state.look).toEqual({'surface.page.light': '0'});
  });

  it('takes one value per mode only where the theme does', () => {
    expect(read('?border.strong.light=0.6&chat.incoming.dark=brand&sidebar.surface.dark=page&sidebar.current.dark=brand&avatar.color.light=auto').ignored).toEqual([]);
    const wrong = ['radius.button.dark=8', 'shadow.card.dark=1', 'surface.page=10', 'surface.page.dark=25', 'frame.inset.dark=8', 'chat.radius.light=6', 'border.strong.night=1', 'border.strong.dark=thin', 'chat.incoming=blue', 'chat.incoming.light=blue', 'sidebar.marker=-1', 'font.labels=title'];
    expect(read(`?${wrong.join('&')}`)).toEqual({state: DEFAULT_STATE, ignored: wrong});
  });

  it('has one address per theme, whatever the order or the way it was written', () => {
    const look = {'border.strong.light': 0.6};
    for (const search of ['border.strong.light=0.6', 'border.strong=0.6&border.strong.dark=1', 'border.strong.dark=1&border.strong=0.6']) expect(lookOf(search), search).toEqual(look);
    expect([valueOf(look, 'border.strong', 'light'), valueOf(look, 'border.strong', 'dark')]).toEqual([0.6, 1]);
  });

  it('takes a list of category colors, with or without #', () => {
    const look = {'colors.categories': '#7C3AED,#0D9488'};
    expect(lookOf('colors.categories=7c3aed,%230d9488')).toEqual(look);
    expect(serializePlayground({...DEFAULT_STATE, look})).toBe('?colors.categories=7C3AED,0D9488');
    expect(themeCode(look)).toContain('colors: { categories: ["#7C3AED", "#0D9488"] }');
    const nine = `colors.categories=${Array(9).fill('7c3aed').join()}`;
    expect(read(`?${nine}`).ignored).toEqual([nine]);
  });
});

/** Theme settings without a control here, and why. */
const ELSEWHERE = ['name', 'font.mono', 'font.features']; // A name is not a look, and the letter shapes follow the font.
/** Settings a theme may leave out, so the Kit's own theme does not show them. The type check fails when one is added or removed. */
type Optional<T> = {[K in keyof T]-?: undefined extends T[K] ? K : never}[keyof T];
type OptionalPath = {[G in keyof Theme]-?: NonNullable<Theme[G]> extends string ? never : `${G}.${Optional<NonNullable<Theme[G]>> & string}`}[keyof Theme] | Optional<Theme>;
const OPTIONAL: Record<OptionalPath, true> = {'colors.categories': true};

describe('playground settings', () => {
  const kit = createTheme({name: 'kit'});
  const refuses = (path: string, value: unknown): string | undefined => {
    const values = path.split('.').reduceRight<unknown>((inner, key) => ({[key]: inner}), value) as object;
    try { createTheme({name: 'x', ...values} as Parameters<typeof createTheme>[0]); } catch (error) { return (error as Error).message; }
    return undefined;
  };

  it('has every setting of the theme, and none that the theme lost', () => {
    const paths = Object.entries(kit).flatMap(([group, set]) => typeof set !== 'object' ? [group]
      // The gray steps of light and dark mode differ, so each mode is a setting of its own.
      : Object.keys(set).flatMap(key => group === 'surface' ? [`${group}.${key}.light`, `${group}.${key}.dark`] : [`${group}.${key}`]));
    const here = [...VALUES.map(value => value.path), ...MAIN_COLORS.map(color => color.path), CATEGORIES];
    expect([...here, ...ELSEWHERE].sort()).toEqual([...new Set([...paths, ...Object.keys(OPTIONAL)])].sort());
  });

  it('offers the same options and modes as the theme', () => {
    for (const value of VALUES) {
      // The Kit does not check its density, the type does.
      if (value.path === 'density' || value.path === 'font.sans') continue;
      expect(refuses(value.path, {light: undefined}) === undefined, `${value.path} per mode`).toBe(value.perMode === true);
      if (isChoice(value)) expect(/ must be (.*), not /.exec(refuses(value.path, '?')!)![1]!.split(', ').sort(), value.path).toEqual([...value.options].sort());
    }
  });
});

describe('playground theme', () => {
  it('knows the Kit defaults, so a value put back disappears', () => {
    for (const value of VALUES) {
      const {path, perMode} = value;
      const other = isChoice(value) ? value.options.find(option => option !== valueOf({}, path, 'light') && option !== valueOf({}, path, 'dark'))! : 3;
      expect(isChanged(withValue({}, path, other), path), path).toBe(true);
      expect(withValue({[path]: other}, path, undefined), path).toEqual({});
      if (!perMode) { expect(withValue({[path]: other}, path, valueOf({}, path)), path).toEqual({}); continue; }
      for (const mode of ['light', 'dark'] as const) expect(withValue({[`${path}.${mode}`]: other}, path, valueOf({}, path, mode), mode), path).toEqual({});
    }
    expect(lookOf('border.strong=1&border.strong.dark=1&chat.surface.light=page&chat.incoming.dark=raised&font.labels=uppercase&radius.button=8')).toEqual({});
  });

  it('starts received bubbles from the surface behind them', () => {
    const received = (look: Look) => [valueOf(look, 'chat.incoming', 'light'), valueOf(look, 'chat.incoming', 'dark')];
    expect(received({})).toEqual(['sunken', 'raised']);
    expect(received({'chat.surface': 'canvas'})).toEqual(['raised', 'raised']);
    expect(isChanged({'chat.surface': 'canvas'}, 'chat.incoming')).toBe(false);
    // Raised is a change on the page and the default on the app shell.
    expect(withValue({}, 'chat.incoming', 'raised')).toEqual({'chat.incoming': 'raised'});
    expect(withValue({'chat.surface': 'canvas'}, 'chat.incoming', 'raised')).toEqual({'chat.surface': 'canvas'});
  });

  it('changes one mode and leaves the other alone, or sets both', () => {
    const dark = withValue({}, 'border.strong', 0.4, 'dark');
    expect(dark).toEqual({'border.strong.dark': 0.4});
    const mixed = withValue(dark, 'border.strong', 0.6, 'light');
    expect([valueOf(mixed, 'border.strong', 'light'), valueOf(mixed, 'border.strong', 'dark'), differs(mixed, 'border.strong')]).toEqual([0.6, 0.4, true]);
    // For both modes at once: the light value is a new shared value here, not "no change".
    expect(withValue(mixed, 'border.strong', 0.6)).toEqual({'border.strong': 0.6});
    // Back to the Kit default in one mode.
    expect(withValue({'border.strong': 0.6}, 'border.strong', 1, 'dark')).toEqual({'border.strong.light': 0.6});
  });

  it('is one value again once both modes are the same, however it was set', () => {
    expect(withValue({'border.strong.light': 0.6}, 'border.strong', 0.6, 'dark')).toEqual({'border.strong': 0.6});
    expect(withValue({'border.strong.light': 0.6}, 'border.strong', 1, 'light')).toEqual({});
    expect(lookOf('border.strong.dark=0.6&border.strong.light=0.6')).toEqual({'border.strong': 0.6});
  });

  it('builds the theme that the copied code describes', () => {
    for (const look of LOOKS) {
      const code = themeCode(look);
      const copied = new Function('createTheme', `return ${code}`)(createTheme) as ReturnType<typeof createTheme>;
      expect({...copied, name: 'playground'}, code).toEqual(themeFromLook(look));
      // Every value is what the control for it shows, in both modes.
      if (look['font.sans']) expect(copied.font).toMatchObject({sans: expect.stringContaining(FONTS.find(font => font.id === look['font.sans'])!.family!), features: 'normal'});
      for (const {path} of VALUES) if (path !== 'font.sans') for (const mode of ['light', 'dark'] as const) {
        const set = inTheme(copied, path);
        const shown = typeof set === 'object' ? (set as Record<string, unknown>)[mode] ?? valueOf({}, path, mode) : set;
        expect(String(shown), `${path} ${mode} in ${code}`).toBe(String(valueOf(look, path, mode)));
      }
    }
    expect(themeCode(STARTING_POINTS[1].look)).toBe(`createTheme({
  name: "my-theme",
  radius: { button: 12, badge: 6 },
  shadow: { card: 0, hover: 0, button: 0, control: 0 },
  border: { strong: 0.6 },
  surface: { page: { light: 0 } },
});`);
  });

  it('writes only what differs from the Kit', () => {
    expect(themeCode({})).toBe('createTheme({\n  name: "my-theme",\n});');
    expect(themeCode({'border.strong.light': 0.6, 'chat.surface': 'canvas', 'chat.incoming.light': 'sunken', 'sidebar.marker': 3, 'font.labels': 'sentence', density: 'compact'})).toBe(`createTheme({
  name: "my-theme",
  border: { strong: { light: 0.6 } },
  chat: { surface: "canvas", incoming: { light: "sunken" } },
  sidebar: { marker: 3 },
  font: { labels: "sentence" },
  density: "compact",
});`);
  });

  it('does not take a number that would leave nothing to look at', () => {
    for (const [path, raw] of [['frame.inset', '99999'], ['radius.card', '1e300'], ['shadow.card', '50']] as const) expect(readValue(path, raw), path).toBeUndefined();
    expect(readValue('radius.button', '9999')).toBe(9999);
    expect(readValue('radius.card', '40')).toBe(40);
  });
});

import registry from '@revido/kit/registry.json';
import {createTheme} from '@revido/kit/tokens';
import {describe, expect, it} from 'vitest';
import {workflowExamples} from '../examples/workflow-examples';
import {DEFAULT_SHOW, DEFAULT_STATE, PILL, STARTING_POINTS, VALUE_GROUPS, differs, isChanged, parsePlayground, serializePlayground, themeCode, themeFromLook, valueOf, withValue, type Look, type PlaygroundState} from './model';

const known = new Set<string>([...registry.components.map(entry => entry.slug), ...workflowExamples.map(entry => entry.slug)]);
const read = (search: string) => parsePlayground(search, known);
const lookOf = (search: string) => read(`?${search}`).state.look;
const VALUES = VALUE_GROUPS.flatMap(group => group.values);
/** One look per kind of difference: shared, one mode, both modes, shared with an exception, a list, and a followed value. */
const LOOKS: readonly Look[] = [
  {},
  ...STARTING_POINTS.map(point => point.look),
  {'radius.button': 32, 'shadow.card': 2.5},
  {'radius.control': 0, 'colors.brand': '#136F53', 'colors.gray': '#EEE4D7', 'surface.canvas': '100', density: 'compact'},
  {'border.strong.light': 0.6},
  {'border.strong.light': 0.6, 'border.strong.dark': 1.5, 'shadow.hover.dark': 0},
  {'border.strong': 0.6, 'border.strong.dark': 1},
  {'chat.surface': 'page', 'chat.incoming.light': 'sunken', 'chat.outgoing': 'raised', 'chat.outgoing.dark': 'brand', 'chat.border': 0},
  {'radius.dialog': 4},
  {'radius.dialog': 4, 'chat.radius': 10},
  {'chat.radius': 6},
  {'sidebar.surface.dark': 'brand', 'sidebar.current': 'brand', 'sidebar.marker': 3, 'font.labels': 'sentence'},
];

describe('playground address', () => {
  it('opens the default view without parameters, and every default exists', () => {
    expect(read('')).toEqual({state: DEFAULT_STATE, ignored: []});
    expect(serializePlayground(DEFAULT_STATE)).toBe('');
    expect(DEFAULT_SHOW.filter(slug => !known.has(slug))).toEqual([]);
  });

  it('takes theme values by their createTheme path', () => {
    const {state, ignored} = read('?show=button,badge&radius.button=8&radius.badge=pill&shadow.card=0&surface.page=0&density=compact&colors.brand=16a34a&mode=both&compare=0&examples=1&bare=1');
    expect(ignored).toEqual([]);
    expect(state).toEqual({
      look: {'radius.button': 8, 'shadow.card': 0, 'surface.page': '0', density: 'compact', 'colors.brand': '#16A34A'},
      show: ['button', 'badge'], mode: 'both', compare: false, examples: true, bare: true,
    });
  });

  it('round-trips every state it can show', () => {
    const states: PlaygroundState[] = [
      DEFAULT_STATE,
      {...DEFAULT_STATE, show: []},
      ...LOOKS.map((look): PlaygroundState => ({look, show: ['tabs'], mode: 'dark', compare: false, examples: true, bare: false})),
      {...DEFAULT_STATE, look: LOOKS[1]!, mode: 'both', bare: true},
    ];
    for (const state of states) expect(read(serializePlayground(state)), serializePlayground(state)).toEqual({state, ignored: []});
  });

  it('names what it could not use instead of quietly showing something else', () => {
    const {state, ignored} = read('?show=button,buton&radius.buttons=8&radius.button=soft&radius.card=-4&shadow.card=&surface.page=10&colors.brand=green&mode=night&constructor=1&examples=true');
    expect(ignored).toEqual(['radius.buttons=8', 'radius.button=soft', 'radius.card=-4', 'shadow.card=', 'surface.page=10', 'colors.brand=green', 'constructor=1', 'show=buton', 'mode=night', 'examples=true']);
    expect(state.look).toEqual({});
    expect(state.show).toEqual(['button']);
  });

  it('takes one value per mode only where the theme does', () => {
    expect(read('?border.strong.light=0.6&chat.incoming.dark=brand&sidebar.surface.dark=page').ignored).toEqual([]);
    const wrong = ['radius.button.dark=8', 'shadow.card.dark=1', 'surface.page.light=0', 'sidebar.current.dark=brand', 'chat.radius.light=6', 'border.strong.night=1', 'border.strong.dark=thin', 'chat.incoming=blue', 'chat.incoming.light=blue', 'sidebar.marker=-1', 'font.labels=title'];
    expect(read(`?${wrong.join('&')}`)).toEqual({state: DEFAULT_STATE, ignored: wrong});
  });

  it('puts the value for one mode on top of the one for both, whatever the order', () => {
    const look = {'border.strong': 0.6, 'border.strong.dark': 1};
    expect(lookOf('border.strong=0.6&border.strong.dark=1')).toEqual(look);
    expect(lookOf('border.strong.dark=1&border.strong=0.6')).toEqual(look);
    expect([valueOf(look, 'border.strong', 'light'), valueOf(look, 'border.strong', 'dark')]).toEqual([0.6, 1]);
  });
});

describe('playground theme', () => {
  it('knows the Kit defaults, so a value put back disappears', () => {
    const base = createTheme({name: 'base'}) as unknown as Record<string, Record<string, unknown>>;
    for (const {path, base: value, perMode} of VALUES) {
      const [group, key] = path.split('.') as [string, string | undefined];
      // The gray steps are text in the address and a number in the theme.
      expect(String(key ? base[group]![key] : base[group]), path).toBe(String(value));
      const other = path === 'sidebar.current' ? 'brand' : 3;
      expect(withValue({[path]: other}, path, value), path).toEqual({});
      if (!perMode) continue;
      expect(withValue({[`${path}.light`]: other, [`${path}.dark`]: other}, path, value), path).toEqual({});
      expect(withValue({[`${path}.dark`]: other}, path, value, 'dark'), path).toEqual({});
    }
    expect(lookOf('border.strong=1&border.strong.dark=1&chat.surface.light=canvas&font.labels=uppercase&radius.button=pill')).toEqual({});
  });

  it('changes one mode and leaves the other alone, or sets both', () => {
    const dark = withValue({}, 'border.strong', 0.4, 'dark');
    expect(dark).toEqual({'border.strong.dark': 0.4});
    const mixed = withValue(dark, 'border.strong', 0.6, 'light');
    expect([valueOf(mixed, 'border.strong', 'light'), valueOf(mixed, 'border.strong', 'dark'), differs(mixed, 'border.strong')]).toEqual([0.6, 0.4, true]);
    // For both modes at once: the light value is a new shared value here, not "no change".
    expect(withValue(mixed, 'border.strong', 0.6)).toEqual({'border.strong': 0.6});
    // An exception to a shared value, back to the Kit default in one mode.
    expect(withValue({'border.strong': 0.6}, 'border.strong', 1, 'dark')).toEqual({'border.strong': 0.6, 'border.strong.dark': 1});
  });

  it('is one value again once both modes are the same, however it was set', () => {
    expect(withValue({'border.strong.light': 0.6}, 'border.strong', 0.6, 'dark')).toEqual({'border.strong': 0.6});
    expect(withValue({'border.strong': 0.6, 'border.strong.dark': 1}, 'border.strong', 1, 'light')).toEqual({});
    expect(lookOf('border.strong.dark=0.6&border.strong.light=0.6')).toEqual({'border.strong': 0.6});
  });

  it('lets bubble corners follow the dialogs until they have their own value', () => {
    const chat = (look: Look) => themeFromLook(look).chat.radius;
    expect([chat({}), chat({'radius.dialog': 4}), valueOf({'radius.dialog': 4}, 'chat.radius')]).toEqual([10, 4, 4]);
    expect(isChanged({'radius.dialog': 4}, 'chat.radius')).toBe(false);
    // The Kit's own 10 counts as a value of its own beside other dialogs.
    const own = withValue({'radius.dialog': 4}, 'chat.radius', 10);
    expect([chat(own), chat(withValue(own, 'radius.dialog', 20))]).toEqual([10, 10]);
    expect(themeCode(own)).toContain('chat: { radius: 10 }');
    expect(withValue(own, 'chat.radius', 4)).toEqual({'radius.dialog': 4});
    expect(lookOf('chat.radius=10&radius.dialog=4')).toEqual(own);
  });

  it('builds the theme that the copied code describes', () => {
    for (const look of [...LOOKS, {'radius.button': PILL, 'chat.radius': 10}]) {
      const code = themeCode(look);
      const copied = new Function('createTheme', `return ${code}`)(createTheme) as ReturnType<typeof createTheme>;
      expect({...copied, name: 'playground'}, code).toEqual(themeFromLook(look));
      // Every value is what the control for it shows, in both modes.
      for (const {path} of VALUES) for (const mode of ['light', 'dark'] as const) {
        const [group, key] = path.split('.') as [string, string | undefined];
        const entry = (copied as unknown as Record<string, Record<string, unknown>>)[group]!;
        const set = key ? entry[key] : entry;
        const shown = typeof set === 'object' ? (set as Record<string, unknown>)[mode] ?? VALUES.find(value => value.path === path)!.base : set;
        expect(String(shown), `${path} ${mode} in ${code}`).toBe(String(valueOf(look, path, mode)));
      }
    }
    expect(themeCode(STARTING_POINTS[0]!.look)).toBe(`createTheme({
  name: "my-theme",
  radius: { button: 8, badge: 6 },
  shadow: { card: 0, hover: 0 },
  border: { strong: 0.6 },
  surface: { page: 0 },
});`);
  });

  it('writes only what differs from the Kit', () => {
    expect(themeCode({})).toBe('createTheme({\n  name: "my-theme",\n});');
    expect(themeCode({'border.strong': 0.6, 'border.strong.dark': 1, 'chat.incoming.light': 'sunken', 'chat.surface': 'page', 'sidebar.marker': 3, 'font.labels': 'sentence', density: 'compact'})).toBe(`createTheme({
  name: "my-theme",
  border: { strong: { light: 0.6 } },
  chat: { surface: "page", incoming: { light: "sunken" } },
  sidebar: { marker: 3 },
  font: { labels: "sentence" },
  density: "compact",
});`);
  });
});

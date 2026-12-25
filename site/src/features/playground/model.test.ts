import registry from '@revido/kit/registry.json';
import {createTheme} from '@revido/kit/tokens';
import {describe, expect, it} from 'vitest';
import {workflowExamples} from '../examples/workflow-examples';
import {CHOICES, DEFAULT_SHOW, DEFAULT_STATE, PILL, STARTING_POINTS, VALUE_GROUPS, parsePlayground, serializePlayground, themeCode, themeFromLook, withValue, type Look, type PlaygroundState} from './model';

const known = new Set<string>([...registry.components.map(entry => entry.slug), ...workflowExamples.map(entry => entry.slug)]);
const read = (search: string) => parsePlayground(search, known);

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
      ...STARTING_POINTS.map(({look}): PlaygroundState => ({look, show: ['tabs'], mode: 'dark', compare: false, examples: true, bare: false})),
      {...DEFAULT_STATE, look: {'radius.control': 0, 'colors.gray': '#EEE4D7', 'surface.canvas': '100'}, bare: true},
    ];
    for (const state of states.filter(entry => entry.show.length > 0)) expect(read(serializePlayground(state)), serializePlayground(state)).toEqual({state, ignored: []});
  });

  it('names what it could not use instead of quietly showing something else', () => {
    const {state, ignored} = read('?show=button,buton&radius.buttons=8&radius.button=soft&radius.card=-4&shadow.card=&surface.page=10&colors.brand=green&mode=night&constructor=1&radius.dialog=500&examples=true');
    expect(ignored).toEqual(['radius.buttons=8', 'radius.button=soft', 'radius.card=-4', 'shadow.card=', 'surface.page=10', 'colors.brand=green', 'constructor=1', 'radius.dialog=500', 'show=buton', 'mode=night', 'examples=true']);
    expect(state.look).toEqual({});
    expect(state.show).toEqual(['button']);
  });
});

describe('playground theme', () => {
  it('knows the Kit defaults, so a value put back disappears', () => {
    const base = createTheme({name: 'base'}) as unknown as Record<string, Record<string, unknown>>;
    for (const {path, base: value} of VALUE_GROUPS.flatMap(group => group.values)) {
      const [group, key] = path.split('.') as [string, string];
      expect(base[group]![key], path).toBe(value);
      expect(withValue({[path]: 3}, path, value)).toEqual({});
    }
    expect(String(base.surface!.page)).toBe(CHOICES['surface.page']!.base);
    expect(String(base.surface!.canvas)).toBe(CHOICES['surface.canvas']!.base);
    expect(base.density).toBe(CHOICES.density!.base);
  });

  it('builds the theme that the copied code describes', () => {
    for (const {look} of [...STARTING_POINTS, {look: {'radius.button': PILL, 'colors.brand': '#136F53', density: 'compact'}}, {look: {} as Look}]) {
      const code = themeCode(look);
      const copied = new Function('createTheme', `return ${code}`)(createTheme) as ReturnType<typeof createTheme>;
      expect({...copied, name: 'playground'}).toEqual(themeFromLook(look));
    }
    expect(themeCode(STARTING_POINTS[0]!.look)).toBe(`createTheme({
  name: "my-theme",
  radius: { button: 8, badge: 6 },
  shadow: { card: 0, hover: 0 },
  border: { strong: 0.6 },
  surface: { page: 0 },
});`);
  });
});

import {createTheme} from '@revido/kit/tokens';
import {describe, expect, it} from 'vitest';
import {STARTING_POINTS} from './choices';
import {agentText, codeText, cssText, jsonText, themeCode, themeId} from './export-theme';
import {FONTS, fontFromStack, fontTheme} from './fonts';
import {importTheme, readColor, readObject} from './import-theme';
import {DEFAULT_STATE, serializePlayground, themeFromLook, type Look} from './model';

const LOOKS: Look[] = [
  ...STARTING_POINTS.map(point => point.look),
  {'colors.brand': '#0F766E', 'colors.categories': '#7C3AED,#0D9488', 'font.sans': 'geist', 'font.labels': 'sentence'},
  {'border.strong.light': 0.6, 'chat.outgoing.light': 'raised', 'chat.outgoing.dark': 'brand', 'surface.canvas.dark': '1000', density: 'compact', 'radius.badge': 3},
];
const lookOf = (text: string) => { const read = importTheme(text); return 'look' in read ? read.look : read; };

describe('taking a theme out', () => {
  it('comes back in as the same look, in every form', () => {
    for (const look of LOOKS) {
      const link = `https://kit.revido.co/playground${serializePlayground({...DEFAULT_STATE, look, name: 'Spoke'})}`;
      for (const text of [themeCode(look, 'Spoke'), codeText(look, 'Spoke'), jsonText(look, 'Spoke'), cssText(look, 'Spoke', link), link, agentText(look, 'Spoke', link)]) expect(lookOf(text), text).toEqual(look);
    }
  });

  it('is JSON that createTheme takes as it is', () => {
    for (const look of LOOKS) expect({...createTheme(JSON.parse(jsonText(look, '')) as Parameters<typeof createTheme>[0]), name: 'playground'}).toEqual(themeFromLook(look));
  });

  it('is a stylesheet for the whole app, and names the font an app has to add', () => {
    const look = {'colors.brand': '#0F766E', 'font.sans': 'geist'};
    expect(cssText(look, 'Spoke', 'x')).toMatch(/^\/\* Change it: x \*\/\n\/\* Add its font, Geist: install @fontsource-variable\/geist[\s\S]*:root, \.light \{[\s\S]*Geist Variable[\s\S]*\.dark \{/);
    expect(agentText(look, 'Spoke', 'x')).toContain('install @fontsource-variable/geist');
    expect(codeText(look, 'Spoke')).toContain('import "@fontsource-variable/geist"');
    expect(agentText({}, '', 'x')).not.toContain('font');
  });

  it('turns any name into an id', () => {
    expect(['Spoke Workshop', 'Café Zürich!', '', ' -- ', '日本'].map(themeId)).toEqual(['spoke-workshop', 'cafe-zurich', 'my-theme', 'my-theme', '日本']);
  });
});

describe('pasting a theme', () => {
  it('says when it is only a color, and names what a link holds that is no use', () => {
    expect(importTheme('#0f766e')).toMatchObject({colorOnly: true});
    expect(importTheme(':root { --primary: #0f766e }')).not.toHaveProperty('colorOnly');
    expect(importTheme('https://kit.revido.co/playground?show=inbox&radius.button=10&radius.card=soft')).toEqual({look: {'radius.button': 10}, skipped: ['radius.card=soft']});
  });

  it('reads a change someone made to the code beside a link, and says when only the link counts', () => {
    const look = {'radius.button': 10};
    const link = 'https://kit.revido.co/playground?radius.button=10&name=Spoke+Workshop';
    expect(importTheme(agentText(look, 'Spoke Workshop', link).replace('button: 10', 'button: 4'))).toEqual({look: {'radius.button': 4}, name: 'Spoke Workshop', skipped: []});
    // A theme without a name does not rename the one it is pasted into.
    expect(importTheme(themeCode(look))).toEqual({look, skipped: []});
    expect(importTheme(agentText(look, 'My theme', link.replace('Spoke+Workshop', 'My+theme')))).toMatchObject({name: 'My theme'});
    expect(importTheme(agentText(look, 'Spoke Workshop', link).replace('spoke-workshop', 'acme'))).toMatchObject({look, name: 'acme'});
    expect(importTheme(cssText(look, 'Spoke Workshop', link))).toMatchObject({look, linkOnly: true});
    expect(importTheme(link)).not.toHaveProperty('linkOnly');
  });

  it('reads one color, however it is written', () => {
    for (const color of ['#0f766e', '0F766E', 'rgb(15, 118, 110)', 'rgb(15 118 110 / 50%)', 'hsl(175 77% 26%)', '175 77% 26%']) expect(readColor(color)?.slice(0, 3), color).toBe('#0F');
    expect(readColor('#fff')).toBe('#FFFFFF');
    expect(readColor('oklch(0.548 0.205 269.41)')).toBe('#4460E6');
    expect(readColor('oklch(54.8% 0.205 269.41)')).toBe('#4460E6');
    for (const text of ['teal', '', '12 13 14', 'rgb(a b c)']) expect(readColor(text), text).toBeUndefined();
    expect(lookOf(' #0f766e ')).toEqual({'colors.brand': '#0F766E'});
  });

  it('reads code the way people write it, and never runs it', () => {
    expect(lookOf(`export const theme = createTheme({
      name: 'acme', // ours
      colors: {brand: '#16a34a', 'gray': "#7A818D",},
      /* softer */ radius: { button: 10 }, border: { strong: { light: .6 } }, surface: { page: 0 },
    });`)).toEqual({'colors.brand': '#16A34A', 'colors.gray': '#7A818D', 'radius.button': 10, 'border.strong.light': 0.6, 'surface.page.light': '0'});
    expect(readObject('{a: alert(1)}')).toBeUndefined();
    expect(readObject('{a: {b: 1}')).toBeUndefined();
    expect(readObject('{"__proto__": {"x": 1}}')).toBeDefined();
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });

  it('says what it left out', () => {
    expect(importTheme('createTheme({ name: "acme", radius: { button: 10, tab: 3 }, font: { sans: "Comic Sans MS", mono: "x" } })')).toEqual({name: 'acme', look: {'radius.button': 10}, skipped: ['radius.tab', 'font.sans']});
  });

  it('takes the light colors, corners and font of a shadcn/ui theme', () => {
    const css = `:root { --radius: 0.875rem; --primary: oklch(0.548 0.205 269.41); --destructive: 0 84% 40%; --font-sans: Geist, sans-serif; } .dark { --primary: #ffffff; }`;
    expect(lookOf(css)).toMatchObject({'colors.brand': '#4460E6', 'colors.error': '#BC1010', 'radius.button': 12, 'radius.card': 14, 'font.sans': 'geist'});
  });

  it('explains itself when there is nothing to use', () => {
    for (const text of ['hello', '{}', '{ "a": 1 }', ':root { --x: 1px }', 'createTheme(']) expect(importTheme(text), text).toHaveProperty('problem', expect.stringContaining('No theme found'));
    expect(importTheme('  ')).toEqual({problem: ''});
  });
});

it('knows each font it offers from the text it exports', () => {
  for (const font of FONTS) expect(fontFromStack(fontTheme(font.id).sans ?? '"Inter Variable", sans-serif'), font.id).toBe(font.id);
});

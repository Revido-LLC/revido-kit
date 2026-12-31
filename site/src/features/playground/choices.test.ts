import {createTheme} from '@revido/kit/tokens';
import {describe, expect, it} from 'vitest';
import {BRANDS, CORNERS, DEPTHS, GRAYS, STARTING_POINTS, applyChoice, colorOf, cornersOf, depthOf, startFrom, startingPointOf, withColor} from './choices';
import {readValue, themeFromLook, type Look} from './model';

describe('big choices', () => {
  it('only use values and colors the address can hold', () => {
    for (const {look} of [...STARTING_POINTS, ...CORNERS, ...DEPTHS]) for (const [path, value] of Object.entries(look)) expect(String(readValue(path, String(value))), path).toBe(String(value));
    for (const color of [...BRANDS, ...GRAYS].map(each => each.color)) expect(readValue('colors.brand', color)).toBe(color);
  });

  it('light up after they are chosen, on any look', () => {
    for (const {look} of STARTING_POINTS) {
      for (const corners of CORNERS) expect(cornersOf(applyChoice(look, corners))).toBe(corners.id);
      for (const depth of DEPTHS) expect(depthOf(applyChoice(look, depth))).toBe(depth.id);
    }
  });

  it('are nothing at all when they equal the Kit', () => {
    expect(applyChoice({}, CORNERS[2])).toEqual({});
    expect(applyChoice({}, DEPTHS[1])).toEqual({});
    expect([cornersOf({}), depthOf({}), startingPointOf({})]).toEqual(['round', 'soft', 'kit']);
    expect(depthOf(STARTING_POINTS.find(point => point.id === 'sheet')!.look)).toBe('soft');
    expect(themeFromLook(applyChoice({}, CORNERS[2]))).toEqual(createTheme({name: 'playground'}));
  });

  it('start again without losing the brand, the other colors or the font', () => {
    const own: Look = {'colors.brand': '#0F766E', 'colors.error': '#AA0000', 'font.sans': 'geist', 'radius.card': 3};
    const soft = startFrom(STARTING_POINTS[1], own);
    expect(soft).toEqual({'colors.brand': '#0F766E', 'colors.error': '#AA0000', 'font.sans': 'geist', ...STARTING_POINTS[1].look});
    expect(startingPointOf(soft)).toBe('soft');
    expect(startingPointOf({...soft, 'radius.card': 3})).toBeUndefined();
    // Cool gray belongs to the sheet, so it goes when the sheet does; a gray of your own stays.
    expect(startFrom(STARTING_POINTS[0], startFrom(STARTING_POINTS[3], {}))).toEqual({});
    expect(startFrom(STARTING_POINTS[0], {'colors.gray': '#768680'})).toEqual({'colors.gray': '#768680'});
  });

  it('take a color back out when it is the Kit color', () => {
    expect(withColor({'colors.brand': '#0F766E'}, 'colors.brand', '#4460e6')).toEqual({});
    expect(colorOf(withColor({}, 'colors.brand', '#0f766e'), 'colors.brand')).toBe('#0F766E');
    expect(colorOf({}, 'colors.gray')).toBe(GRAYS[0].color);
  });
});

import {contrastReport} from '@revido/kit/tokens';
import {describe, expect, it} from 'vitest';
import {BRANDS, CORNERS, DEPTHS, GRAYS, STARTING_POINTS, applyChoice} from './choices';
import {themeFromLook, type Look} from './model';
import {causeOf, findProblems, oklchToHex} from './readability';

const failing = (look: Look, path: string) => contrastReport(themeFromLook(look)).filter(result => !result.pass && causeOf(result) === path);

describe('readability', () => {
  it('has nothing to say about anything the editor offers itself', () => {
    const looks: Look[] = [...STARTING_POINTS, ...CORNERS, ...DEPTHS].map(choice => applyChoice({}, choice));
    looks.push(...BRANDS.map(brand => ({'colors.brand': brand.color})), ...GRAYS.map(gray => ({'colors.gray': gray.color})));
    for (const look of looks) expect(findProblems(look), JSON.stringify(look)).toEqual([]);
  });

  it('says plainly what is wrong with a pale brand color and gives the nearest one that works', () => {
    const [problem, ...rest] = findProblems({'colors.brand': '#2DD4BF', 'radius.card': 3});
    expect(rest).toEqual([]);
    expect(problem).toMatchObject({path: 'colors.brand', title: 'Buttons are hard to see on the light page', detail: '1.8 of the 3.0 it needs. Dark mode is fine.'});
    expect(problem!.fix!.value).toBe(problem!.fix!.color);
    expect(failing({'colors.brand': problem!.fix!.value, 'radius.card': 3}, 'colors.brand')).toEqual([]);
  });

  it('finds a fix for every pale color', () => {
    for (const path of ['colors.brand', 'colors.success', 'colors.warning', 'colors.error', 'colors.info']) for (const color of ['#FDE047', '#A5F3FC', '#FBCFE8', '#FFFFFF']) {
      for (const problem of findProblems({[path]: color})) {
        expect(problem.fix, `${path} ${color}`).toBeDefined();
        expect(failing({[path]: color, [problem.path]: problem.fix!.value}, problem.path), `${path} ${color}`).toEqual([]);
      }
    }
  }, 30_000);

  it('knows a cause for every pair the Kit checks', () => {
    const causes = new Set(contrastReport(themeFromLook({})).map(causeOf));
    expect([...causes].sort()).toEqual(['colors.brand', 'colors.categories', 'colors.error', 'colors.gray', 'colors.info', 'colors.success', 'colors.warning']);
  });

  it('writes a color the way a screen shows it', () => {
    expect(oklchToHex({l: 1, c: 0, h: 0})).toBe('#FFFFFF');
    expect(oklchToHex({l: 0.548, c: 0.205, h: 269.41})).toBe('#4460E6');
    expect(oklchToHex({l: 0.7, c: 0.4, h: 150})).toBeNull();
  });
});

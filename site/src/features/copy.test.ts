import {readdirSync, readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {APPS} from './home/apps/looks';
import {inWords} from './in-words';
import {searchSite} from './navigation/search-model';
import {scalesOf} from './colors/scales';
import {themeFromLook} from './playground/model';
import {metadata as build} from '../app/build/page';
import {metadata as colors} from '../app/colors/page';

const root = new URL('../', import.meta.url);
/** What people read: every source file of the site, without comments, tests and the Kit's own example names. */
const files = readdirSync(root, {recursive: true, encoding: 'utf8'})
  .filter(file => /\.tsx?$/.test(file) && !/\.test\.|generated|stage-code\.ts$|compact-examples\.ts$/.test(file))
  .map(file => ({file, text: readFileSync(new URL(file, root), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '')}));
const linesWith = (pattern: RegExp, among: typeof files) => among.flatMap(({file, text}) => text.split('\n').filter(line => pattern.test(line)).map(line => `${file}: ${line.trim().slice(0, 120)}`));
const found = (pattern: RegExp, skip?: RegExp) => linesWith(pattern, files.filter(({file}) => !skip?.test(file)));
/** The code under the stages. It repeats the Kit's own examples, so only the rules that hold there too are for it. */
const stageCode = [{file: 'features/catalog/stage-code.ts', text: readFileSync(new URL('features/catalog/stage-code.ts', root), 'utf8')}];

describe('what the site says', () => {
  it('has one name for the page builder, for a theme and for a desktop', () => {
    expect(found(/(Revido|Kit) Builder|brand guide|(own|the Kit|another) look\b|Apply style/i, /brand-model/)).toEqual([]);
    expect(found(/['">]Computer['"<]/)).toEqual([]);
    expect(found(/at first sight/i)).toEqual([]);
  });

  it('says that the page builder writes a prompt; only its chat, for a builder that can generate, says chatting', () => {
    expect(found(/by chatting/i, /builder-workspace/)).toEqual([]);
    expect(JSON.stringify(build)).toMatch(/prompt/);
  });

  it('writes money in one form: the euro sign, no space, a dot before the cents', () => {
    for (const pattern of [/€(\s|&nbsp;|\\u00a0)\d|€\d+\.\d{3}\b|€\d[\d.]*,\d{2}\b/, /\$\d[\d,.]*\d|['"]USD['"]/]) expect([...found(pattern), ...linesWith(pattern, stageCode)]).toEqual([]);
  });

  it('keeps the samples in its own worlds, on addresses nobody owns', () => {
    expect(found(/\bAcme\b|Lovelace|Grace Hopper|Alan Turing|iDEAL|OpenPanel|OpenStatus|Lumen Energy|Ostrava/)).toEqual([]);
    expect(found(/[\w.]+@(?!(?:[\w-]+\.)*example\b)[\w-]+\.(com|co|io|local|net|nl)\b/)).toEqual([]);
  });

  it('spells the American way and stays calm', () => {
    expect(found(/colour|behaviour/i)).toEqual([]);
    expect(found(/(^|[^\w-])[A-Za-z]+!(['"<]| [A-Z][a-z]+ [a-z])/)).toEqual([]);
  });

  it('takes its numbers from the data', () => {
    expect(searchSite('sample apps', []).flatMap(({entries}) => entries).find(({title}) => title === 'Sample apps')!.description).toContain(`one kit, ${inWords(APPS.length)} themes`);
    const scales = scalesOf(themeFromLook({}));
    expect(colors.description).toContain(`up to ${inWords(scales.length)} colors`);
    expect(colors.description).toContain(`makes ${scales.reduce((sum, {shades}) => sum + shades.length, 0)} shades`);
  });
});

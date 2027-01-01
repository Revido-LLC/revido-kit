import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {contrastReport} from '@revido/kit/tokens';
import {codeText} from '../../playground/export-theme';
import {DEFAULT_STATE, parsePlayground, serializePlayground, themeFromLook} from '../../playground/model';
import {BRANDS, CORNERS, DENSITIES, FONTS, GRAYS, nextSample, SAMPLES, themeValuesOf} from './looks';

const ids = (list: ReadonlyArray<{id: string}>) => list.map(({id}) => id);

describe('the wall of components', () => {
  it('has samples that the bar can show', () => {
    for (const {gray, corners, font, density} of SAMPLES) {
      expect(ids(GRAYS)).toContain(gray);
      expect(ids(CORNERS)).toContain(corners);
      expect(ids(FONTS)).toContain(font);
      expect(ids(DENSITIES)).toContain(density);
    }
  });

  it('goes through every sample and starts again', () => {
    let look = SAMPLES[0];
    const seen = SAMPLES.map(() => (look = nextSample(look)).brand);
    expect(new Set(seen).size).toBe(SAMPLES.length);
    expect(look).toEqual(SAMPLES[0]);
    expect(nextSample({...look, brand: '#123456'})).toEqual(SAMPLES[0]);
  });

  it('gives code with every choice in it', () => {
    const code = codeText(themeValuesOf({brand: '#12715B', gray: 'cool', corners: 'full', font: 'figtree', density: 'compact'}), 'willow');
    for (const part of ['"#12715B"', '"#7A818D"', 'button: 9999', 'Figtree Variable', 'density: "compact"', '@fontsource-variable/figtree']) expect(code).toContain(part);
  });

  it('opens the same theme in the theme editor', () => {
    for (const sample of SAMPLES) {
      const look = themeValuesOf(sample);
      const {state, ignored} = parsePlayground(serializePlayground({...DEFAULT_STATE, look}), new Set(DEFAULT_STATE.show));
      expect(ignored).toEqual([]);
      expect(state.look).toEqual(look);
    }
  });

  it('keeps text readable in every brand color', () => {
    for (const {color} of BRANDS) {
      const failed = contrastReport(themeFromLook(themeValuesOf({...SAMPLES[0], brand: color}))).filter(({pass, minimum}) => minimum >= 4.5 && !pass);
      expect(failed, color).toEqual([]);
    }
  });

  it('links only to pages of components that exist', () => {
    const source = readFileSync(new URL('./component-wall.tsx', import.meta.url), 'utf8');
    const linked = [...source.matchAll(/\['(\w+)', '([\w-]+)'\]/g)].map(([, name, slug]) => ({name, slug}));
    expect(linked.length).toBeGreaterThan(20);
    for (const {name, slug} of linked) expect(registry.components.find(item => item.slug === slug)?.component, slug).toBe(name);
  });
});

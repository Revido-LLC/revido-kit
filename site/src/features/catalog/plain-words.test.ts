import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {toIndexComponents} from './index-model';
import {CORRECTED, exampleWords, lineSlugs, plainLine, saysNothing} from './plain-words';

const all = toIndexComponents(registry.components as never);

describe('plainLine', () => {
  it('starts every page with one short sentence without code or internal words', () => {
    for (const component of all) {
      const line = plainLine(component);
      expect(line, component.slug).toMatch(/^[A-Z].{10,108}\.$/);
      expect(line, component.slug).not.toMatch(/[`{}()@]|React Aria|WCAG|\bpx\b|is a part of|e\.g/);
    }
  });
  it('has no line for a component that is gone', () => {
    const slugs = new Set(all.map(component => component.slug));
    expect(lineSlugs.filter(slug => !slugs.has(slug))).toEqual([]);
  });
});

describe('exampleWords', () => {
  it('leaves out text that only repeats the names', () => {
    expect(exampleWords('Shows range with DatePicker. Use it for one date.')).toBeUndefined();
    expect(exampleWords('Shows CardTitle in the Card pattern. Use it when composing that part of Card.')).toBeUndefined();
    expect(exampleWords('Compares the available states of Button. Use it for the main action.')).toBeUndefined();
  });
  it('keeps text that says something', () => {
    expect(exampleWords('Medium dialog, at the top of the screen.')).toBe('Medium dialog, at the top of the screen.');
    expect(exampleWords('Shows a PDF from its bytes in a dialog. Use it with setPdfLoader.')).toContain('PDF');
  });
  it('shows none of the text a script wrote', () => {
    const shown = registry.components.flatMap(component => component.examples.map(example => exampleWords(example.description) ?? ''));
    expect(shown.filter(text => saysNothing(text))).toEqual([]);
  });
  it('corrects only text the registry still has', () => {
    const said = new Set(registry.components.flatMap(component => component.examples.map(example => example.description as string)));
    expect(Object.keys(CORRECTED).filter(text => !said.has(text)), 'The registry changed: remove the correction').toEqual([]);
  });
});

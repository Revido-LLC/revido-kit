import {existsSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {appFiles} from './app-files';
import {appPath, readView} from './app-view';
import {problemsOf, STUDIO} from './apps/settings/data';
import {highlight} from './highlight';
import {LOOKS, ownMode, themeOf} from './looks';
import {SHOWCASE} from './showcase';
import {examplesUsing, workflowExamples} from './workflow-examples';

const documented = new Set(registry.components.map(component => component.component));

describe('workflow examples', () => {
  it('lists only documented components that the app itself renders', () => {
    for (const example of workflowExamples) {
      const code = appFiles(example.slug).map(file => file.code).join('\n');
      expect(new Set(example.components).size, example.slug).toBe(example.components.length);
      expect(example.components.length, example.slug).toBeGreaterThan(5);
      for (const name of example.components) {
        expect(documented.has(name), `${example.slug}: ${name} has no component page`).toBe(true);
        expect(code, `${example.slug}: ${name} is not rendered by the app`).toMatch(new RegExp(`<${name}\\b`));
      }
    }
  });

  it('finds the examples built with a component, in gallery order', () => {
    expect(examplesUsing('DataTable').map(example => example.slug)).toEqual(['invoice-review', 'finance', 'event-explorer', 'monitor-settings', 'support']);
    expect(examplesUsing('ThreadHeader').map(example => example.slug)).toEqual(['inbox', 'support']);
    expect(examplesUsing('SearchField').map(example => example.slug)).toEqual(['event-explorer']);
    expect(examplesUsing('Menu').map(example => example.slug)).toEqual(['projects']);
    expect(examplesUsing('Popover')).toEqual([]);
  });

  it('shows all files an app needs, so that the copied code is complete', () => {
    for (const {slug} of workflowExamples) {
      const files = appFiles(slug);
      const paths = files.map(({path}) => path);
      expect(paths[0]).toBe(`${slug}/app.tsx`);
      for (const {path, code} of files) for (const [, from] of code.matchAll(/from '(\.[^']+)'/g)) {
        const target = new URL(from!, `file:///${path}`).pathname.slice(1);
        expect(paths.some(name => name.replace(/\.tsx?$/, '') === target), `${path} imports ${from}, which is not shown`).toBe(true);
      }
    }
  });

  it('gives each app a theme of its own, and swaps light and dark', () => {
    const own = workflowExamples.map(({slug}) => JSON.stringify(themeOf(slug)));
    expect(new Set(own).size).toBe(workflowExamples.length);
    for (const {slug} of workflowExamples) {
      expect(new Set(LOOKS.map(look => JSON.stringify(themeOf(slug, look)))).size, slug).toBe(3);
      expect(themeOf(slug).mode).toBe(ownMode(slug));
      expect(themeOf(slug, 'other').mode).not.toBe(ownMode(slug));
      expect(SHOWCASE[slug].tries.length).toBeGreaterThan(2);
    }
  });

  it('has a data file and a look for every app', () => {
    for (const {slug} of workflowExamples) for (const file of ['data.ts', 'theme.ts']) expect(existsSync(new URL(`./apps/${slug}/${file}`, import.meta.url)), `${slug}/${file}`).toBe(true);
  });
});

describe('the address of the app alone', () => {
  it('keeps the look and the state, and leaves out what is as usual', () => {
    expect(appPath('inbox')).toBe('/examples/inbox/app');
    expect(appPath('inbox', {look: 'kit', status: 'error'})).toBe('/examples/inbox/app?look=kit&state=error');
    expect(readView('?look=kit&state=error')).toEqual({look: 'kit', status: 'error'});
    expect(readView('?look=pink&state=42')).toEqual({look: 'own', status: 'ready'});
  });
});

describe('highlight', () => {
  it('never changes the code', () => {
    for (const {slug} of workflowExamples) for (const {code} of appFiles(slug)) expect(highlight(code).map(({text}) => text).join('')).toBe(code);
  });

  it('tells tags from type arguments, and an apostrophe in words from a string', () => {
    const kinds = (code: string) => highlight(code).filter(({kind}) => kind !== 'plain').map(({kind, text}) => `${kind} ${text}`);
    expect(kinds('useState<Look>(0)')).toEqual([]);
    expect(kinds("return <Card.Title>Don't</Card.Title>; // ok")).toEqual(['keyword return', 'tag <Card.Title', 'tag </Card.Title', 'comment // ok']);
    expect(kinds("import 'a'")).toEqual(['keyword import', "string 'a'"]);
  });
});

describe('the settings form', () => {
  it('accepts the sample and says how to repair each field', () => {
    expect(problemsOf(STUDIO)).toEqual({});
    expect(Object.keys(problemsOf({...STUDIO, name: ' ', email: 'x@y', website: 'https://a.com', vat: '12', about: 'a'.repeat(161)}))).toEqual(['name', 'email', 'website', 'vat', 'about']);
    expect(problemsOf({...STUDIO, website: '', vat: ''})).toEqual({});
  });
});

import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {withImports} from './component-doc-helpers';
import {SITE_STAGES} from './site-stages';
import {stageCode, stageCodeSlugs, stageSamples} from './stage-code';
import {loadStagePicture} from './load-stage-picture';
import {isDrawnOnly, stagePicture, stagePictureSlugs} from './stage-pictures';
import {stages} from './showcase/stages';

const bySlug = new Map(registry.components.map(component => [component.slug, component]));

describe('stageCode', () => {
  it('leaves out what a prop already is by itself', () => {
    expect(stageCode('dialog', {size: 'md', title: 'Rename project'}, {size: '"md"'})).toContain('<Dialog>');
    expect(stageCode('dialog', {size: 'lg', title: 'Rename project'}, {size: '"md"'})).toContain('<Dialog size="lg">');
    expect(stageCode('meter', {value: 42, showHeader: false}, {showHeader: true})).toBe('<Meter label="Upload" value={42} showHeader={false} />');
  });
  it('writes every required prop, for every component that has a sample', () => {
    for (const slug of stageCodeSlugs) {
      const component = bySlug.get(slug);
      expect(component, slug).toBeDefined();
      const code = stageSamples(slug, component!.controls as never);
      expect(code, slug).not.toMatch(/undefined|\[object|=\{false\} \w+=\{false\}/);
      for (const prop of component!.props) {
        if (!('required' in prop && prop.required) || prop.name === 'children') continue;
        // The parts of a field stand in for the field itself there.
        if (slug === 'field-label') continue;
        expect(code, `${slug} needs ${prop.name}`).toMatch(new RegExp(`\\b${prop.name}\\b`));
      }
    }
  });
});

describe('stages this site draws', () => {
  it('has the code of every drawn stage, and draws every stage that has code', () => {
    expect(Object.keys(stages).sort()).toEqual(Object.keys(SITE_STAGES).sort());
    for (const [slug, code] of Object.entries(SITE_STAGES)) expect(code, slug).toContain(slug === 'conversation-outline' ? 'outline={' : `<${bySlug.get(slug)!.component}`);
  });
  it('finds every picture', async () => {
    for (const slug of stagePictureSlugs) {
      expect(bySlug.has(slug), slug).toBe(true);
      expect(await loadStagePicture(stagePicture(slug)!), slug).toBeTypeOf('function');
    }
  }, 30_000);
  it('draws every map: without a key the Kit shows an empty box', () => {
    for (const {slug} of registry.components) if (slug.startsWith('map-')) expect(isDrawnOnly(slug), slug).toBe(true);
  });
});

describe('withImports', () => {
  it('names React and the icon package next to the Kit', () => {
    const code = withImports('const [open, setOpen] = useState(false);\n\n<Button><Archive /></Button>', {Button: '@revido/kit'}, '');
    expect(code).toContain("import { useState } from 'react';");
    expect(code).toContain("import { Button } from '@revido/kit';");
    expect(code).toContain("import { Archive } from 'lucide-react';");
  });
});

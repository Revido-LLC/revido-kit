import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {examplesUsing, workflowExamples} from './workflow-examples';

const demo = ['workflow-demo.tsx', 'inbox-demo.tsx'].map(file => readFileSync(new URL(`./${file}`, import.meta.url), 'utf8')).join('\n');
const documented = new Set(registry.components.map(component => component.component));

describe('workflow examples', () => {
  it('lists only documented components that its demo actually renders', () => {
    for (const example of workflowExamples) {
      expect(example.components.length, example.slug).toBeGreaterThan(0);
      for (const name of example.components) {
        expect(documented.has(name), `${example.slug}: ${name} has no component page`).toBe(true);
        expect(demo, `${example.slug}: ${name} is not rendered by the demo`).toMatch(new RegExp(`<${name}\\b`));
      }
    }
  });

  it('finds the examples built with a component, in gallery order', () => {
    expect(examplesUsing('DataTable').map(example => example.slug)).toEqual(['invoice-review', 'event-explorer', 'monitor-settings']);
    expect(examplesUsing('ThreadHeader').map(example => example.slug)).toEqual(['inbox']);
    expect(examplesUsing('SearchField').map(example => example.slug)).toEqual(['event-explorer']);
    expect(examplesUsing('Popover')).toEqual([]);
  });
});

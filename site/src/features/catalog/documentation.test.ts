import { describe, expect, it } from 'vitest';
import registry from '@revido-llc/kit/registry.json';
import { componentImport, relatedComponentPath } from './documentation';

describe('componentImport', () => {
  it('uses the package root for ordinary components', () => {
    expect(componentImport({ slug: 'button', component: 'Button' })).toBe("import { Button } from '@revido-llc/kit';");
  });
  it('uses declared subpaths and type-only imports from the actual registry', () => {
    const editor = registry.components.find(item => item.slug === 'editor')!;
    const option = registry.components.find(item => item.slug === 'option')!;
    expect(componentImport(editor)).toBe("import { Editor } from '@revido-llc/kit/editor';");
    expect(componentImport(option)).toBe("import type { Option } from '@revido-llc/kit';");
  });
});
describe('relatedComponentPath', () => {
  it('links known related components and leaves unknown names unlinked', () => {
    expect(relatedComponentPath('Button', registry.components)).toBe('/components/button');
    expect(relatedComponentPath('Missing', registry.components)).toBeUndefined();
  });
});

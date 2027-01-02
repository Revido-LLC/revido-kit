import registry from '@revido/kit/registry.json';
import {describe, expect, it} from 'vitest';
import {workflowExamples} from '../examples/workflow-examples';
import {ALSO_CALLED, componentEntries, searchSite, startGroups} from './search-model';
import {movedSection} from './site-links';

const entries = componentEntries(registry.components);
const titles = (query: string, kind?: string) => searchSite(query, entries).filter(group => !kind || group.id === kind).flatMap(group => group.entries.map(entry => entry.title));

describe('searchSite', () => {
  it('puts the exact component first, however the name is written', () => {
    for (const query of ['DateRangePicker', 'date range picker', 'date-range-picker', 'daterangepicker', ' Date  Range ']) expect(titles(query)[0], query).toBe('DateRangePicker');
  });
  it('finds a component by the name other libraries use', () => {
    expect(titles('modal', 'component')[0]).toBe('Dialog');
    expect(titles('toast', 'component')[0]).toBe('Toaster');
    expect(titles('autocomplete', 'component')[0]).toBe('ComboBox');
    expect(titles('dropdown', 'component').slice(0, 2).sort()).toEqual(['Menu', 'Select']);
  });
  it('only knows other names for components that exist', () => {
    const slugs = new Set(registry.components.map(component => component.slug));
    for (const slug of Object.keys(ALSO_CALLED)) expect(slugs.has(slug), slug).toBe(true);
  });
  it('puts the kind with the best match first', () => {
    expect(searchSite('quickstart', entries)[0]?.entries[0]?.href).toBe('/docs');
    expect(searchSite('claude', entries)[0]?.entries[0]?.href).toBe('/docs#coding-agents');
    expect(searchSite('button', entries)[0]?.id).toBe('component');
  });
  it('finds every example, and nothing for nonsense', () => {
    for (const example of workflowExamples) expect(titles(example.title, 'example'), example.slug).toContain(example.title);
    expect(searchSite('xyzy-does-not-exist', entries)).toEqual([]);
    expect(searchSite('  ', entries)).toEqual([]);
  });
});

describe('startGroups', () => {
  it('shows places to start, and what was opened last above them, each once', () => {
    expect(startGroups(entries, []).map(group => group.id)).toEqual(['start', 'popular']);
    const groups = startGroups(entries, ['/components/button', '/gone', '/docs']);
    expect(groups[0]).toMatchObject({id: 'recent', entries: [{href: '/components/button'}, {href: '/docs'}]});
    const hrefs = groups.flatMap(group => group.entries.map(entry => entry.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

describe('movedSection', () => {
  it('sends links to sections that left the home page to their new place', () => {
    expect(movedSection('/', '#revos')).toBe('/examples');
    expect(movedSection('/', '#builder')).toBe('/build');
    expect(movedSection('/', '#get-started')).toBe('/docs');
    expect(movedSection('/', '#coding-agent-walkthrough')).toBe('/docs#coding-agents');
    expect(movedSection('/', '#home-title')).toBeUndefined();
    expect(movedSection('/docs', '#builder')).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import { searchComponents } from './search';

const components = [
  { slug: 'badge-group', component: 'BadgeGroup', category: 'data', description: 'Multiple badges' },
  { slug: 'badge', component: 'Badge', category: 'data', description: 'Status label' },
  { slug: 'notice', component: 'Notice', category: 'feedback', description: 'A badge for messages' },
  { slug: 'cafe', component: 'Café', category: 'feedback', description: 'Accented name' },
];
describe('searchComponents', () => {
  it('ranks exact names before prefixes and description matches', () => {
    expect(searchComponents('badge', components).map(item => item.slug)).toEqual(['badge', 'badge-group', 'notice']);
  });
  it('matches accents and returns an empty list for unknown terms', () => {
    expect(searchComponents('cafe', components).map(item => item.slug)).toEqual(['cafe']);
    expect(searchComponents('does not exist', components)).toEqual([]);
  });
  it('matches a component slug typed with spaces', () => {
    expect(searchComponents('badge group', components).map(item => item.slug)).toEqual(['badge-group']);
  });
  it('returns all components in the original order for a blank query', () => {
    expect(searchComponents('  ', components)).toEqual(components);
  });
});

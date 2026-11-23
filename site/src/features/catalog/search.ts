export type SearchComponent = { slug: string; component: string; category: string; description: string };
const normalize = (value: string) => value.normalize('NFKD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[-_\s]+/g, ' ').trim();
export function searchComponents<T extends SearchComponent>(query: string, components: readonly T[]): readonly T[] {
  const term = normalize(query);
  if (!term) return components;
  return components.flatMap(item => {
    const name = normalize(item.component);
    const slug = normalize(item.slug);
    const description = normalize(item.description);
    const category = normalize(item.category);
    const rank = name === term || slug === term ? 0 : name.startsWith(term) || slug.startsWith(term) ? 1 : name.includes(term) || slug.includes(term) ? 2 : description.includes(term) || category.includes(term) ? 3 : -1;
    return rank < 0 ? [] : [{item, rank}];
  }).sort((a, b) => a.rank - b.rank || a.item.slug.localeCompare(b.item.slug)).map(({item}) => item);
}

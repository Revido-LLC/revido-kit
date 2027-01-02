/** How many letters to change, add or leave out to get from one word to the other. */
function distance(from: string, to: string): number {
  let row = Array.from({length: to.length + 1}, (_, index) => index);
  for (let i = 1; i <= from.length; i++) {
    const next = [i];
    for (let j = 1; j <= to.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (from[i - 1] === to[j - 1] ? 0 : 1));
    row = next;
  }
  return row[to.length]!;
}

const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The entries somebody may have meant with a wrong address: `/components/buton` is close to `button`. */
export function closeNames<T extends {slug: string}>(path: string, entries: readonly T[], limit = 4): T[] {
  const asked = plain((path.split('/').filter(Boolean).at(-1) ?? '').replace(/\.\w+$/, ''));
  if (asked.length < 3) return [];
  return entries
    .map(entry => ({entry, away: distance(asked, plain(entry.slug))}))
    .filter(({entry, away}) => away <= Math.max(1, Math.floor(Math.min(asked.length, plain(entry.slug).length) / 3)))
    .sort((a, b) => a.away - b.away)
    .slice(0, limit)
    .map(({entry}) => entry);
}

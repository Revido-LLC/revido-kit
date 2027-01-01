const KEY = 'revido-kit-search-recent';
const LIMIT = 6;

/** What the reader opened from the search, newest first. Kept in this browser only; the search works without it. */
export function loadRecents(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((href): href is string => typeof href === 'string' && href.startsWith('/')).slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}

export function rememberRecent(href: string): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([href, ...loadRecents().filter(item => item !== href)].slice(0, LIMIT)));
  } catch {/* Storage is optional. */}
}

export function clearRecents(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {/* Storage is optional. */}
}

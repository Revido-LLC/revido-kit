/**
 * The first screen as an app has it. On this site it stands inside a page that already has a `main` and an `h1`, so
 * those two differ; all other code is what runs in the picture.
 */
export function asPage(source: string): string {
  return source.trimEnd()
    .replace('<div className="flex flex-col gap-6 p-6">', '<main className="flex flex-col gap-6 p-6">')
    .replace(/<\/div>(?=\s*\);\s*\}$)/, '</main>')
    .replace('level={3}', 'level={1}');
}

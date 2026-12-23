/**
 * Runs in the page. Lists what a live example must not add to the page around it: a second main area, a second
 * page-level header or title, or a form field that has no name.
 */
export function scanStructure(): string[] {
  const problems: string[] = [];
  const main = document.querySelector('#main-content');
  if (!main) return ['no #main-content'];
  const mains = document.querySelectorAll('main, [role="main"]').length;
  if (mains !== 1) problems.push(`${mains} main areas`);
  const banners = main.querySelectorAll('[role="banner"]').length;
  if (banners) problems.push(`${banners} page headers inside the main area`);
  // Written documents (Prose, the editor) may show a top-level heading: that is their content, not the page's title.
  const titles = document.querySelectorAll('h1:not([data-slot="prose"] h1, [data-slot="editor"] h1, [data-slot="editor-read-only"] h1)').length;
  if (titles !== 1) problems.push(`${titles} h1 headings`);
  for (const field of main.querySelectorAll<HTMLInputElement>('input:not([type="hidden"]), select, textarea')) {
    // A field that is not rendered (such as the file input behind a button) is never announced.
    if (!field.getClientRects().length || field.closest('[aria-hidden="true"], [inert]')) continue;
    if (!field.labels?.length && !field.getAttribute('aria-label') && !field.getAttribute('aria-labelledby') && !field.title) problems.push(`a field without a label: ${field.outerHTML.slice(0, 120)}`);
  }
  return problems;
}

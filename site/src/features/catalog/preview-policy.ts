/**
 * Components whose live example acts on its own the moment it renders: it opens a modal, takes focus or scrolls the
 * page. A reader who asked for the page can live with one preview doing that, but previews mounted unprompted (card
 * thumbnails, example blocks) must not: thumbnails show the description instead, and example blocks wait for a click.
 * One list for both, checked by an e2e test that opens every component page.
 */
export const ACTS_ON_MOUNT: ReadonlySet<string> = new Set([
  'attachment-preview', // renders an already-open file-preview modal that portals to <body> and locks page scroll
  'editable-title', // an example autofocuses its input and scrolls the page to it
]);

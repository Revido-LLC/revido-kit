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

/** Per-component overrides the registry can carry; when a field is absent the maintained set above decides. */
export interface PreviewPolicy {
  /** The preview opens a dialog, takes focus or scrolls as soon as it mounts. */
  actsOnMount?: boolean;
}

/** Whether a preview must wait for a click before it mounts: registry metadata first, then the maintained set. */
export function actsOnMountPreview(slug: string, previewPolicy?: PreviewPolicy): boolean {
  return previewPolicy?.actsOnMount ?? ACTS_ON_MOUNT.has(slug);
}

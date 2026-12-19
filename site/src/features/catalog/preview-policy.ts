/**
 * Components whose live example acts on its own the moment it renders: it opens a modal, takes focus or scrolls the
 * page. A reader who asked for the page can live with one preview doing that, but previews mounted unprompted (card
 * thumbnails, example blocks) must not: thumbnails show the description instead, and example blocks wait for a click.
 * One list for both, checked by an e2e test that opens every component page.
 */
/**
 * Previews that size themselves to their container: full-width rows, headers, a slider's track. Inside a stage that is
 * only as wide as its content they collapse to a few pixels, so the stage gives them room. An e2e test scans every
 * stage and fails on any other preview that collapses, so this list cannot go stale unnoticed.
 */
export const FLUID_PREVIEWS: ReadonlySet<string> = new Set(['callout', 'conversation', 'page-header', 'record-row', 'resizable-group', 'review-row', 'slider', 'stat-group', 'steps']);

export const ACTS_ON_MOUNT: ReadonlySet<string> = new Set([
  'attachment-preview', // renders an already-open file-preview modal that portals to <body> and locks page scroll
  'editable-title', // an example autofocuses its input and scrolls the page to it
]);

/** Per-component overrides the registry can carry; when a field is absent the maintained sets above decide. */
export interface PreviewPolicy {
  /** The preview sizes itself to its container, so its stage should stretch. */
  fluid?: boolean;
  /** The preview opens a dialog, takes focus or scrolls as soon as it mounts. */
  actsOnMount?: boolean;
}

/** Whether a preview needs a full-width stage: registry metadata first, then the maintained set. */
export function isFluidPreview(slug: string, previewPolicy?: PreviewPolicy): boolean {
  return previewPolicy?.fluid ?? FLUID_PREVIEWS.has(slug);
}

/** Whether a preview must wait for a click before it mounts: registry metadata first, then the maintained set. */
export function actsOnMountPreview(slug: string, previewPolicy?: PreviewPolicy): boolean {
  return previewPolicy?.actsOnMount ?? ACTS_ON_MOUNT.has(slug);
}

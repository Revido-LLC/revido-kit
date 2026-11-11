import { readHtml, serializeHtml, TABLE_CELL_SEPARATOR, type HtmlReadOptions } from "./codec/html-reader";

export { TABLE_CELL_SEPARATOR };
/** What the profile allows a paste to keep. */
export type PasteStyleOptions = Omit<HtmlReadOptions, "maxDepth">;

// Deeper than any real document; beyond it the paste falls back to plain text instead of exhausting the stack.
const MAX_PASTE_DEPTH = 2_000;

/**
 * Normalize pasted HTML before the editor parses it, with the reader and rules the server's `fromHtml` uses
 * (`codec/html-reader.ts`): text style passed down to one canonical span per run, alignment passed to paragraphs, and
 * structure the profile cannot hold turned into paragraphs, rows and alt text. Throws a RangeError for nesting deeper
 * than 2,000 elements. Never touches a live document.
 */
export function normalizePastedHtml(html: string, options: PasteStyleOptions): string {
  return serializeHtml(readHtml(html, { ...options, maxDepth: MAX_PASTE_DEPTH }));
}

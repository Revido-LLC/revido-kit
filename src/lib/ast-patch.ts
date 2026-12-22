/**
 * A textual edit over a half-open range of a source string: `source[start, end)`
 * becomes `text`. Offsets refer to the ORIGINAL source, which is what lets a
 * caller collect edits in any order and apply them without re-parsing.
 */
export interface TextReplacement {
  start: number;
  end: number;
  text: string;
}

function invalidRange(source: string, replacement: TextReplacement, index: number): string | null {
  const { start, end } = replacement;
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return `Replacement ${index} has non-integer offsets [${start}, ${end})`;
  }
  if (start < 0 || end < start || end > source.length) {
    return `Replacement ${index} range [${start}, ${end}) is outside the source (length ${source.length})`;
  }
  return null;
}

/**
 * Applies every replacement to the original source. Replacements are sorted by
 * descending start offset, so an edit never shifts the offsets of an earlier
 * one. Overlapping ranges throw instead of silently dropping text; two
 * insertions at the same offset are ambiguous and throw too.
 */
export function applyReplacements(source: string, replacements: readonly TextReplacement[]): string {
  replacements.forEach((replacement, index) => {
    const problem = invalidRange(source, replacement, index);
    if (problem) throw new Error(problem);
  });

  const ordered = [...replacements].sort((a, b) => b.start - a.start || b.end - a.end);
  let result = source;
  let previous: TextReplacement | undefined;
  for (const replacement of ordered) {
    if (previous && (replacement.end > previous.start || replacement.start === previous.start)) {
      throw new Error(
        `Overlapping replacements: [${replacement.start}, ${replacement.end}) overlaps [${previous.start}, ${previous.end})`,
      );
    }
    result = `${result.slice(0, replacement.start)}${replacement.text}${result.slice(replacement.end)}`;
    previous = replacement;
  }
  return result;
}

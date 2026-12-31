/** Which elements of a file follow the Kit. */

export interface ElementRange {
  start: number;
  end: number;
}

/** Findings that sit in the same element count once; one outside every element (a class list in a constant, an import) counts as one more place. */
export function flaggedPlaces(elements: readonly ElementRange[], offsets: readonly number[]): { places: number; flagged: number } {
  const flagged = new Set<number>();
  let outside = 0;
  for (const offset of offsets) {
    let innermost = -1;
    for (const [index, { start, end }] of elements.entries()) {
      if (offset < start || offset >= end) continue;
      if (innermost === -1 || end - start < elements[innermost]!.end - elements[innermost]!.start) innermost = index;
    }
    if (innermost === -1) outside += 1;
    else flagged.add(innermost);
  }
  return { places: elements.length + outside, flagged: flagged.size + outside };
}

/** 0 to 100, rounded down: 100 means nothing is left. */
export const scoreOf = (places: number, flagged: number): number => (places === 0 ? 100 : Math.floor(((places - flagged) / places) * 100));

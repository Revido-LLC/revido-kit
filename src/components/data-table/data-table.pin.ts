// No "use client": pure geometry shared by DataTable and its tests.

/** A visible column, in DOM order, with its measured width and where (if anywhere) it is pinned. */
export interface PinColumn {
  id: string;
  /** Measured width in CSS pixels. */
  width: number;
  pin?: "start" | "end";
}

export interface PinPlacement {
  side: "start" | "end";
  /** Distance from the inline edge of the scroll area: the widths of the pinned columns outside this one. */
  offset: number;
  /** The innermost pinned column of its side: the one that carries the edge shadow. */
  edge: boolean;
}

/**
 * Cumulative offsets of pinned columns. Start-pinned columns stack from the inline start in DOM order; end-pinned columns
 * stack from the inline end, last column at 0. Columns that are not visible (hidden by `columnHideBelow`) are simply not
 * passed in, so they take no part in the offsets. Offsets are logical: apply them as `inset-inline-start` / `-end` and
 * they mirror in right-to-left pages.
 */
export function pinPlacements(columns: readonly PinColumn[]): Record<string, PinPlacement> {
  const result: Record<string, PinPlacement> = {};
  let used = 0;
  let lastStart: string | undefined;
  for (const column of columns) {
    if (column.pin !== "start") continue;
    result[column.id] = { side: "start", offset: used, edge: false };
    used += column.width;
    lastStart = column.id;
  }
  if (lastStart) result[lastStart]!.edge = true;
  used = 0;
  let firstEnd: string | undefined;
  for (let index = columns.length - 1; index >= 0; index--) {
    const column = columns[index]!;
    if (column.pin !== "end") continue;
    result[column.id] = { side: "end", offset: used, edge: false };
    used += column.width;
    firstEnd = column.id;
  }
  if (firstEnd) result[firstEnd]!.edge = true;
  return result;
}

/** Total width taken by the pinned columns on each side. */
export function pinnedTotals(columns: readonly PinColumn[]): { start: number; end: number } {
  return columns.reduce((totals, column) => {
    if (column.pin) totals[column.pin] += column.width;
    return totals;
  }, { start: 0, end: 0 });
}

/**
 * Which edges have content scrolled under a pinned column. `scrollLeft` is negative in right-to-left pages in the
 * standard model (and positive in older engines), so only its magnitude counts: "start" means scrolled away from the
 * inline start, "end" means more content remains toward the inline end.
 */
export function scrollEdges(metrics: { scrollLeft: number; scrollWidth: number; clientWidth: number }, tolerance = 1): { start: boolean; end: boolean } {
  const scrolled = Math.abs(metrics.scrollLeft);
  const max = Math.max(0, metrics.scrollWidth - metrics.clientWidth);
  return { start: scrolled > tolerance, end: max - scrolled > tolerance };
}

/** Pinned columns may take at most this share of the scroll area before the table warns (development only). */
export const PINNED_SHARE_LIMIT = 0.6;

export function pinnedShareExceeded(totals: { start: number; end: number }, containerWidth: number): boolean {
  return containerWidth > 0 && totals.start + totals.end > containerWidth * PINNED_SHARE_LIMIT;
}

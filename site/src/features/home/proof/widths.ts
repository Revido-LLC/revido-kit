/** Space between the window and its handle. */
export const GAP = 24;
/** What stays free behind the handle, so that it is never cut off. */
export const REST = 16;
export const MIN_WIDTH = 320;
/** As far as the slider on a small screen goes: the width where all parts stand side by side. */
export const SLIDER_MAX = 1200;
export type Device = 'phone' | 'tablet' | 'desktop';
export const WIDTHS = {phone: 390, tablet: 820} as const;
export const deviceAt = (width: number): Device => width < 600 ? 'phone' : width < 1000 ? 'tablet' : 'desktop';

/** What changes, and below which width: the breakpoints of `InvoicesApp`, and the 32rem of `DataTable` with the phone padding and the edges of the page. */
export const CHANGES = [
  {below: 1152, text: 'Details open on their own'},
  {below: 896, text: 'Navigation folds into a menu'},
  {below: 672, text: 'Filters share one button'},
  {below: 546, text: 'The table becomes a list'},
] as const;
export const changesAt = (width: number): string[] => {
  const changes = CHANGES.filter(({below}) => width < below).map(({text}) => text);
  return changes.length ? changes : ['Navigation, table and details side by side'];
};

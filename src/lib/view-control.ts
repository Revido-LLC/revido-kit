import { cn } from "./cn";

/**
 * Shared look for list view controls (FilterButton, SortMenu, DisplayOptions),
 * all `outline` buttons: bordered like the search field beside them, and
 * cobalt-tinted (fill + border) while the view differs from its default, so
 * "is anything applied?" is answerable at a glance.
 * @internal
 */
export const viewControlClass = (isActive: boolean) =>
  cn(
    isActive &&
      "border-primary/30 bg-primary-subtle text-primary-text hover:bg-primary-subtle hover:text-primary-text [&_svg]:text-primary-text",
  );

/** Structural equality for small view-state objects (defaults vs current). @internal */
export const sameView = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

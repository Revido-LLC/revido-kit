import { chipSurface } from "./chip-styles";
import { cn } from "./cn";

/**
 * Shared look for list view controls (FilterButton, SortMenu, DisplayOptions),
 * all `outline` buttons: bordered like the search field beside them, and
 * brand-tinted like a filter that is on (fill + border) while the view differs from its default, so
 * "is anything applied?" is answerable at a glance.
 * @internal
 */
export const viewControlClass = (isActive: boolean) =>
  cn(
    isActive && [chipSurface.selected, "hover:bg-badge-primary hover:text-primary-text [&_svg]:text-primary-text"],
  );

/** Structural equality for small view-state objects (defaults vs current). @internal */
export const sameView = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

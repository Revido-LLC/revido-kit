import {useLayoutEffect, type RefObject} from 'react';

/** Puts the focus on a place that is no control, so the next Tab goes on from there. */
export function focusPlace(place: HTMLElement) {
  const isOurs = !place.hasAttribute('tabindex');
  if (isOurs) place.tabIndex = -1;
  place.focus({preventScroll: true});
  if (!isOurs) return;
  // Something hidden takes no focus, and then it keeps nothing of this.
  if (document.activeElement !== place) place.removeAttribute('tabindex');
  // React can give it a `tabindex` of its own meanwhile, and that one stays.
  else place.addEventListener('blur', () => {if (place.getAttribute('tabindex') === '-1') place.removeAttribute('tabindex');}, {once: true});
}

/**
 * A message with a button goes away once the thing it is about is there, and the focus would fall to the top of the page
 * with it. When the focus is in `box` at that moment, it goes `to` the first of these that is on the page and takes it.
 */
export function useGivesFocusTo(box: RefObject<HTMLElement | null>, to: (box: HTMLElement) => (Element | null | undefined)[]) {
  useLayoutEffect(() => {
    const element = box.current;
    // Runs while the box is still in the page, so the focus is never nowhere.
    return () => {
      if (!element?.contains(document.activeElement)) return;
      for (const place of to(element)) {
        if (!(place instanceof HTMLElement) || !place.isConnected) continue;
        focusPlace(place);
        if (document.activeElement === place) return;
      }
    };
    // `to` is not in the list: where it goes is known from the start, and a new function is not a new place.
  }, [box]);
}

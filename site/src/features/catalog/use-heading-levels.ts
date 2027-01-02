import {useEffect, type RefObject} from 'react';

const HEADINGS = 'h1,h2,h3,h4,h5,h6';

/**
 * The level of each heading when they all stand under one of `under`: the order between them stays, without a step left
 * out. `levels` are the ones they have by themselves.
 */
export function levelsUnder(under: number, levels: readonly number[]): number[] {
  const open: number[] = [];
  return levels.map(level => {
    while (open.length > 0 && open.at(-1)! >= level) open.pop();
    open.push(level);
    return Math.min(6, under + open.length);
  });
}

/**
 * A live example brings the headings of a page of its own, which would stand between the chapters of this page for
 * somebody who goes from heading to heading. They stay headings, one level below the example they belong to. What
 * somebody writes in an editor is left alone: it is their text, and the editor draws it again when anything touches it.
 */
export function useHeadingLevels(box: RefObject<HTMLElement | null>, under: number, /** Changes when `box` is another element. */ version: unknown) {
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const put = () => {
      const headings = [...element.querySelectorAll(HEADINGS)].filter(heading => !heading.closest('[contenteditable]'));
      const levels = levelsUnder(under, headings.map(({localName}) => Number(localName[1])));
      headings.forEach((heading, index) => {
        const level = String(levels[index]);
        if (heading.getAttribute('aria-level') !== level) heading.setAttribute('aria-level', level);
      });
    };
    put();
    const observer = new MutationObserver(put);
    observer.observe(element, {childList: true, subtree: true});
    return () => observer.disconnect();
  }, [box, under, version]);
}

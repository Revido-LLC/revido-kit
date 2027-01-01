import {useCallback, type RefCallback} from 'react';

/** A preview that is only a little too broad gets smaller, down to this. Anything broader keeps its real size and is cut. */
const SMALLEST = .8;

export interface Size {width: number; height: number}

/** How much a preview shrinks for the last bit of room, and where it still runs off its tile. */
export function fitPreview(preview: Size, room: Size): {scale: number; isTall: boolean; isBroad: boolean} {
  if (!preview.width || !preview.height) return {scale: 1, isTall: false, isBroad: false};
  const fitting = room.width / preview.width;
  const scale = fitting >= 1 || fitting < SMALLEST ? 1 : fitting;
  return {scale, isTall: preview.height * scale > room.height + 1, isBroad: preview.width * scale > room.width + 1};
}

/**
 * The small tiles of a phone show a preview at its real size: whole where it fits, or else the part where reading
 * starts, with the rest running off the edges. The stylesheet says where that happens, with `--gallery-fit: 1` on the
 * stage; everywhere else a preview has the room it needs.
 */
export function useGalleryFit(): RefCallback<HTMLDivElement> {
  return useCallback(picture => {
    const stage = picture?.parentElement;
    const preview = picture?.querySelector<HTMLElement>('.preview-stage');
    if (!stage || !preview || typeof ResizeObserver === 'undefined') return;
    const fit = () => {
      const style = getComputedStyle(stage);
      const isSmall = style.getPropertyValue('--gallery-fit').trim() === '1';
      const {scale, isTall, isBroad} = isSmall ? fitPreview({width: Math.max(preview.scrollWidth, preview.offsetWidth), height: preview.offsetHeight}, {
        width: stage.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd),
        height: stage.clientHeight - parseFloat(style.paddingBlockStart) - parseFloat(style.paddingBlockEnd),
      }) : {scale: 1, isTall: false, isBroad: false};
      if (isSmall) stage.style.setProperty('--fit', scale.toFixed(3));
      else stage.style.removeProperty('--fit');
      stage.toggleAttribute('data-tall', isTall);
      stage.toggleAttribute('data-broad', isBroad);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);
}

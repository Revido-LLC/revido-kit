import {useCallback, type RefCallback} from 'react';

/** Smaller than this nobody can tell what a preview is, so a tall one fills the width and runs off the lower edge. */
const SMALLEST = .46;

export interface Size {width: number; height: number}

/** How much a preview shrinks to stand in its tile whole, and whether it still runs off the lower edge. */
export function fitPreview(preview: Size, room: Size): {scale: number; isCropped: boolean} {
  if (!preview.width || !preview.height) return {scale: 1, isCropped: false};
  const wide = Math.min(1, room.width / preview.width);
  const high = room.height / preview.height;
  const scale = high < SMALLEST ? wide : Math.min(wide, high);
  return {scale, isCropped: preview.height * scale > room.height + 1};
}

/**
 * The small tiles of a phone show the whole preview, drawn at its usual size and then made smaller. The stylesheet says
 * where that happens, with `--gallery-fit: 1` on the stage; everywhere else a preview keeps its real size.
 */
export function useGalleryFit(): RefCallback<HTMLDivElement> {
  return useCallback(picture => {
    const stage = picture?.parentElement;
    const preview = picture?.querySelector<HTMLElement>('.preview-stage');
    if (!stage || !preview || typeof ResizeObserver === 'undefined') return;
    const fit = () => {
      const style = getComputedStyle(stage);
      if (style.getPropertyValue('--gallery-fit').trim() !== '1') {
        stage.style.removeProperty('--fit');
        delete stage.dataset.tall;
        return;
      }
      const room = {
        width: stage.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd),
        height: stage.clientHeight - parseFloat(style.paddingBlockStart) - parseFloat(style.paddingBlockEnd),
      };
      const {scale, isCropped} = fitPreview({width: preview.offsetWidth, height: preview.offsetHeight}, room);
      stage.style.setProperty('--fit', scale.toFixed(3));
      if (isCropped) stage.dataset.tall = 'true';
      else delete stage.dataset.tall;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);
}

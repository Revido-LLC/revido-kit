/**
 * Runs in the page. Lists every preview that has lost its room, in two ways:
 * text squeezed to under about three characters a line, and a component narrower than its own contents need.
 */
export function scanStages(): string[] {
  const problems = new Set<string>();
  for (const stage of document.querySelectorAll<HTMLElement>('.preview-stage')) {
    if (!stage.getClientRects().length) continue;
    const where = stage.closest('[data-example-block]')?.getAttribute('aria-label')
      ?? stage.closest('[data-thumbnail]')?.parentElement?.querySelector('strong')?.textContent
      ?? (stage.closest('.playground-canvas') ? 'playground' : 'live preview');
    const words = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT);
    for (let node = words.nextNode(); node; node = words.nextNode()) {
      const text = node.textContent?.trim() ?? '';
      const element = node.parentElement;
      if (text.length < 4 || !element || element.closest('.sr-only, svg, option')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter(rect => rect.width > 0);
      const lines = new Set(rects.map(rect => Math.round(rect.top))).size;
      // A thumbnail is scaled down, so compare layout sizes rather than what is painted.
      const scale = stage.offsetWidth ? stage.getBoundingClientRect().width / stage.offsetWidth : 1;
      const widest = Math.max(0, ...rects.map(rect => rect.width)) / scale;
      if (lines >= 3 && widest < Number.parseFloat(getComputedStyle(element).fontSize) * 1.8) problems.add(`${where}: "${text.slice(0, 40)}" is squeezed to ${Math.round(widest)}px over ${lines} lines`);
    }
    // A component that measures its container reports no width of its own, so any that is left almost none has collapsed.
    for (const element of stage.querySelectorAll<HTMLElement>('[class*="@container"]')) {
      // The axis of a chart is as wide as its bars, beside the names and the totals: its figures have to fit, whatever that is.
      if (element.querySelector(':scope > [data-slot$="-axis"]')) {
        if (element.offsetHeight > 0 && element.scrollWidth > element.clientWidth + 1) problems.add(`${where}: the figures of a chart's axis need ${element.scrollWidth}px and have ${element.clientWidth}px`);
        continue;
      }
      if (element.offsetHeight > 0 && element.offsetWidth < 120) problems.add(`${where}: a container-sized component is only ${element.offsetWidth}px wide`);
    }
  }
  return [...problems];
}

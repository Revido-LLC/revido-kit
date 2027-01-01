interface Line {saveData?: boolean; effectiveType?: string}

/** False for people who pay for every byte or wait long for it: they get only what they ask for. */
export function canLoadAhead(line: Line | undefined = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & {connection?: Line}).connection): boolean {
  return !line?.saveData && !/2g|3g/.test(line?.effectiveType ?? '');
}

/** Does `work` once the page has loaded and the browser has nothing better to do. Not on a slow or metered line. */
export function atRest(work: () => void): () => void {
  if (!canLoadAhead()) return () => undefined;
  let idle = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = () => {
    // Safari has no idle callback.
    if (typeof requestIdleCallback === 'undefined') timer = setTimeout(work, 1200);
    else idle = requestIdleCallback(work, {timeout: 4000});
  };
  if (document.readyState === 'complete') wait();
  else window.addEventListener('load', wait, {once: true});
  return () => {
    window.removeEventListener('load', wait);
    clearTimeout(timer);
    if (idle) cancelIdleCallback(idle);
  };
}

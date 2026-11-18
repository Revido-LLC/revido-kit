import {useCallback, useEffect, useRef, useState, type RefCallback} from 'react';

/**
 * True once the element has come within `rootMargin` of the viewport, and stays true.
 * Used to mount expensive previews only for the cards the reader is near. Without
 * IntersectionObserver (old browsers, some test runners) it reports true so nothing stays blank.
 */
export function useInView<T extends Element>(options: {rootMargin?: string} = {}): [ref: RefCallback<T>, inView: boolean] {
  const rootMargin = options.rootMargin ?? '200px';
  const [inView, setInView] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  const ref = useCallback<RefCallback<T>>(node => {
    observer.current?.disconnect();
    observer.current = null;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setInView(true);
        io.disconnect();
      }
    }, {rootMargin});
    io.observe(node);
    observer.current = io;
  }, [rootMargin]);

  useEffect(() => () => observer.current?.disconnect(), []);
  return [ref, inView];
}

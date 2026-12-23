'use client';
import {useEffect, useRef, useState, type RefObject} from 'react';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]';

/**
 * Lets a keyboard reach content that overflows its box. The box joins the tab order only while it scrolls and holds
 * nothing focusable, so short samples and interactive previews add no extra tab stop. Pass `content` when it is text:
 * a rewritten sample can become wider without any box changing size, which no observer reports.
 */
export function useScrollRegion<T extends HTMLElement>(label: string, content?: string): {ref: RefObject<T | null>; tabIndex?: 0; role?: 'region'; 'aria-label'?: string} {
  const ref = useRef<T>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const measure = () => setScrolls((element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight) && !element.querySelector(FOCUSABLE));
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    // The content can widen without the box changing size when a preview or font loads late.
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    return () => observer.disconnect();
  }, [content]);
  return scrolls ? {ref, tabIndex: 0, role: 'region', 'aria-label': label} : {ref};
}

"use client";

import { useRef, useState, type RefObject } from "react";
import { useResizeObserver } from "./use-resize-observer";

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]';

/**
 * Lets a keyboard scroll a box sideways. The box is a Tab stop only while its
 * content is wider than it and holds nothing focusable, so a box that fits adds no extra stop.
 */
export function useScrollStop<T extends HTMLElement>(label: string): { ref: RefObject<T | null>; tabIndex?: 0; role?: "group"; "aria-label"?: string } {
  const ref = useRef<T>(null);
  const [scrolls, setScrolls] = useState(false);
  useResizeObserver(ref, (element) => setScrolls(element.scrollWidth > element.clientWidth + 1 && !element.querySelector(FOCUSABLE)), [], { also: (element) => element.children });
  return scrolls ? { ref, tabIndex: 0, role: "group", "aria-label": label } : { ref };
}

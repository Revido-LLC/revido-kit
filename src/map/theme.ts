"use client";

import { useState, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "../lib/use-isomorphic-layout-effect";

export type ColorScheme = "light" | "dark";

function readScheme(element: Element): ColorScheme {
  const scheme = getComputedStyle(element).colorScheme;
  return scheme ? scheme === "dark" ? "dark" : "light" : element.closest(".dark") ? "dark" : "light";
}

/** Light or dark as the tokens around an element have it, whether from `.dark` or a KitThemeScope. Null until mounted. */
export function useColorScheme(ref: RefObject<Element | null>): ColorScheme | null {
  const [scheme, setScheme] = useState<ColorScheme | null>(null);
  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setScheme(readScheme(element));
    update();
    const observer = new MutationObserver(update);
    for (let node: Element | null = element; node; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ["class", "style"] });
    }
    return () => observer.disconnect();
  }, [ref]);
  return scheme;
}

/**
 * A token's colour as `rgb()`. Google draws lines and backgrounds itself and does not read CSS variables or `oklch()`,
 * so one canvas pixel does the conversion.
 */
export function tokenColor(element: Element, token: `--${string}`): string {
  const value = getComputedStyle(element).getPropertyValue(token).trim();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !value) return value;
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${red}, ${green}, ${blue})`;
}

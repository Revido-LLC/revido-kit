"use client";

import { LucideProvider } from "lucide-react";
import type { ReactNode } from "react";
import { I18nProvider, RouterProvider } from "react-aria-components";

export interface KitProviderProps {
  children: ReactNode;
  /**
   * Client-side navigation for every Kit link and `href` button.
   * Framework-agnostic: pass your router's push (Next: use NextKitProvider).
   */
  navigate?: (href: string) => void;
  /** Turns router hrefs into real hrefs (e.g. a basePath). */
  useHref?: (href: string) => string;
  /** BCP 47 locale for dates, numbers and calendars (e.g. "nl-NL"). Defaults to the browser locale. */
  locale?: string;
}

/**
 * Root provider for Revido Kit. Wrap the app once.
 * Lucide defaults to 16px with a non-scaling 1.5px stroke; explicit icon
 * props and CSS size classes still win. Theming is pure CSS (tokens + `.dark`).
 */
export function KitProvider({ children, navigate, useHref, locale }: KitProviderProps) {
  let tree = children;
  if (navigate) {
    tree = (
      <RouterProvider navigate={navigate} useHref={useHref}>
        {tree}
      </RouterProvider>
    );
  }
  if (locale) tree = <I18nProvider locale={locale}>{tree}</I18nProvider>;
  // Non-scaling strokes stay crisp when existing size-* classes resize the SVG.
  return <LucideProvider size={16} strokeWidth={1.5} nonScalingStroke>{tree}</LucideProvider>;
}

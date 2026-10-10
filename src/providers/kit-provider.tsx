"use client";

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
 * Theming is pure CSS (tokens + `.dark`), so it needs no provider.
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
  return <>{tree}</>;
}

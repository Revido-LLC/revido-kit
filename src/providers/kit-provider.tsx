"use client";

import { KitMessagesProvider } from "./kit-messages";
import type { KitMessages } from "../lib/messages";
import { LucideProvider } from "lucide-react";
import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { I18nProvider, RouterProvider } from "react-aria-components";
import { OverlayOutletProvider } from "./overlay-outlet";

const loadMotionFeatures = () => import("./motion-features").then((mod) => mod.default);

export interface KitProviderProps {
  /** The app. */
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
  /** Kit-owned visible and accessible copy; partial catalogs retain English defaults. */
  messages?: KitMessages;
  /**
   * Sets up motion: `LazyMotion` with lazily loaded features, and
   * `MotionConfig reducedMotion="user"`. Sheet, Peek, Calendar and Disclosure
   * animate with motion's `m` components, which only move inside LazyMotion;
   * without it a Sheet stays off-screen. Default `true`. Pass `false` only when
   * the app already wraps the Kit in its own LazyMotion (the Revido ERP does).
   */
  motion?: boolean;
}

/**
 * Root provider for Revido Kit. Wrap the app once.
 * Lucide defaults to 16px with a non-scaling 1.5px stroke; explicit icon
 * props and CSS size classes still win. Theming is pure CSS (tokens + `.dark`).
 * Also provides motion for the Kit's animated components (see `motion`) and the place `useConfirm` opens its dialog.
 */
export function KitProvider({ children, navigate, useHref, locale, messages, motion = true }: KitProviderProps) {
  let tree = <KitMessagesProvider messages={messages}><OverlayOutletProvider>{children}</OverlayOutletProvider></KitMessagesProvider>;
  if (motion) {
    tree = (
      <LazyMotion features={loadMotionFeatures}>
        <MotionConfig reducedMotion="user">{tree}</MotionConfig>
      </LazyMotion>
    );
  }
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

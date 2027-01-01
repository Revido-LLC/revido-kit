"use client";

import { useCallback, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { UNSAFE_PortalProvider, useUNSAFE_PortalContext } from "react-aria/PortalProvider";
import { cn } from "../lib/cn";
import { useModalPortalContainer } from "../lib/overlay";
import { ViewportScopeContext } from "../lib/viewport-scope";
import { CATEGORY_COUNT, categoryColors } from "../tokens/categories";
import { AVATAR_COLORS, avatarShades } from "../tokens/avatar-colors";
import { clampToSrgb } from "../tokens/color";
import { COMPOSER_SHADOW } from "../tokens/composer-shadow";
import type { KitThemeSnapshot } from "../tokens/theme-snapshot";

export interface KitThemeScopeProps {
  /** Portable theme variables and display mode for this region. */
  theme: KitThemeSnapshot;
  /** Contents that use the scoped theme, including controls that open overlays. */
  children: ReactNode;
  className?: string;
}

/** Variables that came later and follow an older one, so conversations and labels keep the look they had. */
const FOLLOWING: KitThemeSnapshot["variables"] = {
  "--background-brand": "var(--badge-primary)", "--radius-bubble": "var(--radius-dialog)", "--radius-composer": "calc(var(--radius-dialog) * 1.8)",
  "--chat": "var(--background-canvas)", "--chat-incoming": "var(--background-raised)", "--chat-outgoing": "var(--primary-subtle)",
  "--chat-outgoing-foreground": "var(--foreground)", "--chat-outgoing-secondary": "var(--foreground-secondary)", "--chat-outgoing-accent": "var(--primary-text)", "--chat-outgoing-well": "var(--background-hover)",
  "--chat-success": "var(--success-subtle)", "--chat-success-foreground": "var(--foreground)", "--chat-success-secondary": "var(--foreground-secondary)", "--chat-success-accent": "var(--primary-text)", "--chat-success-well": "var(--background-hover)",
  "--shadow-bubble": "0 0 #0000",
  "--chat-incoming-border": "var(--border-subtle)", "--chat-outgoing-border": "color-mix(in oklab, var(--primary) 15%, transparent)",
  "--sidebar-marker": "0rem", "--label-case": "uppercase", "--label-tracking": "0.025em",
};

/** Snapshots saved before these variables existed keep their own look instead of taking it from the page around them. */
function withLaterVariables({ mode, variables }: KitThemeSnapshot): KitThemeSnapshot["variables"] {
  const primary = variables["--primary"];
  if (!primary) return variables;
  const [hover, active] = mode === "dark" ? [80, 100] : [45, 75];
  const tint = (percent: number) => `color-mix(in oklab, ${primary} ${percent}%, transparent)`;
  const page = variables["--background"];
  const categories = Object.fromEntries(Array.from({ length: CATEGORY_COUNT }, (_, index) => {
    const { text, dot, tint: [color, percent] } = categoryColors(index, mode);
    const name = `--category-${index + 1}` as const;
    return [[name, clampToSrgb(text)], [`${name}-dot`, variables[name] ?? clampToSrgb(dot)], ...(page ? [[`--badge-category-${index + 1}`, `color-mix(in srgb, ${color} ${percent}%, ${page})`]] : [])];
  }).flat());
  const initials = Object.fromEntries(AVATAR_COLORS.flatMap((name) => {
    const { start, end, text } = avatarShades(name, mode);
    return [[`--avatar-${name}`, start], [`--avatar-${name}-end`, end], [`--avatar-${name}-foreground`, text]].map(([key, shade]) => [key, clampToSrgb(shade!)]);
  }));
  const flat = "0 0 #0000";
  return {
    ...categories, ...initials, "--avatar-tint": "0%",
    "--frame-inset": "0rem", "--radius-frame": "0rem", "--shadow-frame": flat, "--shadow-button": flat, "--shadow-control": flat, "--shadow-sidebar-accent": flat, "--shadow-track": flat, "--shadow-composer": COMPOSER_SHADOW[mode],
    "--sidebar-accent-icon": variables["--sidebar-accent-foreground"],
    "--input-hover": tint(hover), "--input-active": tint(active), "--radius-button": "9999px", "--radius-badge": "9999px",
    ...FOLLOWING, ...variables,
  };
}

/**
 * Scope a theme, with its font, to a subtree and its overlays. The overlay host escapes
 * clipping containers and stays inside an existing modal boundary.
 * The font needs the Kit's stylesheet on the page (`@revido/kit/css` or `@revido/kit/css/base.css`); the app loads its files itself.
 */
export function KitThemeScope({ theme, children, className }: KitThemeScopeProps) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const viewport = useContext(ViewportScopeContext);
  const [viewportHost, setViewportHost] = useState<HTMLElement | null>(null);
  // Layers that stay in a KitViewportScope around this theme get the theme there.
  const themedViewport = useMemo(() => viewport && { ...viewport, host: viewportHost }, [viewport, viewportHost]);
  const { getContainer: parentPortal } = useUNSAFE_PortalContext();
  const modal = useModalPortalContainer();
  const getContainer = useCallback(() => host, [host]);
  useEffect(() => setMounted(true), []);
  const style = { ...withLaterVariables(theme), colorScheme: theme.mode } as CSSProperties;
  const dark = theme.mode === "dark" ? "dark" : undefined;

  return (
    <UNSAFE_PortalProvider getContainer={getContainer}>
      <div data-slot="kit-theme-scope" data-theme={theme.mode} className={cn(dark, className)} style={style}>
        <ViewportScopeContext.Provider value={themedViewport}>{children}</ViewportScopeContext.Provider>
      </div>
      {viewport?.host && createPortal(<div data-slot="kit-theme-portals" data-theme={theme.mode} ref={setViewportHost} className={dark} style={style} />, viewport.host)}
      {mounted && createPortal(
        <div data-slot="kit-theme-portals" data-theme={theme.mode} ref={setHost} className={dark} style={style} />,
        modal ?? parentPortal?.() ?? document.body,
      )}
    </UNSAFE_PortalProvider>
  );
}

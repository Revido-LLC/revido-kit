"use client";

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { UNSAFE_PortalProvider, useUNSAFE_PortalContext } from "react-aria/PortalProvider";
import { cn } from "../lib/cn";
import { useModalPortalContainer } from "../lib/overlay";
import { CATEGORY_COUNT, categoryColors } from "../tokens/categories";
import type { KitThemeSnapshot } from "../tokens/theme-snapshot";

export interface KitThemeScopeProps {
  /** Portable theme variables and display mode for this region. */
  theme: KitThemeSnapshot;
  /** Contents that use the scoped theme, including controls that open overlays. */
  children: ReactNode;
  className?: string;
}

/** Snapshots saved before these variables existed keep their own look instead of taking it from the page around them. */
function withLaterVariables({ mode, variables }: KitThemeSnapshot): KitThemeSnapshot["variables"] {
  const primary = variables["--primary"];
  if (!primary) return variables;
  const [hover, active] = mode === "dark" ? [80, 100] : [45, 75];
  const tint = (percent: number) => `color-mix(in oklab, ${primary} ${percent}%, transparent)`;
  const same = { "--radius-bubble": "--radius-dialog", "--chat": "--background-canvas", "--chat-incoming": "--background-raised", "--chat-outgoing": "--primary-subtle", "--chat-incoming-border": "--border-subtle", "--background-brand": "--badge-primary" } as const;
  const parts = Object.fromEntries(Object.entries(same).flatMap(([name, source]) => variables[source] ? [[name, variables[source]]] : []));
  const page = variables["--background"];
  const categories = Object.fromEntries(Array.from({ length: CATEGORY_COUNT }, (_, index) => {
    const { text, dot, tint: [color, percent] } = categoryColors(index, mode);
    const name = `--category-${index + 1}` as const;
    return [[name, text], [`${name}-dot`, variables[name] ?? dot], ...(page ? [[`--badge-category-${index + 1}`, `color-mix(in srgb, ${color} ${percent}%, ${page})`]] : [])];
  }).flat());
  return {
    ...categories,
    "--input-hover": tint(hover), "--input-active": tint(active), "--radius-button": "9999px", "--radius-badge": "9999px",
    "--chat-outgoing-border": `color-mix(in oklab, ${primary} 15%, transparent)`, "--sidebar-marker": "0rem", "--label-case": "uppercase", "--label-tracking": "0.025em",
    ...parts, ...variables,
  };
}

/**
 * Scope a theme to a subtree and its overlays. The overlay host escapes
 * clipping containers and stays inside an existing modal boundary.
 */
export function KitThemeScope({ theme, children, className }: KitThemeScopeProps) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const { getContainer: parentPortal } = useUNSAFE_PortalContext();
  const modal = useModalPortalContainer();
  const getContainer = useCallback(() => host, [host]);
  useEffect(() => setMounted(true), []);
  const style = { ...withLaterVariables(theme), colorScheme: theme.mode } as CSSProperties;
  const dark = theme.mode === "dark" ? "dark" : undefined;

  return (
    <UNSAFE_PortalProvider getContainer={getContainer}>
      <div data-slot="kit-theme-scope" data-theme={theme.mode} className={cn(dark, className)} style={style}>
        {children}
      </div>
      {mounted && createPortal(
        <div data-slot="kit-theme-portals" data-theme={theme.mode} ref={setHost} className={dark} style={style} />,
        modal ?? parentPortal?.() ?? document.body,
      )}
    </UNSAFE_PortalProvider>
  );
}

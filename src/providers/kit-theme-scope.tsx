"use client";

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { UNSAFE_PortalProvider, useUNSAFE_PortalContext } from "react-aria/PortalProvider";
import { cn } from "../lib/cn";
import { useModalPortalContainer } from "../lib/overlay";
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
  const same = {
    "--radius-bubble": "--radius-dialog", "--chat": "--background-canvas", "--chat-incoming": "--background-raised", "--chat-incoming-border": "--border-subtle", "--background-brand": "--badge-primary",
    "--chat-outgoing": "--primary-subtle", "--chat-outgoing-foreground": "--foreground", "--chat-outgoing-secondary": "--foreground-secondary", "--chat-outgoing-accent": "--primary-text", "--chat-outgoing-well": "--background-hover",
    "--chat-success": "--success-subtle", "--chat-success-foreground": "--foreground", "--chat-success-secondary": "--foreground-secondary", "--chat-success-accent": "--primary-text", "--chat-success-well": "--background-hover",
  } as const;
  const parts = Object.fromEntries(Object.entries(same).flatMap(([name, source]) => variables[source] ? [[name, variables[source]]] : []));
  return {
    "--input-hover": tint(hover), "--input-active": tint(active), "--radius-button": "9999px", "--radius-badge": "9999px",
    "--chat-outgoing-border": `color-mix(in oklab, ${primary} 15%, transparent)`, "--shadow-bubble": "0 0 #0000", "--sidebar-marker": "0rem", "--label-case": "uppercase", "--label-tracking": "0.025em",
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

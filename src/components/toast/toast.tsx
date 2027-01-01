"use client";

import type { CSSProperties } from "react";
import { Toaster as Sonner, toast, type ToasterProps as SonnerProps } from "sonner";
import { cn } from "../../lib/cn";
import { touchTarget } from "../../lib/control-styles";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { allowToastStyles } from "./toast-style-nonce";

export { toast };

export type ToasterProps = SonnerProps;

/** Points sonner's own colour variables at Kit tokens (inline vars beat its theme CSS). */
const TOKEN_VARS = {
  "--normal-bg": "var(--popover)",
  "--normal-text": "var(--popover-foreground)",
  "--normal-border": "var(--border)",
  "--border-radius": "var(--radius-card)",
} as CSSProperties;

/** Sonner's own distances, further from the edge where a phone's notch or home bar is. */
const edge = (distance: string) => Object.fromEntries(["top", "right", "bottom", "left"].map((side) => [side, `max(${distance}, env(safe-area-inset-${side}, 0px))`]));
const DESKTOP_OFFSET = edge("24px");
const PHONE_OFFSET = edge("16px");

/** Shared Kit interaction states for sonner's own buttons (action, cancel, close). */
const toastButtonState = `${touchTarget} outline-none transition-[background-color,color,opacity] duration-(--duration-fast) ease-standard hover:bg-background-hover hover:text-foreground active:bg-background-active focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none`;

/**
 * Mount once near the app root; then call `toast("Saved")`,
 * `toast.success(…)`, `toast.error(…)` or `toast.promise(…)` from anywhere.
 * Bottom-center, popover surface, `z-toast`.
 *
 * Use for brief, non-blocking feedback about something the user just did —
 * ideally with an Undo action instead of a confirm dialog. Not for errors
 * that need action (inline error or `AlertDialog`) or persistent state
 * (banner / empty state).
 *
 * With a Content-Security-Policy without `unsafe-inline` its styles take the nonce of the page, from
 * `<meta property="csp-nonce" content="…">` or from a script that has one.
 */
export function Toaster({ className, style, toastOptions, position = "bottom-center", ...props }: ToasterProps) {
  useIsomorphicLayoutEffect(allowToastStyles, []);
  return (
    <Sonner
      position={position}
      gap={8}
      offset={DESKTOP_OFFSET}
      mobileOffset={PHONE_OFFSET}
      className={cn("z-toast!", className)}
      style={{ ...TOKEN_VARS, ...style }}
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast: "font-sans shadow-popover!",
          title: "text-body font-medium",
          description: "text-foreground-secondary!",
          success: "border-success/50! [&_[data-icon]]:text-success",
          error: "border-destructive/50! [&_[data-icon]]:text-destructive",
          warning: "border-warning/50! [&_[data-icon]]:text-warning",
          info: "border-primary/50! [&_[data-icon]]:text-primary-text",
          actionButton: `relative rounded-button font-medium ${toastButtonState}`,
          cancelButton: `relative rounded-button ${toastButtonState}`,
          closeButton: `rounded-control ${toastButtonState}`,
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  );
}

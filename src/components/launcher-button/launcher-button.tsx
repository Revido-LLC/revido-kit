"use client";

import type { ReactNode, Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cn } from "../../lib/cn";
import { KbdGroup } from "../kbd/kbd";

export interface LauncherButtonProps extends Omit<AriaButtonProps, "children" | "className" | "style"> {
  /** A 28px round mark at the start (an avatar or brand mark); the launcher insets it 6px on every side. */
  leading?: ReactNode;
  /** The prompt, e.g. "Ask Rev anything…". Also the accessible name unless `aria-label` is given. */
  title: string;
  /** One quiet line under the title naming what it covers, e.g. "Projects · clients · meetings · docs". */
  description?: string;
  /** Keyboard shortcut that opens the same thing, e.g. `"mod+j"` (platform-aware keycaps; hidden on touch). */
  shortcut?: string;
  /** Placement only (width, position); the launcher owns its padding, height and surface. */
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A floating pill that opens an assistant or composer: leading mark, a prompt with an
 * optional hint line, and its shortcut. It sits on the popover tier so it reads above page
 * content. Height comes from its content (28px mark + even 6px inset = the large control
 * height), so never set one. For a plain action use Button; for search use CommandTrigger.
 */
export function LauncherButton({ leading, title, description, shortcut, className, ref, ...props }: LauncherButtonProps) {
  return (
    <AriaButton
      ref={ref}
      data-slot="launcher-button"
      className={cn(
        "group/launcher flex min-w-0 cursor-pointer items-center gap-3 rounded-pill bg-popover inset-ring inset-ring-border p-1.5 pe-2.5 text-start text-foreground shadow-popover outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        "transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none",
        // Hover/press tints are translucent, so they're layered over the opaque popover fill rather than
        // replacing it; a floating launcher must never show the page through it.
        "bg-linear-to-b hover:from-background-hover hover:to-background-hover pressed:from-background-active pressed:to-background-active focus-visible:ring-3 focus-visible:ring-ring/35",
        !leading && "ps-4",
        className,
      )}
      {...props}
    >
      {leading ? (
        <span data-slot="launcher-button-leading" className="flex size-(--size-step-7) shrink-0 items-center justify-center overflow-visible rounded-full">
          {leading}
        </span>
      ) : null}
      <span data-slot="launcher-button-text" className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body leading-4 font-medium">{title}</span>
        {description ? <span className="truncate text-2xs leading-3 font-normal text-foreground-tertiary">{description}</span> : null}
      </span>
      {shortcut ? <KbdGroup shortcut={shortcut} aria-hidden className="pointer-coarse:hidden" /> : null}
    </AriaButton>
  );
}

"use client";
import { Search } from "lucide-react";
import { cn } from "../../lib/cn";
import { interactiveMotion, surfaceTier } from "../../lib/surface-styles";
import { Button, type ButtonProps } from "../button/button";

export interface CommandTriggerProps extends Omit<ButtonProps, "children"> {
  /** Accessible name for the command trigger; provide it when the control needs a clear label. */
  label: string;
  /** Keyboard shortcut displayed by command trigger; set it when the same action also has a registered shortcut. */
  shortcut?: string;
  /** Type-to-search while focused. The consumer opens its palette with this initial text. */
  onSearchText?: (text: string) => void;
}
/** Visible, keyboard-accessible front door to a command palette. It owns no search data or routing. */
export function CommandTrigger({ label, shortcut, onSearchText, onKeyDown, className, ...props }: CommandTriggerProps) {
  return <Button {...props} shape={props.shape ?? "control"} size={props.size ?? "lg"} variant="outline" data-slot="command-trigger" aria-haspopup="dialog" aria-label={props["aria-label"] ?? label}
    className={cn("min-w-0 justify-start gap-2 border-border-strong px-3 text-foreground-secondary", interactiveMotion, "hover:bg-background-hover active:bg-background-active", surfaceTier.control, className)}
    onKeyDown={event => {
      onKeyDown?.(event);
      if (!props.disabled && !props.loading && props["aria-disabled"] !== true && props["aria-disabled"] !== "true" && !event.defaultPrevented && onSearchText && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) { event.preventDefault(); onSearchText(event.key); }
    }}><Search aria-hidden className="size-(--size-step-4) shrink-0" /><span className="min-w-0 flex-1 truncate text-start">{label}</span>{shortcut ? <kbd aria-hidden className="hidden rounded-sm border border-border px-1 text-2xs text-foreground-tertiary sm:inline">{shortcut}</kbd> : null}</Button>;
}

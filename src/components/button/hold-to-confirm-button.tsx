"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { useCallback, useEffect, useId, useRef, type ReactNode } from "react";
import { type PressEvent } from "react-aria";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "./button";

export const DEFAULT_HOLD_DURATION_MS = 1200;

export interface HoldToConfirmButtonProps
  extends Omit<ButtonProps, "onPress" | "onPressStart" | "onPressEnd" | "asChild" | "href" | "onClick"> {
  /** Runs once the button has been held for `holdDurationMs`. */
  onConfirm: () => void;
  /**
   * How long the press must be held, in milliseconds.
   * @default 1200
   */
  holdDurationMs?: number;
  /**
   * Screen-reader instruction, linked with `aria-describedby`. Default:
   * "Press and hold for 1.2 seconds to confirm." Translate it when you localise.
   */
  holdHint?: string;
  /** Content rendered inside the hold to confirm button; provide it when composing its body or slots. */
  children?: ReactNode;
}

/** Fill colour per variant, readable under the label on top of the button's own background. */
const FILL: Record<string, string> = {
  primary: "bg-primary-foreground/25",
  default: "bg-primary-foreground/25",
  danger: "bg-destructive/25",
  destructive: "bg-destructive/25",
};

/** 1200 → "1.2". Internal to Kit (not re-exported from the package). */
export function formatSeconds(ms: number): string {
  return String(Math.round((ms / 1000) * 10) / 10);
}

/**
 * A button that only fires `onConfirm` after being pressed and held, with a
 * fill that grows across the button while you hold. Releasing early cancels.
 * Use it as the confirm action of a destructive, irreversible step (it is what
 * `AlertDialog confirmMode="hold"` renders); a normal click is never enough.
 *
 * Works with a mouse, touch, pen, and the keyboard (hold Space or Enter). Assistive
 * technology that can only "activate" a control (no separate down/up, e.g. a
 * screen reader's virtual click) confirms immediately, since holding is
 * impossible there. Not for routine actions (use `Button`) or undoable ones.
 */
export function HoldToConfirmButton({
  onConfirm,
  holdDurationMs = DEFAULT_HOLD_DURATION_MS,
  holdHint,
  variant,
  className,
  loading = false,
  disabled,
  children,
  "aria-describedby": describedBy,
  ...props
}: HoldToConfirmButtonProps) {
  const t = useKitMessages();
  const hintId = useId();
  const fillRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<number | null>(null);
  const confirmedRef = useRef(false);
  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const setFill = useCallback((progress: number, transition: string) => {
    const fill = fillRef.current;
    if (!fill) return;
    fill.style.transition = transition;
    fill.style.transform = `scaleX(${progress})`;
  }, []);

  const stopTimers = useCallback(() => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    if (frameRef.current !== null && typeof cancelAnimationFrame !== "undefined") cancelAnimationFrame(frameRef.current);
    timerRef.current = null;
    frameRef.current = null;
  }, []);

  const confirm = useCallback(() => {
    stopTimers();
    if (confirmedRef.current) return;
    confirmedRef.current = true;
    setFill(1, "none");
    onConfirmRef.current();
  }, [setFill, stopTimers]);

  const start = useCallback(
    (event: PressEvent) => {
      stopTimers();
      // A virtual click (screen reader, `element.click()`) has no hold: it is the activation itself.
      if (event.pointerType === "virtual") return confirm();
      confirmedRef.current = false;
      const startedAt = performance.now();
      timerRef.current = setTimeout(confirm, holdDurationMs);
      if (typeof requestAnimationFrame === "undefined") return;
      const tick = () => {
        setFill(Math.min(1, (performance.now() - startedAt) / holdDurationMs), "none");
        frameRef.current = requestAnimationFrame(tick);
      };
      tick();
    },
    [confirm, holdDurationMs, setFill, stopTimers],
  );

  const end = useCallback(() => {
    stopTimers();
    // After a completed hold the fill stays full until the action settles.
    if (confirmedRef.current) {
      confirmedRef.current = false;
      return;
    }
    setFill(0, "transform 150ms ease-out");
  }, [setFill, stopTimers]);

  // The action settled (loading ended) or the button was disabled mid-hold: reset.
  useEffect(() => {
    if (loading || disabled) {
      if (!confirmedRef.current) {
        stopTimers();
        setFill(0, "none");
      }
      return;
    }
    confirmedRef.current = false;
    setFill(0, "none");
  }, [loading, disabled, setFill, stopTimers]);

  useEffect(() => stopTimers, [stopTimers]);

  const hint = holdHint ?? t("Press and hold for {seconds} seconds to confirm.", { seconds: formatSeconds(holdDurationMs) });

  return (
    <>
      <Button
        {...props}
        variant={variant}
        loading={loading}
        disabled={disabled}
        aria-describedby={describedBy ? `${describedBy} ${hintId}` : hintId}
        className={cn("overflow-hidden", className)}
        onPressStart={start}
        onPressEnd={end}
      >
        <span
          ref={fillRef}
          aria-hidden
          data-slot="hold-to-confirm-fill"
          className={cn(
          // position-exception: progress fill overlays the button surface
          "pointer-events-none absolute inset-0 origin-left", FILL[variant ?? "primary"] ?? "bg-foreground/10")}
          style={{ transform: "scaleX(0)" }}
        />
        <span className="relative inline-flex items-center gap-1.5">{children}</span>
      </Button>
      {/* Outside the button so it describes it without becoming part of its name. */}
      <span id={hintId} className="sr-only">
        {hint}
      </span>
    </>
  );
}

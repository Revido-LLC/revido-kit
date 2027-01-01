"use client";

import { useKitMessages } from "../../providers/kit-messages";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../lib/cn";

export interface TopProgressBarProps {
  /** True while work (usually a navigation) is in progress. */
  active: boolean;
  /** Wait this long (ms) before showing, so fast work shows nothing. Default 120. */
  delay?: number;
  /** Accessible name. Default "Loading". */
  label?: string;
  className?: string;
}

type Phase = "idle" | "running" | "finishing" | "fading";

const START = 0.08;
const CEILING = 0.9;
const REDUCED = 0.6;
const TRICKLE_MS = 250;
const FINISH_MS = 200;
const FADE_MS = 250;

function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * A 2px primary bar for page-level loading. Its parent places it at the viewport top
 * (navigations, route data). Appears only after `delay`, trickles toward 90%
 * while `active`, then completes and fades. Reduced motion: a static bar, no
 * trickle.
 *
 * Drive it with `active`; in Next apps mount `NextTopProgressBar` from
 * `@revido/kit/next` instead. Not for in-place loading (use Skeleton) or
 * button work (use Button `loading`).
 */
export function TopProgressBar({ active, delay = 120, label: labelMessageOverride, className }: TopProgressBarProps) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Loading") : labelMessageOverride;
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  // Each run gets a new bar, so one that starts while the last still fades does not run backwards.
  const [run, setRun] = useState(0);
  const phaseRef = useRef<Phase>("idle");
  phaseRef.current = phase;

  // Start (after the delay) / finish.
  useEffect(() => {
    if (active) {
      if (phaseRef.current === "running") return;
      const timer = setTimeout(() => {
        setProgress(prefersReducedMotion() ? REDUCED : START);
        setRun((value) => value + 1);
        setPhase("running");
      }, delay);
      return () => clearTimeout(timer);
    }
    if (phaseRef.current !== "running") return;
    setProgress(1);
    setPhase("finishing");
  }, [active, delay]);

  // Trickle toward the ceiling while running.
  useEffect(() => {
    if (phase !== "running" || prefersReducedMotion()) return;
    const interval = setInterval(() => {
      setProgress((value) => value + (CEILING - value) * 0.12);
    }, TRICKLE_MS);
    return () => clearInterval(interval);
  }, [phase]);

  // Complete → fade → reset.
  useEffect(() => {
    if (phase === "finishing") {
      const timer = setTimeout(() => setPhase("fading"), FINISH_MS);
      return () => clearTimeout(timer);
    }
    if (phase === "fading") {
      const timer = setTimeout(() => {
        setPhase("idle");
        setProgress(0);
      }, FADE_MS);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  if (phase === "idle") return null;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      data-slot="top-progress-bar"
      data-phase={phase}
      className={cn(
        "pointer-events-none transition-opacity duration-(--duration-slow) ease-standard",
        phase === "fading" ? "opacity-0" : "opacity-100",
        className,
      )}
    >
      <div
        key={run}
        className="h-(--size-progress-track) origin-left bg-primary forced-on transition-transform duration-(--duration-slow) ease-standard motion-reduce:transition-none"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

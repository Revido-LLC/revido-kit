"use client";

import { HoverCard } from "../hover-card/hover-card";
import { cn } from "../../lib/cn";

export interface CitationMarkerProps {
  number: number;
  title: string;
  passage: string;
  /** Optional source location included in the accessible name. */
  locator?: string;
  onOpen: (number: number) => void;
  className?: string;
}

/** Numbered source marker with a read-only preview and a source-open action. */
export function CitationMarker({ number, title, passage, locator, onOpen, className }: CitationMarkerProps) {
  return (
    <HoverCard
      mention
      delay={200}
      trigger={
        <button
          type="button"
          data-slot="citation-marker"
          aria-label={`Source ${number}: ${title}${locator ? `, ${locator}` : ""}`}
          onClick={() => onOpen(number)}
          className={cn("inline-flex min-h-6 min-w-6 items-center justify-center rounded-sm px-0.5 align-baseline text-sm font-medium tabular-nums text-primary-text underline-offset-2 hover:underline focus-visible:ring-3 focus-visible:ring-ring/35 pointer-coarse:min-h-11 pointer-coarse:min-w-11", className)}
        >
          [{number}]
        </button>
      }
    >
      <div className="max-w-80 flex flex-col gap-2 p-2 text-body">
        <strong className="block text-foreground">{title}</strong>
        <blockquote className="border-l-2 border-border pl-3 text-foreground-secondary">{passage}</blockquote>
      </div>
    </HoverCard>
  );
}

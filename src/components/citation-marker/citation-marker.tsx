"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { HoverCard } from "../hover-card/hover-card";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";

export interface CitationMarkerProps {
  /** Citation index displayed by citation marker; provide it to match the source list. */
  number: number;
  /** Visible title of the citation marker; provide it when the item needs a named heading. */
  title: string;
  /** Quoted source passage in citation marker; provide it so readers can inspect the citation. */
  passage: string;
  /** Optional source location included in the accessible name. */
  locator?: string;
  /** Handle open from the citation marker; provide it when the application needs to respond to that interaction. */
  onOpen: (number: number) => void;
  className?: string;
}

/** Numbered source marker with a read-only preview and a source-open action. */
export function CitationMarker({ number, title, passage, locator, onOpen, className }: CitationMarkerProps) {
  const t = useKitMessages();
  return (
    <HoverCard
      mention
      delay={200}
      trigger={
        <button
          type="button"
          data-slot="citation-marker"
          aria-label={t("Source {number}: {title}", { number, title: locator ? `${title}, ${locator}` : title })}
          onClick={() => onOpen(number)}
          className={cn("inline-flex cursor-pointer items-center justify-center rounded-sm px-1 py-0.5 align-baseline text-sm font-medium tabular-nums text-primary-text underline-offset-2", interactiveMotion, "hover:bg-background-hover hover:underline active:bg-background-active focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:px-3.5 pointer-coarse:py-3", className)}
        >
          [{number}]
        </button>
      }
    >
      <div className="max-w-(--size-step-80) flex flex-col gap-2 p-2 text-body">
        <strong className="block text-foreground">{title}</strong>
        <blockquote className="border-s-2 border-border ps-3 text-foreground-secondary">{passage}</blockquote>
      </div>
    </HoverCard>
  );
}

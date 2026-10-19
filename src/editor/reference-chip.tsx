"use client";

import { isSafeRichUrl } from "./codec/schema";
import { cn } from "../lib/cn";
import type { ReferenceAttrs, ReferenceSource } from "./types";

/** The same project-configurable chip appears in the composer and in read-only documents. */
export function ReferenceChip({ attrs, sources = [], editable = false, onNavigate }: {
  attrs: ReferenceAttrs;
  sources?: ReferenceSource[];
  editable?: boolean;
  onNavigate?: (href: string) => void;
}) {
  const source = sources.find((item) => item.id === attrs.type);
  const target = source?.href?.(attrs);
  const href = isSafeRichUrl(target) ? target : undefined;
  const className = cn(
    "inline-flex items-center gap-1 rounded-control px-1 text-body align-baseline",
    source ? "bg-primary-subtle text-primary-text" : "bg-muted text-foreground-secondary",
    href && "cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/35",
  );
  const content = source?.renderChip?.(attrs) ?? attrs.label;
  const attributes = { "data-type": "reference", "data-reference-type": attrs.type, "data-id": attrs.id, "data-label": attrs.label, className };
  return href ? (
    <a {...attributes} href={href} rel="noopener noreferrer" onClick={(event) => {
      if (editable && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        return;
      }
      if (onNavigate) {
        event.preventDefault();
        onNavigate(href);
      }
    }}>{content}</a>
  ) : <span {...attributes}>{content}</span>;
}

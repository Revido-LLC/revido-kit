"use client";

import { isSafeRichUrl } from "./codec/schema";
import { chipText } from "../lib/chip-styles";
import { cn } from "../lib/cn";
import { Button } from "../components/button/button";
import { Popover, PopoverTrigger } from "../components/popover/popover";
import { recordChipClassName } from "../components/records/record-chip-style";
import { useKitMessages } from "../providers/kit-messages";
import type { ReferenceAttrs, ReferenceSource } from "./types";

/** The same project-configurable chip appears in the composer and in read-only documents. */
export function ReferenceChip({ attrs, sources = [], editable = false, onNavigate }: {
  attrs: ReferenceAttrs;
  sources?: ReferenceSource[];
  editable?: boolean;
  onNavigate?: (href: string) => void;
}) {
  const t = useKitMessages();
  const source = sources.find((item) => item.id === attrs.type);
  const target = source?.href?.(attrs);
  const href = isSafeRichUrl(target) ? target : undefined;
  const className = cn(
    recordChipClassName,
    // Part of the sentence, so its letters are as large as the text around it.
    "[font-size:inherit]",
    href && "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
  );
  const chip = source?.renderChip?.(attrs) ?? attrs.label;
  const content = typeof chip === "string" ? <span className={chipText}>{chip}</span> : chip;
  const attributes = { "data-type": "reference", "data-reference-type": attrs.type, "data-id": attrs.id, "data-label": attrs.label, className };
  const preview = editable ? null : source?.renderPreview?.(attrs);
  if (preview != null && preview !== false) {
    return <PopoverTrigger>
      <Button {...attributes} variant="link" aria-label={attrs.label} className={className}>
        {content}
      </Button>
      <Popover aria-label={attrs.label} size="compact">
        <div className="flex flex-col items-start gap-2">
          {preview}
          {href ? <Button variant="link" href={onNavigate ? undefined : href} onPress={onNavigate ? () => onNavigate(href) : undefined}>{t("Open")}</Button> : null}
        </div>
      </Popover>
    </PopoverTrigger>;
  }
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

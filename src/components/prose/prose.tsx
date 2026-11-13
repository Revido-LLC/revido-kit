import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { richTextClassName } from "../../lib/rich-text-styles";

const COMPACT = "text-sm leading-relaxed [&_p]:my-3 [&_h1]:mt-5 [&_h1]:mb-2 [&_h1]:text-base [&_h1]:tracking-normal [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:tracking-normal [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-sm [&_h4]:my-2 [&_h4]:text-sm [&_h4]:font-medium [&_ul]:space-y-1 [&_ol]:space-y-1 [&_li::marker]:text-foreground-tertiary [&_strong]:font-semibold [&_strong]:text-foreground [&_pre]:bg-background-sunken [&_code]:rounded-control [&_code]:border [&_code]:border-border-subtle [&_code]:bg-background-sunken [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_table]:w-full [&_table]:table-fixed [&_table]:rounded-card [&_table]:border [&_table]:border-border-subtle [&_table]:border-separate [&_table]:border-spacing-0 [&_table]:text-xs [&_td]:min-w-0 [&_td]:break-words [&_td]:border-0 [&_td]:border-t [&_td]:border-border-subtle [&_td]:px-2 [&_td]:py-1.5 [&_th]:min-w-0 [&_th]:break-words [&_th]:border-0 [&_th]:bg-background-raised [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-foreground-secondary [&_a]:text-primary-text [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-border-strong [&_a:hover]:decoration-current [&>:first-child]:mt-0 [&>:last-child]:mb-0";

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the root div. */
  ref?: Ref<HTMLDivElement>;
  /** `default` is document scale, the same as the Kit editor. `compact` is conversation scale: headings step down so a reply never outshouts the page title. @default "default" */
  density?: "default" | "compact";
  /** `readable` limits line length to about 65 characters; use it for assistant replies on wide pages. `full` keeps the available width. @default "full" */
  measure?: "full" | "readable";
  /** Enlarge the first direct child paragraph of a final answer. Apply only when the consuming transcript identifies that message as its final answer. @default false */
  lead?: boolean;
}

/**
 * Typography for rendered rich text in answers, documents and release notes. Use
 * for multi-element content; a single line needs no Prose, and editable text uses the Kit editor.
 * The Kit does not parse Markdown or sanitise HTML. Pass React children, or HTML you have already sanitised through `dangerouslySetInnerHTML`.
 */
export function Prose({ density = "default", measure = "full", lead = false, className, ref, ...props }: ProseProps) {
  return <div ref={ref} data-slot="prose" data-density={density} data-lead={lead || undefined} className={cn(richTextClassName, density === "compact" && COMPACT, density === "compact" && lead && "[&>p:first-child]:text-base", measure === "readable" && "max-w-prose", className)} {...props} />;
}

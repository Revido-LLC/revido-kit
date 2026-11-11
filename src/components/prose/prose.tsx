import type { HTMLAttributes, Ref } from "react";
import { cn } from "../../lib/cn";
import { richTextClassName } from "../../lib/rich-text-styles";

const COMPACT = "[&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:text-base [&_h1]:tracking-normal [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-sm [&_h2]:tracking-normal [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:text-body [&_h4]:my-2 [&_h4]:text-body [&_h4]:font-medium [&_ul]:space-y-1 [&_ol]:space-y-1 [&_table]:text-xs [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5 [&>:first-child]:mt-0 [&>:last-child]:mb-0";

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  /** Ref to the root div. */
  ref?: Ref<HTMLDivElement>;
  /** `default` is document scale, the same as the Kit editor. `compact` is conversation scale: headings step down so a reply never outshouts the page title. @default "default" */
  density?: "default" | "compact";
  /** `readable` limits line length to about 65 characters; use it for assistant replies on wide pages. `full` keeps the available width. @default "full" */
  measure?: "full" | "readable";
}

/**
 * Typography for rendered rich text in answers, documents and release notes. Use
 * for multi-element content; a single line needs no Prose, and editable text uses the Kit editor.
 * The Kit does not parse Markdown or sanitise HTML. Pass React children, or HTML you have already sanitised through `dangerouslySetInnerHTML`.
 */
export function Prose({ density = "default", measure = "full", className, ref, ...props }: ProseProps) {
  return <div ref={ref} data-slot="prose" data-density={density} className={cn(richTextClassName, density === "compact" && COMPACT, measure === "readable" && "max-w-prose", className)} {...props} />;
}

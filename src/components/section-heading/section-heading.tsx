import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { CountChip } from "../count-chip/count-chip";

export const SECTION_HEADING_SIZES = ["sm", "md", "lg"] as const;
export type SectionHeadingSize = (typeof SECTION_HEADING_SIZES)[number];

const SIZE: Record<SectionHeadingSize, string> = {
  sm: "text-xs font-medium text-foreground-secondary",
  md: "text-base font-semibold text-foreground",
  lg: "text-lg font-semibold tracking-tight text-foreground",
};

export interface SectionHeadingProps extends Omit<ComponentProps<"div">, "title"> {
  /** What the section holds: "Team", "Open invoices". */
  title: ReactNode;
  /** Outline level of the heading; it does not change the look. @default 2 */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** `sm` for a group inside a panel or list, `md` for a section, `lg` for the main parts of a page. @default "md" */
  size?: SectionHeadingSize;
  /** `id` of the heading itself, for `aria-labelledby` on the section. */
  headingId?: string;
  /** Number of items, after the title. */
  count?: number;
  /** One line about the section, under the title. */
  description?: ReactNode;
  /** Buttons or a menu at the end of the title's row. */
  actions?: ReactNode;
}

/**
 * The heading above a part of a page, with its count, one line of explanation and actions. The space below it comes from
 * the parent's gap. For the page's own title use PageHeader, inside a Card use CardHeader, and for a part that folds
 * use Disclosure.
 */
export function SectionHeading({ title, level = 2, size = "md", headingId, count, description, actions, className, ...props }: SectionHeadingProps) {
  const Heading = `h${level}` as const;
  const hasActions = actions != null && actions !== false;
  return (
    <div {...props} data-slot="section-heading" data-size={size} className={cn("flex min-w-0 flex-col gap-1", className)}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-center gap-2">
          <Heading id={headingId} data-slot="section-heading-title" className={cn("m-0 min-w-0 wrap-anywhere", SIZE[size])}>{title}</Heading>
          {count === undefined ? null : <CountChip count={count} announce />}
        </div>
        {hasActions ? <div data-slot="section-heading-actions" className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {description == null || description === false ? null : <div data-slot="section-heading-description" className="text-body text-foreground-tertiary wrap-anywhere">{description}</div>}
    </div>
  );
}

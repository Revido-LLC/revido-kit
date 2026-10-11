"use client";

import { ChevronDown } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Button, Disclosure as AriaDisclosure, DisclosurePanel, Heading } from "react-aria-components";
import { cn } from "../../lib/cn";
import { springs } from "../../motion";
import { Badge } from "../badge/badge";

export interface DisclosureProps {
  title: ReactNode;
  count?: number;
  /** Independent header actions; pressing them never toggles the panel. */
  actions?: ReactNode;
  /** @default true */
  defaultExpanded?: boolean;
  isExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Main sections use default; property rail groups use compact. */
  density?: "default" | "compact";
  /** Content stays mounted while collapsed, preserving draft edits. */
  children: ReactNode;
  className?: string;
  id?: string;
}

/**
 * A collapsible record section with a count and independent header actions.
 * Content stays mounted and hidden when collapsed. Use compact density for
 * property rails; use Tabs for switching views rather than collapsing them.
 * Height motion uses the app's LazyMotion features and respects reduced motion.
 */
export function Disclosure({
  title,
  count,
  actions,
  defaultExpanded = true,
  isExpanded,
  onExpandedChange,
  density = "default",
  children,
  className,
  id,
}: DisclosureProps) {
  const reduceMotion = useReducedMotion();
  const compact = density === "compact";

  return (
    <AriaDisclosure
      id={id}
      defaultExpanded={defaultExpanded}
      isExpanded={isExpanded}
      onExpandedChange={onExpandedChange}
      data-slot="disclosure"
      data-density={density}
      className={cn("group min-w-0", className)}
    >
      {({ isExpanded: expanded }) => (
        <>
          <div className={cn("flex min-w-0 items-center gap-2", compact ? "px-4 py-2.5" : "px-6 py-3")}>
            <Heading level={3} className="min-w-0 flex-1">
              <Button
                slot="trigger"
                className={cn(
                  "flex h-control-compact max-w-full cursor-pointer items-center gap-2 rounded-control text-xs font-medium text-foreground-secondary outline-none",
                  "hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/35",
                )}
              >
                <ChevronDown aria-hidden className="size-3.5 shrink-0 -rotate-90 transition-transform duration-(--duration-base) ease-standard group-data-[expanded]:rotate-0 motion-reduce:transition-none" />
                <span className="truncate">{title}</span>
                {count !== undefined ? <Badge size="sm" tone="neutral" aria-label={`${count} items`} className="tabular-nums">{count}</Badge> : null}
              </Button>
            </Heading>
            {actions ? <div data-slot="disclosure-actions" className="flex shrink-0 items-center gap-1">{actions}</div> : null}
          </div>
          <DisclosurePanel data-slot="disclosure-panel" className="outline-none">
            <m.div
              initial={false}
              animate={{ height: expanded ? "auto" : 0 }}
              transition={reduceMotion ? { duration: 0 } : springs.panel}
              className="overflow-hidden"
            >
              <div className={cn(compact ? "px-4 pb-3" : "px-6 pb-4")}>{children}</div>
            </m.div>
          </DisclosurePanel>
        </>
      )}
    </AriaDisclosure>
  );
}

"use client";

import { ChevronDown } from "lucide-react";
import { useRef, useState, type HTMLAttributes, type ReactNode, type Ref, type ReactElement } from "react";
import { useDisclosure } from "react-aria";
import { useDisclosureState } from "react-stately";
import type { Complete, NeedsHandler } from "../../lib/complete-props";
import { usePersistedExpanded } from "../../hooks/use-persisted-expanded";
import { cn } from "../../lib/cn";
import { collapsiblePanel } from "../../lib/collapsible-panel";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./card";

export interface CollapsibleCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  ref?: Ref<HTMLDivElement>;
  /** Visible heading rendered in the card header. */
  title: ReactNode;
  /** Optional supporting line rendered below the title. */
  description?: ReactNode;
  /** Concise status or progress content beside the trailing chevron. In a narrow card it goes below the text only when it does not fit beside it. */
  summary?: ReactNode;
  /** Initial uncontrolled expanded state. @default true */
  defaultExpanded?: boolean;
  /** Controlled expanded state; provide when the application owns disclosure state. */
  isExpanded?: boolean;
  /** Called when the user toggles the card's expanded state. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Optional key for persisting expanded state in `localStorage` under `kit:card:<key>`. */
  persistenceKey?: string;
  /** Accessible name of the toggle button while collapsed. @default "Show details" */
  expandLabel?: string;
  /** Accessible name of the toggle button while expanded. @default "Hide details" */
  collapseLabel?: string;
  /** Heading size forwarded to `CardTitle`. @default "default" */
  titleSize?: "default" | "large";
  /** Renders a hairline divider between header and content when expanded. @default true */
  divided?: boolean;
  /** Body content rendered inside `CardContent` when expanded; unmounted once collapsed. */
  children: ReactNode;
}

/** What is drawn of the arrow is 8px smaller on each side than its button (the box of the icon only 5px). The header gives that back at its end, so the arrow itself,
    and not its empty button, stands on the card's edge, above what the body ends with. */
const ARROW_ON_EDGE = "pe-[calc(var(--card-inset,var(--size-step-6))-var(--size-step-2))]";

/**
 * A Card whose body can be expanded or collapsed from a trailing header chevron.
 * It opens and closes with a smooth height. Once collapsed, the body unmounts, so its state starts fresh next time.
 */
export function CollapsibleCard<P extends CollapsibleCardProps>(props: Complete<P, CollapsibleCardProps, NeedsHandler<P, "isExpanded", "onExpandedChange", "defaultExpanded">>): ReactElement | null;
export function CollapsibleCard(props: CollapsibleCardProps) {
  return <CollapsibleCardRegion key={props.persistenceKey} {...props} />;
}

function CollapsibleCardRegion({
  title,
  description,
  summary,
  defaultExpanded = true,
  isExpanded,
  onExpandedChange,
  persistenceKey,
  expandLabel: expandLabelOverride,
  collapseLabel: collapseLabelOverride,
  titleSize = "default",
  divided = true,
  children,
  className,
  ref,
  ...props
}: CollapsibleCardProps) {
  const t = useKitMessages();
  const expandLabel = expandLabelOverride === undefined ? t("Show details") : expandLabelOverride;
  const collapseLabel = collapseLabelOverride === undefined ? t("Hide details") : collapseLabelOverride;

  const [expanded, setExpanded] = usePersistedExpanded({ storageKey: persistenceKey ? `kit:card:${persistenceKey}` : undefined, defaultExpanded, isExpanded, onExpandedChange });

  const panelRef = useRef<HTMLDivElement>(null);
  const { panelProps } = useDisclosure({ isExpanded: expanded }, useDisclosureState({ isExpanded: expanded }), panelRef);
  // The body stays until the panel has closed.
  const [hasBody, setHasBody] = useState(expanded);
  if (expanded && !hasBody) setHasBody(true);
  // Runs after React Aria's own effect, which starts the closing transition.
  useIsomorphicLayoutEffect(() => {
    if (expanded) return;
    const closing = panelRef.current?.getAnimations?.() ?? [];
    if (closing.length === 0) return setHasBody(false);
    let isCurrent = true;
    void Promise.allSettled(closing.map((animation) => animation.finished)).then(() => {
      if (isCurrent) setHasBody(false);
    });
    return () => { isCurrent = false; };
  }, [expanded]);

  return (
    <Card
      ref={ref}
      data-slot="collapsible-card"
      data-expanded={expanded ? "true" : "false"}
      className={className}
      {...props}
    >
      {/* The summary and the chevron are a 24px row. What the title's line is less high is its own space above it, taken
          from the header's, so they share one center line and the title stays where it is in every Card. */}
      <CardHeader className={cn("grid-rows-[auto] [--title-inset:calc((var(--size-step-6)-var(--card-title-line))/2)] pt-[calc(var(--card-inset,var(--size-step-6))-var(--title-inset))]", "transition-[padding] duration-(--duration-slow) ease-emphasized motion-reduce:transition-none", titleSize === "large" && "[--card-title-line:var(--size-step-6)]", ARROW_ON_EDGE, !expanded && "pb-6")}>
        <div className="flex min-h-[calc(var(--size-step-6)+var(--title-inset))] min-w-0 flex-wrap content-start items-start gap-x-2 gap-y-2">
          <div className="flex min-w-0 grow basis-(--size-step-32) flex-col gap-2 pt-(--title-inset)">
            <CardTitle size={titleSize}>{title}</CardTitle>
            {description !== undefined && description !== null && (
              <CardDescription>{description}</CardDescription>
            )}
          </div>
          {summary !== undefined && summary !== null && summary !== false && (
            <div data-slot="collapsible-card-summary" className="flex min-h-(--size-step-6) max-w-full items-center gap-2">{summary}</div>
          )}
        </div>
        <CardAction className="row-span-1">
          <Button
            variant="ghost"
            size="icon-xs"
            aria-expanded={expanded}
            aria-controls={panelProps.id}
            aria-label={expanded ? collapseLabel : expandLabel}
            onPress={() => setExpanded(!expanded)}
          >
            <Icon
              as={ChevronDown}
              size="sm"
              className={cn(
                "transition-transform motion-reduce:transition-none",
                expanded && "rotate-180",
              )}
            />
          </Button>
        </CardAction>
      </CardHeader>
      {/* No group role: the panel would be named after its toggle, "Hide details". */}
      <div ref={panelRef} id={panelProps.id} hidden={panelProps.hidden} aria-hidden={panelProps["aria-hidden"]} data-slot="collapsible-card-panel" className={collapsiblePanel}>
        {hasBody && (
          <CardContent className={cn(divided && "border-t border-border-subtle pt-4")}>
            {children}
          </CardContent>
        )}
      </div>
    </Card>
  );
}

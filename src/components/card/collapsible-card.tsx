"use client";

import { ChevronDown } from "lucide-react";
import { useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { useDisclosure } from "react-aria";
import { useDisclosureState } from "react-stately";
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
  /** Concise status or progress content placed in `CardAction` beside the trailing chevron. */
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

/**
 * A Card whose body can be expanded or collapsed from a trailing header chevron.
 * It opens and closes with a smooth height. Once collapsed, the body unmounts, so its state starts fresh next time.
 */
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

  const [localExpanded, setLocalExpanded] = useState(() => {
    try {
      if (persistenceKey && typeof window !== "undefined") {
        const stored = window.localStorage.getItem(`kit:card:${persistenceKey}`);
        if (stored !== null) return stored === "true";
      }
    } catch {
      /* Storage may be unavailable in private browsing; disclosure still works. */
    }
    return defaultExpanded;
  });

  const expanded = isExpanded ?? localExpanded;

  function setExpanded(next: boolean) {
    setLocalExpanded(next);
    onExpandedChange?.(next);
    try {
      if (persistenceKey && typeof window !== "undefined") {
        window.localStorage.setItem(`kit:card:${persistenceKey}`, String(next));
      }
    } catch {
      /* Persistence is a convenience, never a requirement. */
    }
  }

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
      <CardHeader className={cn("transition-[padding] duration-(--duration-slow) ease-emphasized motion-reduce:transition-none", !expanded && "pb-6")}>
        <CardTitle size={titleSize}>{title}</CardTitle>
        {description !== undefined && description !== null && (
          <CardDescription>{description}</CardDescription>
        )}
        <CardAction className="flex items-center gap-2">
          {summary}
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

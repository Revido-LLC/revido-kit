"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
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
  /** Body content rendered inside `CardContent` when expanded; unmounted when collapsed. */
  children: ReactNode;
}

/**
 * A Card whose body can be expanded or collapsed from a trailing header chevron.
 * When collapsed, the body unmounts so hidden controls are removed from the tab order.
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
  const panelId = useId();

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

  return (
    <Card
      ref={ref}
      data-slot="collapsible-card"
      data-expanded={expanded ? "true" : "false"}
      className={className}
      {...props}
    >
      <CardHeader className={cn(!expanded && "pb-6")}>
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
            aria-controls={panelId}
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
      {expanded && (
        <CardContent
          id={panelId}
          className={cn(divided && "border-t border-border-subtle pt-4")}
        >
          {children}
        </CardContent>
      )}
    </Card>
  );
}

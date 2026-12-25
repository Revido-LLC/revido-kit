"use client";

import { useKitMessages } from "../../providers/kit-messages";

import type { ComponentProps, ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { Icon } from "../icon/icon";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";

/**
 * Kanban card anatomy — one shape for every board (see the /design Kanban
 * template):
 *
 *   [ID]                       [⋯]
 *   Title (2 lines)
 *   [Priority] [tag] [tag]
 *   Client / meta        SP  (avatar)
 *
 * `KanbanCard` is the surface (Kit interactive Card); the `KanbanCard*` parts
 * are the rows. Domain cards compose them and own their data wiring — drag
 * handles, links and click handlers stay with the board. For the full
 * id/title/priority/tags/client/SP/avatar layout use `WorkItemKanbanCard`.
 */
export interface KanbanCardProps extends ComponentProps<typeof Card> {
  /** Card is being dragged in place (dimmed). */
  isDragging?: boolean;
  /** The current selection in the consuming board. */
  isSelected?: boolean;
  /** Optional app drag ref; standard React ref is also supported. */
  setNodeRef?: (node: HTMLDivElement | null) => void;
  /** Card is the floating drag preview. */
  isOverlay?: boolean;
}

/** Shared lane-card surface; app links, press handlers and drag sensors stay with the board. */
export function KanbanCard({ className, isDragging, isOverlay, isSelected, setNodeRef, ref, ...props }: KanbanCardProps) {
  return (
    <Card
      variant="interactive"
      data-slot="kanban-card"
      data-selected={isSelected || undefined}
      data-dragging={isDragging || undefined}
      ref={(node) => {
        setNodeRef?.(node);
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      className={cn(
        "group gap-2 p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        interactiveMotion,
        isSelected && "border-primary bg-primary-subtle",
        isDragging && "opacity-50",
        isOverlay && "rotate-1 border-border-strong shadow-lg",
        className,
      )}
      {...props}
    />
  );
}

interface KanbanCardHeaderProps extends Omit<ComponentProps<"div">, "children" | "id"> {
  /** Display id, e.g. "REV-412". */
  id?: ReactNode;
  /** Right-aligned slot: a menu button, quick-open, or counts. */
  trailing?: ReactNode;
  /** Extra inline items next to the id (creator badge, bug count…). */
  children?: ReactNode;
}

/** First row: display id on the left, actions on the right. Renders nothing when empty. */
export function KanbanCardHeader({ id, trailing, children, className, ...props }: KanbanCardHeaderProps) {
  if (!id && !trailing && !children) return null;
  return (
    <div
      data-slot="kanban-card-header"
      className={cn("flex min-h-(--size-step-5) min-w-0 items-center justify-between gap-2", className)}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        {id ? <span className="truncate text-xs tabular-nums text-foreground-tertiary">{id}</span> : null}
        {children}
      </div>
      {trailing ? <div className="flex shrink-0 items-center gap-1">{trailing}</div> : null}
    </div>
  );
}

/** The "⋯" button (or another icon via `children`). Pass `onClick` (it never bubbles to the card) or use it as a menu trigger. */
export function KanbanCardMenuButton({
  label: labelMessageOverride,
  className,
  onClick,
  children,
  ...props
}: Omit<ComponentProps<typeof Button>, "variant" | "size"> & {
  /** Accessible name for the kanban card menu button; provide it when the control needs a clear label. */
  label?: string }) {
  const t = useKitMessages();
  const label = labelMessageOverride === undefined ? t("Card actions") : labelMessageOverride;
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      className={cn("text-foreground-tertiary hover:text-foreground", interactiveMotion, className)}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.(event);
      }}
      {...props}
    >
      {children ?? <Icon as={MoreHorizontal} />}
    </Button>
  );
}

/** Card title: body text, clamped to two lines. */
export function KanbanCardTitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="kanban-card-title"
      className={cn("line-clamp-2 min-w-0 text-body text-foreground", className)}
      {...props}
    />
  );
}

/** Wrapping row for the priority badge and tags. */
export function KanbanCardTags({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="kanban-card-tags"
      className={cn("flex min-w-0 flex-wrap items-center gap-1", className)}
      {...props}
    />
  );
}

/** A tag chip ("Bug", "Portal"): an outline, or the dot look for a category tone. */
export function KanbanCardTag({ className, ...props }: Omit<ComponentProps<typeof Badge>, "size" | "variant">) {
  return <Badge size="sm" variant={props.tone?.startsWith("category") ? "dot" : "outline"} className={className} {...props} />;
}

/** Last row: meta (client, value) on the left, measures and the avatar on the right. */
export function KanbanCardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="kanban-card-footer"
      className={cn("flex min-w-0 items-center justify-between gap-2 text-xs text-foreground-tertiary", className)}
      {...props}
    />
  );
}

interface WorkItemKanbanCardProps extends Omit<KanbanCardProps, "title"> {
  /** Human-readable record ID shown by work item kanban card; provide it when the record has an external reference. */
  displayId?: ReactNode;
  /** Right side of the header row (usually a `KanbanCardMenuButton`). */
  menu?: ReactNode;
  /** Visible title of the work item kanban card; provide it when the item needs a named heading. */
  title: ReactNode;
  /** Priority badge — capitalised via `formatPriorityLabel` by the caller's badge. */
  priority?: ReactNode;
  /** Outline tags, e.g. `<KanbanCardTag>Bug</KanbanCardTag>`. */
  tags?: ReactNode;
  /** Extra rows between the tags and the footer (progress, expanded content). */
  children?: ReactNode;
  /** Footer left: client / project / value. */
  client?: ReactNode;
  /** Footer right, before the avatar: story points. */
  points?: ReactNode;
  /** Footer right: assignee avatar. */
  assignee?: ReactNode;
}

/** The standard work-item card: id + menu, title, priority + tags, client, SP, avatar. */
export function WorkItemKanbanCard({
  displayId,
  menu,
  title,
  priority,
  tags,
  children,
  client,
  points,
  assignee,
  ...props
}: WorkItemKanbanCardProps) {
  const hasFooter = client || points || assignee;
  return (
    <KanbanCard {...props}>
      <KanbanCardHeader id={displayId} trailing={menu} />
      <KanbanCardTitle>{title}</KanbanCardTitle>
      {priority || tags ? (
        <KanbanCardTags>
          {priority}
          {tags}
        </KanbanCardTags>
      ) : null}
      {children}
      {hasFooter ? (
        <KanbanCardFooter>
          <span className="min-w-0 truncate">{client}</span>
          <span className="flex shrink-0 items-center gap-2">
            {points ? <span className="tabular-nums">{points}</span> : null}
            {assignee}
          </span>
        </KanbanCardFooter>
      ) : null}
    </KanbanCard>
  );
}

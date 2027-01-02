"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Info, Plus } from "lucide-react";
import { cn } from "../../lib/cn";
import { directionOf } from "../../lib/local-direction";
import { observeResize } from "../../lib/use-resize-observer";
import { useScrollFade } from "../../lib/use-scroll-fade";
import { surfaceTier } from "../../lib/surface-styles";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { usePageGutter } from "../../lib/page-gutter";
import { StatusIcon, type StatusCategory } from "../status-icon/status-icon";
import { Tooltip } from "../tooltip/tooltip";

export interface KanbanBoardProps extends ComponentProps<"div"> {
  /** Own scrolling within the available panel height. Default true. */
  fill?: boolean;
}

/**
 * The horizontal board scroller. Use inside Page bleed fill for edge-to-edge
 * lanes; first/last lanes and snap positions retain the 16px / md:24px gutter.
 * In an inset Page the existing gutter is preserved without double padding.
 * Arrow keys scroll one lane; Home/End reach the ends when the board itself
 * is focused. Card controls keep their own keyboard events. Lanes own vertical
 * scrolling; drag/drop sensors and mutations belong to the consuming app.
 */
export function KanbanBoard({ children, fill = true, className, onKeyDown, ref, ...props }: KanbanBoardProps) {
  const t = useKitMessages();
  const boardRef = useRef<HTMLDivElement>(null);
  const gutter = usePageGutter();
  const breakout = gutter?.edge ?? false;
  const laneGutter = breakout || !gutter?.inset;
  const [scrollable, setScrollable] = useState(false);
  useScrollFade(boardRef, "x", scrollable);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const measure = () => setScrollable(board.scrollWidth > board.clientWidth + 1);
    // The observer reports the first size by itself, once the browser has laid the page out: asking here makes it do so now.
    if (typeof ResizeObserver === "undefined") measure();
    const observe = () => observeResize([board, ...board.children], measure);
    let stopObserving = observe();
    const mutation = new MutationObserver(() => {
      stopObserving();
      stopObserving = observe();
      measure();
    });
    mutation.observe(board, { childList: true });
    window.addEventListener("resize", measure);
    return () => { stopObserving(); mutation.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  const board = (
    <div
      {...props}
      ref={(node) => {
        boardRef.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      role={props.role ?? "region"}
      aria-label={props["aria-label"] ?? t("Kanban board")}
      tabIndex={props.tabIndex ?? 0}
      data-slot="kanban-board"
      data-scrollable={scrollable || undefined}
      data-gutter={laneGutter ? "edge" : "inset"}
      data-page-edge={breakout ? "" : undefined}
      className={cn(
        "relative flex min-h-0 min-w-0 flex-1 items-stretch gap-3 overflow-x-auto py-1 scrollbar-subtle snap-x snap-proximity outline-none",
        // The viewport cuts off what sticks out, and the fade of the board what lies at its edge: there the viewport draws the ring.
        fill ? "forced-colors:focus-visible:-outline-offset-2" : "focus-visible:ring-2 focus-visible:ring-ring",
        laneGutter ? "px-4 md:px-6 scroll-px-4 md:scroll-px-6" : "px-0 scroll-px-0",
        // In a bleeding Page the board breaks out of the page padding and keeps a lane gutter instead.
        // spacing-exception: breakout — padding cannot widen a child
        breakout && "-mx-4 md:-mx-6",
        scrollable && "scroll-fade-x",
        // In a narrow board a lane leaves room for the edge of the next one. Only here: elsewhere a share of the parent may be a share of the lane itself.
        "*:data-[slot=kanban-column]:not-only:[--kanban-column-room:calc(100%-var(--spacing)*8)]",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const scroller = event.currentTarget;
        const style = getComputedStyle(scroller);
        const column = scroller.querySelector<HTMLElement>('[data-slot="kanban-column"]');
        const step = (column?.offsetWidth ?? scroller.clientWidth) + (parseFloat(style.columnGap) || 12);
        const rtl = directionOf(scroller) === "rtl";
        const max = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
        let left: number;
        switch (event.key) {
          case "ArrowRight": left = scroller.scrollLeft + step; break;
          case "ArrowLeft": left = scroller.scrollLeft - step; break;
          case "Home": left = 0; break;
          case "End": left = rtl ? -max : max; break;
          default: return;
        }
        event.preventDefault();
        // Native snap supplies the final alignment; auto also respects reduced motion.
        scroller.scrollTo({ left: rtl ? Math.max(-max, Math.min(0, left)) : Math.max(0, Math.min(max, left)), behavior: "auto" });
      }}
    >
      {children}
    </div>
  );
  return fill ? <div data-slot="kanban-viewport" className={cn(
    "relative flex h-0 min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
    // position-exception: the focus ring of the board, over the lanes that reach its edge
    "has-[>[data-slot=kanban-board]:focus-visible]:after:pointer-events-none has-[>[data-slot=kanban-board]:focus-visible]:after:absolute has-[>[data-slot=kanban-board]:focus-visible]:after:inset-0 has-[>[data-slot=kanban-board]:focus-visible]:after:z-raised has-[>[data-slot=kanban-board]:focus-visible]:after:ring-2 has-[>[data-slot=kanban-board]:focus-visible]:after:ring-inset has-[>[data-slot=kanban-board]:focus-visible]:after:ring-ring",
  )}>{board}</div> : board;
}

/** Header add action; provide a specific accessible label such as Add module to Todo. */
export interface KanbanColumnAddAction {
  label: string;
  onPress?: () => void;
}

export interface KanbanColumnProps extends Omit<ComponentProps<"section">, "children"> {
  /** Column name, shown as its heading. */
  name: string;
  /** Number of cards, shown after the name. */
  count: number | string;
  /** Status glyph before the name. @default "todo" */
  statusIcon?: StatusCategory;
  /** A workflow colour token, e.g. var(--status-in-progress). */
  statusColor?: string;
  /** A different measure; its label is available to assistive tech and in a tooltip. */
  secondaryCount?: { value: number | string; label: string };
  /** Explains the column in a tooltip on an info button beside the name. */
  tooltip?: string;
  /** Extra control or metadata at the end of the header. */
  trailing?: ReactNode;
  /** Shows a + button that adds a card to this column. */
  addAction?: KanbanColumnAddAction;
  /** Attach the app's droppable ref to the column body. */
  setNodeRef?: (node: HTMLElement | null) => void;
  /** A card is dragged over the column: highlights its body. */
  isOver?: boolean;
  /** Placement classes for the column's body. */
  bodyClassName?: string;
  /** The cards, 8px apart, or a `KanbanEmptyState`. Cards in a wrapper of your own are spaced by that wrapper. */
  children?: ReactNode;
}

/** The number is part of the name; labels such as "3 features in Todo" already say it. */
function secondaryCountName({ value, label }: { value: number | string; label: string }) {
  // Whole numbers only: the 2 in "Points planned for 2026" is not a count of 2.
  const number = String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}]|\\p{N}[.,])${number}(?![\\p{L}\\p{N}]|[.,]\\p{N})`, "u").test(label) ? label : `${label}: ${value}`;
}

/**
 * A status lane with a labelled header and independently scrolling body.
 * Width is the --kanban-column-width token, defaulting to 80 spacing units
 * (320px in the Kit theme). Directly in a board that is narrower than that, as on a
 * small phone, it is less, so the edge of the next lane shows; a width of your own
 * stays as it is. Override the token for a whole board, not each column's width utility. App drag/drop refs and state are optional.
 */
export function KanbanColumn({ name, count, statusIcon = "todo", statusColor, secondaryCount, tooltip, trailing, addAction,
  setNodeRef, isOver = false, bodyClassName, children, className, style, ...props }: KanbanColumnProps) {
  return (
    <section {...props} aria-label={props["aria-label"] ?? name} data-slot="kanban-column"
      style={{ width: "var(--kanban-column-width, min(calc(var(--spacing) * 80), var(--kanban-column-room, 100vw)))", ...style }}
      className={cn("relative flex h-full min-h-0 shrink-0 snap-start flex-col gap-1 rounded-card border border-border-subtle p-1.5", surfaceTier.lane, className)}>
      <div data-slot="kanban-column-header" className="flex h-(--size-step-8) shrink-0 items-center gap-2 px-1 text-body">
        <StatusIcon category={statusIcon} color={statusColor} />
        <span className="truncate font-medium text-foreground">{name}</span>
        <span className="text-xs tabular-nums text-foreground-tertiary">{count}</span>
        {tooltip ? <Tooltip content={tooltip} placement="bottom"><Button variant="ghost" size="icon-xs" aria-label={tooltip}><Icon as={Info} size="sm" tone="tertiary" /></Button></Tooltip> : null}
        <div className="flex flex-1 items-center justify-end gap-1">
          {secondaryCount ? <Tooltip content={secondaryCount.label} placement="bottom">
            <Button variant="ghost" size="xs" aria-label={secondaryCountName(secondaryCount)} className="text-xs tabular-nums text-foreground-tertiary">({secondaryCount.value})</Button>
          </Tooltip> : null}
          {trailing}
          {addAction ? <Button type="button" variant="ghost" size="icon-xs" aria-label={addAction.label} onPress={addAction.onPress}><Icon as={Plus} /></Button> : null}
        </div>
      </div>
      <div ref={setNodeRef} data-slot="kanban-column-body" data-over={isOver || undefined}
        className={cn("flex min-h-0 flex-1 flex-col overflow-hidden rounded-card transition-colors duration-(--duration-fast)", isOver && "bg-background-hover ring-2 ring-primary/20", bodyClassName)}>
        <div data-slot="kanban-column-scroll" className={cn("relative min-h-0 flex-1 overflow-y-auto p-1 scrollbar-subtle",
          // Cards placed straight in the lane are spaced by it. A wrapper of the app keeps its own layout.
          "has-[>[data-slot=kanban-card]]:grid has-[>[data-slot=kanban-card]]:grid-cols-1 has-[>[data-slot=kanban-card]]:content-start has-[>[data-slot=kanban-card]]:gap-2")}>{children}</div>
      </div>
    </section>
  );
}

/** Empty lane hint, creation action, or both; drop feedback takes their place while a card is over the lane. */
export function KanbanEmptyState({ isOver = false, message, onAction, actionLabel: actionLabelMessageOverride }: {
  /** A card is dragged over the column: shows "Drop here" instead of the message and the button. */
  isOver?: boolean;
  /** Text for a column without cards. With `onAction`, an empty text leaves only the button. */
  message: string;
  /** Shows an add button under the message. */
  onAction?: () => void;
  /** Text of the add button. @default "Add item" */
  actionLabel?: string;
}) {
  const t = useKitMessages();
  const actionLabel = actionLabelMessageOverride === undefined ? t("Add item") : actionLabelMessageOverride;
  const action = !isOver && onAction ? { onPress: onAction, children: <><Icon as={Plus} size="sm" />{actionLabel}</> } : undefined;
  if (action && !message) return <Button variant="ghost" size="sm" className="w-full justify-start text-foreground-tertiary" {...action} />;
  return <div data-slot="kanban-empty-state" role={isOver ? "status" : undefined}
    className={cn("flex min-h-(--size-step-24) flex-col items-center justify-center gap-1 rounded-card border border-dashed text-body", isOver ? "border-primary/40 text-primary-text" : "border-border-strong text-foreground-tertiary")}>
    {isOver ? t("Drop here") : message}
    {action ? <Button variant="ghost" size="sm" {...action} /> : null}
  </div>;
}

export { KanbanCard } from "./kanban-card";

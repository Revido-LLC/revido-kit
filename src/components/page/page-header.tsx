"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowLeft, MoreHorizontal, Plus } from "lucide-react";
import { Children, isValidElement, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn";
import { useViewportClass } from "../../lib/viewport-scope";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuSeparator, MenuTrigger } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import { ConversationOutlineMenu, jumpToQuestion, renderConversationOutlineMenu, type ConversationOutlineControlProps } from "../conversation/conversation-outline";
import {
  useActivePage,
  useIsDesktopBar,
  usePageContext,
  usePageRegistration,
  type PageRegistration,
} from "./page-context";
import { useMounted } from "../../lib/use-mounted";
import { useScrollFade } from "../../lib/use-scroll-fade";

/** A list page's item count after its title — the same badge on every page. */
export function PageCount({ count, title }: {
  /** The number to show. */
  count: number;
  /** What is counted, for the accessible name: "12 projects". */
  title: string }) {
  return (
    <Badge size="sm" tone="neutral" aria-label={`${count} ${title.toLowerCase()}`} className="min-w-(--size-step-5) justify-center tabular-nums">
      {count}
    </Badge>
  );
}

/**
 * Names the page in the `PageBar` (title, count, accessory, ancestors) and
 * renders nothing — for record pages whose body shows its own record heading
 * (an editable title, a hero). Outside a PageProvider it does nothing.
 */
export function PageTitle({ title, count, accessory, ancestors }: Omit<PageRegistration, "id" | "hasActions">) {
  const id = useId();
  usePageRegistration({ id, title, count, accessory, ancestors });
  return null;
}

/** A page action the bar can show as a button (desktop) or compactly (narrow screens). */
export interface PageAction {
  label: string;
  /** The primary action defaults to "+" — also its compact form below `md`. */
  icon?: ReactNode;
  onPress?: () => void;
  /** Navigates instead of pressing (Kit router). */
  href?: string;
  disabled?: boolean;
  /** Why a disabled action cannot run; shown in the control tooltip and description. */
  disabledReason?: string;
}

export interface PageHeaderProps {
  /** The page title. Inside a `PageBar` it becomes the bar's h1 (last breadcrumb). */
  title: string;
  /** Item count of a list page — the standard count badge after the title. Never repeat it in the body. */
  count?: number;
  /** Small extra after the title (status badge, star). Keep it short. */
  accessory?: ReactNode;
  /**
   * Keep the title and accessory on one row at every width; the title truncates.
   * `PageBar` always keeps the title and count/accessory on one row, so this only
   * affects a standalone header. @default "inline"
   */
  accessoryPlacement?: "below" | "inline";
  /**
   * The trail before the title when the route can't name it (folders, parent
   * records): replaces the PageBar's route-derived ancestors.
   */
  ancestors?: Array<{ label: string; href?: string }>;
  /**
   * One line under the title — only shown without a PageBar (standalone
   * header). Inside an app shell the bar has no description line: put
   * essential context in the page body.
   */
  description?: ReactNode;
  /**
   * The page's main action ("New deal"). A labelled button on the right of the
   * bar from `md` (where the sidebar shows); below `md` a "+" icon button after app controls (tooltip
   * and accessible name = label). Never an extra row.
   */
  primaryAction?: PageAction;
  /** Other page actions ("Export", "Automations"): buttons from `secondaryActionsFrom`, otherwise in the far-end ⋯ menu. */
  secondaryActions?: PageAction[];
  /** Actions kept inside one ⋯ menu at every width. */
  overflowActions?: PageAction[];
  /** Menu items before structured actions in the same ⋯, for example ConversationOutlineMenu. */
  overflowMenuLeading?: ReactNode;
  /** Width at which secondary actions become labelled buttons. @default "md" */
  secondaryActionsFrom?: "md" | "lg";
  /**
   * Custom page actions that can't be a `PageAction` (a dropdown trigger).
   * Prefer `primaryAction` / `secondaryActions`: custom actions need their own
   * row below `md`. View switches and filters belong in the `ViewToolbar`.
   */
  children?: ReactNode;
  className?: string;
}

function ActionButton({ action, primary }: { action: PageAction; primary?: boolean }) {
  return (
    <Button size="sm" variant={primary ? "primary" : "secondary"} href={action.href} onPress={action.onPress} disabled={action.disabled} disabledReason={action.disabledReason}>
      {action.icon ?? (primary ? <Plus /> : null)}
      {action.label}
    </Button>
  );
}

function OverflowMenu({ secondary, overflow, leading, className, compact = false }: { secondary: PageAction[]; overflow: PageAction[]; leading?: ReactNode; className?: string; compact?: boolean }) {
  const t = useKitMessages();
  const [open, setOpen] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const switchingView = useRef(false);
  const questionsEntryRef = useRef<HTMLDivElement>(null);
  const questionsBackRef = useRef<HTMLDivElement>(null);
  const outline = isValidElement<ConversationOutlineControlProps>(leading) && leading.type === ConversationOutlineMenu ? leading.props : null;
  const outlineLabel = outline?.label ?? t("Your questions");
  const switchView = (next: boolean) => {
    switchingView.current = true;
    setQuestionsOpen(next);
    requestAnimationFrame(() => { switchingView.current = false; });
  };
  useEffect(() => {
    if (!compact || !open || !questionsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      switchView(false);
      requestAnimationFrame(() => questionsEntryRef.current?.focus());
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [compact, open, questionsOpen]);
  // React Aria's collection only sees direct menu nodes, so unwrap the Kit
  // outline control before giving it to Menu.
  const leadingNode = isValidElement<ConversationOutlineControlProps>(leading) && leading.type === ConversationOutlineMenu
    ? renderConversationOutlineMenu({ ...leading.props, label: leading.props.label ?? t("Your questions") })
    : leading;
  if (!secondary.length && !overflow.length && !leadingNode) return null;
  return <span className={className}><MenuTrigger isOpen={open} onOpenChange={(next) => { if (!next && switchingView.current) return; setOpen(next); if (!next) setQuestionsOpen(false); }}><Button size="icon-xs" variant="ghost" aria-label={t("More page actions")}><MoreHorizontal /></Button><Menu key={questionsOpen ? "questions" : "actions"} placement="bottom end" aria-label={questionsOpen ? outlineLabel : t("More page actions")}>
    {compact && questionsOpen && outline ? <>
      <MenuItem key="back" ref={questionsBackRef} leading={{ kind: "icon", icon: <ArrowLeft className="rtl:rotate-180" /> }} onAction={() => { switchView(false); requestAnimationFrame(() => questionsEntryRef.current?.focus()); }}>{t("Back")}</MenuItem>
      <MenuSeparator />
      {outline.items.map((item) => <MenuItem key={item.targetId} onAction={() => { setOpen(false); setQuestionsOpen(false); jumpToQuestion(item, outline.scrollContainer); }}>{item.label}</MenuItem>)}
    </> : <>
    {secondary.map((action) => <MenuItem key={`secondary-${action.label}`} leading={{ kind: "icon", icon: action.icon }} href={action.href} onAction={action.onPress} isDisabled={action.disabled} disabledReason={action.disabledReason}>{action.label}</MenuItem>)}
    {secondary.length > 0 && overflow.length > 0 ? <MenuSeparator /> : null}
    {overflow.map((action) => <MenuItem key={`overflow-${action.label}`} leading={{ kind: "icon", icon: action.icon }} href={action.href} onAction={action.onPress} isDisabled={action.disabled} disabledReason={action.disabledReason}>{action.label}</MenuItem>)}
    {(secondary.length > 0 || overflow.length > 0) && leadingNode ? <MenuSeparator /> : null}
    {compact && outline ? <MenuItem key="questions" ref={questionsEntryRef} data-slot="page-questions-entry" onAction={() => { switchView(true); requestAnimationFrame(() => questionsBackRef.current?.focus()); }}>{outlineLabel}</MenuItem> : leadingNode}
    </>}
  </Menu></MenuTrigger></span>;
}

function CompactActions({ primary, secondary, overflow, leading }: { primary?: PageAction; secondary: PageAction[]; overflow: PageAction[]; leading?: ReactNode }) {
  return (
    <>
      {primary ? (
        <Tooltip content={primary.label}>
          <Button
            size="icon-xs"
            variant="primary"
            aria-label={primary.label}
            href={primary.href}
            onPress={primary.onPress}
            disabled={primary.disabled}
            disabledReason={primary.disabledReason}
          >
            {primary.icon ?? <Plus />}
          </Button>
        </Tooltip>
      ) : null}
      <OverflowMenu secondary={secondary} overflow={overflow} leading={leading} compact />
    </>
  );
}

/**
 * Declares the page: its title, count and page actions.
 *
 * Inside a `PageProvider` + `PageBar` shell it renders nothing of its own: the
 * title becomes the bar's h1; from `md` the actions are labelled buttons on the
 * right of the bar (secondary first, primary last); below `md` the primary
 * action becomes a "+" after app controls and the secondary ones join the far-end ⋯ menu —
 * no extra row. Only custom `children` actions still take a row below `md`.
 * The innermost PageHeader wins (a layout's header under a page's header).
 *
 * Without a PageProvider (simple apps, client portals) it renders a classic
 * header: h1 + count on the left, actions on the right.
 */
export function PageHeader({
  title,
  count,
  accessory,
  accessoryPlacement = "inline",
  ancestors,
  description,
  primaryAction,
  secondaryActions = [],
  overflowActions = [],
  overflowMenuLeading,
  secondaryActionsFrom = "md",
  children,
  className,
}: PageHeaderProps) {
  const id = useId();
  const context = usePageContext();
  const hasCustom = Children.toArray(children).length > 0;
  const hasStructured = Boolean(primaryAction) || secondaryActions.length > 0 || overflowActions.length > 0 || Boolean(overflowMenuLeading);
  usePageRegistration({ id, title, count, accessory, accessoryPlacement, hasActions: hasCustom || hasStructured, ancestors });
  const active = useActivePage();
  const mounted = useMounted();
  const isDesktop = useIsDesktopBar();
  const inRow = useViewportClass("sm:flex-row sm:items-center sm:justify-between", "at-sm:flex-row at-sm:items-center at-sm:justify-between");

  const fullActions = (
    <>
      {children}
      {secondaryActions.map((action) => <span key={action.label} className={secondaryActionsFrom === "lg" ? "hidden at-lg:inline-flex" : "inline-flex"}><ActionButton action={action} /></span>)}
      {secondaryActionsFrom === "lg" ? <OverflowMenu secondary={secondaryActions} overflow={overflowActions} leading={overflowMenuLeading} className="hidden at-md:inline-flex at-lg:hidden" /> : null}
      <OverflowMenu secondary={[]} overflow={overflowActions} leading={overflowMenuLeading} className={secondaryActionsFrom === "lg" ? "hidden at-lg:inline-flex" : "inline-flex"} />
      {primaryAction ? <ActionButton action={primaryAction} primary /> : null}
    </>
  );

  if (context) {
    // Before hydration nothing moves into the bar; custom actions reserve their row (no shift).
    if (!mounted) return hasCustom ? <CustomRow className={className} /> : null;
    if ((!hasCustom && !hasStructured) || active?.id !== id) return null;
    if (isDesktop) return context.actionsSlot ? createPortal(fullActions, context.actionsSlot) : null;
    return (
      <>
        {hasStructured && context.titleActionsSlot
          ? createPortal(<CompactActions primary={primaryAction} secondary={secondaryActions} overflow={overflowActions} leading={overflowMenuLeading} />, context.titleActionsSlot)
          : null}
        {hasCustom ? <CustomRow className={className}>{children}</CustomRow> : null}
      </>
    );
  }

  return (
    <div data-slot="page-header" className={cn("flex flex-col gap-3 pointer-coarse:gap-y-1", inRow, className)}>
      {/* max-w-full keeps a non-stretching parent (align-items: flex-start) from sizing this column to max-content, so the title can truncate. */}
      <div className="flex min-w-0 max-w-full flex-col gap-1">
        <div className={cn("flex min-w-0 items-center gap-2", accessoryPlacement === "inline" ? "flex-nowrap" : "flex-wrap")}>
          <h1 title={accessoryPlacement === "inline" ? title : undefined} className={cn("m-0 text-xl font-semibold text-foreground", accessoryPlacement === "inline" ? "min-w-0 truncate" : "break-words")}>{title}</h1>
          {count !== undefined ? <PageCount count={count} title={title} /> : null}
          {accessoryPlacement === "inline" && accessory ? <span className="flex shrink-0 items-center gap-2 whitespace-nowrap">{accessory}</span> : accessory}
        </div>
        {description ? <p className="m-0 text-body text-foreground-secondary">{description}</p> : null}
      </div>
      {hasCustom || hasStructured ? (
        <ActionsRow className="shrink-0 at-sm:justify-end">{fullActions}</ActionsRow>
      ) : null}
    </div>
  );
}

/** One row of actions that scrolls sideways, without a scrollbar, when they do not fit. */
function ActionsRow({ className, ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFade(ref);
  return <div {...props} ref={ref} className={cn(
    "flex items-center gap-2 overflow-x-auto [scrollbar-width:none] scroll-fade-x [&::-webkit-scrollbar]:hidden",
    // A row that scrolls also cuts off what reaches out of it above and below: room for the touch area of its buttons.
    "pointer-coarse:min-h-(--size-step-11)",
    className,
  )} />;
}

/** Below md, custom (non-structured) page actions keep one right-aligned row with reserved height. */
function CustomRow({ children, className }: { children?: ReactNode; className?: string }) {
  const untilDesktop = useViewportClass("md:hidden", "at-md:hidden");
  return (
    <ActionsRow data-slot="page-header-actions" className={cn("min-h-control-compact justify-end", untilDesktop, className)}>
      {children}
    </ActionsRow>
  );
}

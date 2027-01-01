"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowLeft, ChevronDown, ChevronUp, Copy, Maximize2, Minimize2, MoreHorizontal, X } from "lucide-react";
import { useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { interactiveMotion, surfaceTier } from "../../lib/surface-styles";
import { useMediaQuery } from "../../lib/use-media-query";
import { BreadcrumbCurrentActionContext, BreadcrumbParentContext } from "../../lib/breadcrumb-context";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { toast } from "../toast/toast";
import { Tooltip } from "../tooltip/tooltip";
import type { RecordAction, RecordDrawerProps } from "./record-drawer";

/** Navigation and closing are for the thumb in a narrow drawer. */
const iconSize = (narrow: boolean) => narrow ? "icon" : "icon-sm";

function HeaderAction({ action }: { action: RecordAction }) {
  const reasonId = useId();
  return <>
    <Tooltip content={action.disabledReason ?? action.label} shortcut={action.shortcut}>
      <Button variant="ghost" size="icon-sm" aria-label={action.label} aria-disabled={action.isDisabled || undefined} aria-describedby={action.disabledReason ? reasonId : undefined} onPress={() => { if (!action.isDisabled) action.onAction(); }}>
        {action.icon}
      </Button>
    </Tooltip>
    {action.disabledReason ? <span id={reasonId} className="sr-only">{action.disabledReason}</span> : null}
  </>;
}

/**
 * Breadcrumb + title chrome with bounded actions and fixed navigation controls.
 * Never repeat the ID (breadcrumb owns it) or any property shown in the properties bar.
 */
export function RecordHeader({ breadcrumb, recordId, title, actions = [], navigation, onBack, expanded, onExpandedChange, onClose, hasRail = false, narrow = false, tags }: Pick<RecordDrawerProps, "breadcrumb" | "recordId" | "title" | "actions" | "navigation" | "onBack"> & { expanded: boolean; onExpandedChange: (expanded: boolean) => void; onClose: () => void; hasRail?: boolean; narrow?: boolean; /** Beside the name of a narrow record. */ tags?: ReactNode }) {
  const t = useKitMessages();
  const phone = useMediaQuery("(width < 40rem)");
  const copyBusy = useRef(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const hasIdentity = Boolean(breadcrumb || recordId);
  /** The text of the title once it is scrolled out of sight in a narrow record: the toolbar says it then. */
  const [passed, setPassed] = useState<string | null>(null);
  const passedTitle = narrow && passed ? (typeof title === "string" ? title : passed) : null;
  useEffect(() => {
    const toolbar = toolbarRef.current;
    const element = titleRef.current;
    if (!narrow || !toolbar || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      const isAbove = !entry.isIntersecting && entry.boundingClientRect.bottom <= (entry.rootBounds?.top ?? 0) + 1;
      setPassed(isAbove ? (element.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")?.value ?? element.textContent ?? "").trim() || null : null);
    }, { root: toolbar.closest('[data-slot="record-scroll"]'), rootMargin: `-${toolbar.offsetHeight}px 0px 0px 0px` });
    observer.observe(element);
    return () => observer.disconnect();
  }, [narrow, hasIdentity]);
  const [copying, setCopying] = useState(false);
  const available = actions.filter((action) => !action.isHidden);
  const normal = available.filter((action) => action.tone !== "danger");
  const visible = narrow ? [] : normal.filter((action) => action.placement !== "menu").slice(0, 2);
  const overflow = [...normal.filter((action) => !visible.includes(action)), ...available.filter((action) => action.tone === "danger")];

  // Narrow, the toolbar shows the way up and the record's own name sits with its title, where both can be read in full.
  const nameByTitle = narrow && Boolean(recordId);
  // A drawer on a phone fills the screen already.
  const expandItem = narrow && !phone;
  const copyLink = recordId ? <Tooltip content={t("Copy link")}><Button data-slot="record-copy-link" variant="ghost" size="icon-xs" aria-label={t("Copy link")} aria-disabled={copying || undefined} aria-description={copying ? t("Copying link…") : undefined} className={cn("shrink-0", nameByTitle ? "text-foreground-tertiary [&_svg]:size-(--size-step-3-5)" : "opacity-100 group-hover/record-id:opacity-100 group-focus-within/record-id:opacity-100 [@media(hover:hover)]:opacity-0", interactiveMotion)} onPress={async () => {
    if (copyBusy.current) return;
    copyBusy.current = true;
    setCopying(true);
    try {
      // Resolve only on interaction: server-rendered callers can supply a pathname.
      await navigator.clipboard.writeText(new URL(recordId.copyValue, window.location.href).href);
      toast.success(t("Link to {label} copied", { label: recordId.label }));
    } catch {
      toast.error(t("Couldn't copy link"));
    } finally {
      copyBusy.current = false;
      setCopying(false);
    }
  }}><Copy /></Button></Tooltip> : null;
  const menu = overflow.length || expandItem ? <MenuTrigger>
    <Button variant="ghost" size={iconSize(narrow)} aria-label={t("More actions")}><MoreHorizontal /></Button>
    <Menu aria-label={t("Record actions")} placement="bottom end">
      {expandItem ? <MenuItem id="kit-expand" leading={{ kind: "icon", icon: expanded ? <Minimize2 /> : <Maximize2 /> }} onAction={() => onExpandedChange(!expanded)}>{expanded ? t("Collapse") : t("Expand")}</MenuItem> : null}
      {overflow.map((action) => <MenuItem key={action.id} id={action.id} leading={{ kind: "icon", icon: action.icon }} shortcut={action.shortcut} tone={action.tone} aria-disabled={action.isDisabled || undefined} description={action.disabledReason} onAction={() => { if (!action.isDisabled) action.onAction(); }}>{action.label}</MenuItem>)}
    </Menu>
  </MenuTrigger> : null;

  return <div data-slot="record-header" data-narrow={narrow || undefined} className={cn("@container shrink-0", narrow ? "contents" : "border-b border-border-subtle")}>
    {/* Crumbs and icon buttons have a hover box around them; their text and glyphs, not that box, line up with the
        gutter. */}
    {/* The toolbar stays on one row: ancestors that do not fit fold into the breadcrumb's menu, then the current name
        truncates, and narrow layouts fold actions into the menu. */}
    <div ref={toolbarRef} data-slot="record-header-toolbar" className={cn(narrow &&
      // position-exception: the toolbar of a narrow record stays while the record scrolls under it
      `sticky top-0 z-sticky border-b ${surfaceTier.overlay} transition-colors duration-(--duration-fast) ${passedTitle ? "border-border-subtle" : "border-transparent"}`, "flex min-w-0 gap-1 pe-[calc(var(--record-gutter)-var(--size-step-2))]", hasIdentity ? "py-2 record-phone:py-1.5 ps-[calc(var(--record-gutter)-var(--size-step-1-5))]" : "py-3 ps-(--record-gutter)",
      // A title of several lines: the buttons stay on the center line of its first one.
      !hasIdentity && typeof title === "string" ? "items-start" : "items-center")}>
      {onBack ? <Tooltip content={t("Back")}><Button variant="ghost" size={iconSize(narrow)} aria-label={t("Back")} onPress={onBack}><ArrowLeft aria-hidden className="rtl:rotate-180" /></Button></Tooltip> : null}
      {hasIdentity ? nameByTitle ? <div data-slot="record-parent" className="flex min-w-0 flex-1 items-center">
        {/* The way up stays in reach: only its name makes place for the title. */}
        <div className={cn("flex min-w-0", passedTitle && (onBack ? "hidden" : "shrink-0 [&_[data-slot=breadcrumb-parent]]:sr-only"))}><BreadcrumbParentContext.Provider value={onBack ? "name" : "back"}>{breadcrumb}</BreadcrumbParentContext.Provider></div>
        {passedTitle ? <span aria-hidden data-slot="record-toolbar-title" className="min-w-0 truncate text-body font-semibold text-foreground transition-opacity duration-(--duration-base) ease-standard motion-reduce:transition-none starting:opacity-0">{passedTitle}</span> : null}
      </div> : <div data-slot="record-identity" data-breadcrumb-fit="" className="group/record-id flex min-w-0 flex-1 items-center gap-0.5 overflow-hidden text-xs [&>*]:min-w-0 [&>*]:truncate [&>:not(nav):first-child]:ps-1.5">
        <BreadcrumbCurrentActionContext.Provider value={copyLink}>
          {breadcrumb ?? <RecordIdentity label={recordId?.label ?? ""} />}
        </BreadcrumbCurrentActionContext.Provider>
      </div> : <div data-slot="record-header-inline-title" className="min-w-0 flex-1">
        {typeof title === "string" ? <h2 className={cn("m-0 text-lg leading-tight font-semibold break-words text-foreground", narrow ? "py-[calc((var(--control-height-md)_-_1lh)/2)]" : "py-[calc((var(--control-height-sm)_-_1lh)/2)]")}>{title}</h2> : title}
      </div>}
      <div className="flex shrink-0 items-center gap-0.5">
        {visible.map((action) => <HeaderAction key={action.id} action={action} />)}
        {narrow ? null : menu}
        {navigation ? <div className={cn("flex items-center gap-0.5", !narrow && "border-s border-border-subtle ps-1")}>
          <span className="px-1 text-2xs whitespace-nowrap text-foreground-tertiary tabular-nums record-phone:text-xs">{t("{current} of {total}", { current: navigation.index + 1, total: navigation.total })}</span>
          <Tooltip content={t("Previous record")} shortcut="K"><Button variant="ghost" size={iconSize(narrow)} aria-label={t("Previous record")} disabled={navigation.index <= 0} onPress={navigation.onPrevious}><ChevronUp /></Button></Tooltip>
          <Tooltip content={t("Next record")} shortcut="J"><Button variant="ghost" size={iconSize(narrow)} aria-label={t("Next record")} disabled={navigation.index >= navigation.total - 1} onPress={navigation.onNext}><ChevronDown /></Button></Tooltip>
        </div> : null}
        {narrow ? menu : <Tooltip content={expanded ? t("Collapse") : t("Expand")} shortcut={expanded ? "Esc" : "↵"}><Button variant="ghost" size="icon-sm" aria-label={expanded ? t("Collapse") : t("Expand")} onPress={() => onExpandedChange(!expanded)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button></Tooltip>}
        <Tooltip content={t("Close")} shortcut="Esc"><Button variant="ghost" size={iconSize(narrow)} aria-label={t("Close")} onPress={onClose}><X /></Button></Tooltip>
      </div>
    </div>
    {hasIdentity ? <div data-slot="record-header-title" className={cn("min-w-0 px-(--record-gutter) pt-3 pb-5 record-phone:pt-1 record-phone:pb-3", hasRail && "@[44rem]:w-2/3 @[66rem]:w-[calc(100%-22rem)]")}>
      {nameByTitle ? <div data-slot="record-identity" className="flex min-w-0 flex-wrap items-center gap-x-0.5 gap-y-1 pb-1 text-xs text-foreground-tertiary"><span className="min-w-0 break-words">{recordId?.label}</span>{copyLink}{tags ? <span className="flex min-w-0 flex-wrap items-center gap-1 ps-1">{tags}</span> : null}</div> : null}
      <div ref={titleRef}>{typeof title === "string" ? <h2 className="m-0 text-2xl leading-tight font-semibold break-words text-foreground record-phone:text-xl record-phone:leading-tight record-phone:tracking-tight">{title}</h2> : title}</div>
    </div> : null}
  </div>;
}

function RecordIdentity({ label }: { label: string }) {
  const action = useContext(BreadcrumbCurrentActionContext);
  return <><span title={label} className="truncate font-medium text-foreground">{label}</span>{action}</>;
}

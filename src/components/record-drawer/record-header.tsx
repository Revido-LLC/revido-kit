"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { ArrowLeft, ChevronDown, ChevronUp, Copy, Maximize2, Minimize2, MoreHorizontal, X } from "lucide-react";
import { useContext, useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { interactiveMotion } from "../../lib/surface-styles";
import { BreadcrumbCurrentActionContext } from "../breadcrumbs/breadcrumbs";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { toast } from "../toast/toast";
import { Tooltip } from "../tooltip/tooltip";
import type { RecordAction, RecordDrawerProps } from "./record-drawer";

// Narrow layout: breadcrumb takes its own row and every action moves into the menu.
// Below the default drawer's smallest header (560px drawer minus its 2px border) so
// it always keeps one row; at or above the sm drawer's max (480px) so sm always stacks.
const NARROW_HEADER_WIDTH = 480;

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
export function RecordHeader({ breadcrumb, recordId, title, actions = [], navigation, onBack, expanded, onExpandedChange, onClose, hasRail = false }: Pick<RecordDrawerProps, "breadcrumb" | "recordId" | "title" | "actions" | "navigation" | "onBack"> & { expanded: boolean; onExpandedChange: (expanded: boolean) => void; onClose: () => void; hasRail?: boolean }) {
  const t = useKitMessages();
  const headerRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const copyBusy = useRef(false);
  const [copying, setCopying] = useState(false);
  useEffect(() => {
    if (!headerRef.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setNarrow(entry.contentRect.width < NARROW_HEADER_WIDTH);
    });
    observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);
  const available = actions.filter((action) => !action.isHidden);
  const normal = available.filter((action) => action.tone !== "danger");
  const visible = narrow ? [] : normal.filter((action) => action.placement !== "menu").slice(0, 2);
  const overflow = [...normal.filter((action) => !visible.includes(action)), ...available.filter((action) => action.tone === "danger")];
  const hasIdentity = Boolean(breadcrumb || recordId);

  return <div ref={headerRef} data-slot="record-header" className="@container shrink-0 border-b border-border-subtle">
    {/* The toolbar stays on one row: identity truncates, and narrow layouts fold actions into the menu. */}
    <div data-slot="record-header-toolbar" className={cn("flex min-w-0 items-center gap-1 px-6", hasIdentity ? "py-2" : "py-3")}>
      {onBack ? <Tooltip content={t("Back")}><Button variant="ghost" size="icon-sm" aria-label={t("Back")} onPress={onBack}><ArrowLeft aria-hidden className="rtl:rotate-180" /></Button></Tooltip> : null}
      {hasIdentity ? <div data-slot="record-identity" className="group/record-id flex min-w-0 flex-1 items-center gap-0.5 overflow-hidden text-xs [&>*]:min-w-0 [&>*]:truncate">
        <BreadcrumbCurrentActionContext.Provider value={recordId ? <Tooltip content={t("Copy link")}><Button data-slot="record-copy-link" variant="ghost" size="icon-xs" aria-label={t("Copy link")} aria-disabled={copying || undefined} aria-description={copying ? t("Copying link…") : undefined} className={cn("shrink-0 opacity-100 group-hover/record-id:opacity-100 group-focus-within/record-id:opacity-100 [@media(hover:hover)]:opacity-0", interactiveMotion)} onPress={async () => {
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
        }}><Copy /></Button></Tooltip> : null}>
          {breadcrumb ?? <RecordIdentity label={recordId?.label ?? ""} />}
        </BreadcrumbCurrentActionContext.Provider>
      </div> : <div data-slot="record-header-inline-title" className="min-w-0 flex-1">
        {typeof title === "string" ? <h2 title={title} className="m-0 truncate text-lg leading-tight font-semibold text-foreground">{title}</h2> : title}
      </div>}
      <div className="flex shrink-0 items-center gap-0.5">
        {visible.map((action) => <HeaderAction key={action.id} action={action} />)}
        {overflow.length ? <MenuTrigger>
          <Button variant="ghost" size="icon-sm" aria-label={t("More actions")}><MoreHorizontal /></Button>
          <Menu aria-label={t("Record actions")} placement="bottom end">
            {overflow.map((action) => <MenuItem key={action.id} id={action.id} leading={{ kind: "icon", icon: action.icon }} shortcut={action.shortcut} tone={action.tone} aria-disabled={action.isDisabled || undefined} description={action.disabledReason} onAction={() => { if (!action.isDisabled) action.onAction(); }}>{action.label}</MenuItem>)}
          </Menu>
        </MenuTrigger> : null}
        {navigation ? <div className="flex items-center gap-0.5 border-s border-border-subtle ps-1">
          <span className="px-1 text-2xs whitespace-nowrap text-foreground-tertiary tabular-nums">{t("{current} of {total}", { current: navigation.index + 1, total: navigation.total })}</span>
          <Tooltip content={t("Previous record")} shortcut="K"><Button variant="ghost" size="icon-sm" aria-label={t("Previous record")} disabled={navigation.index <= 0} onPress={navigation.onPrevious}><ChevronUp /></Button></Tooltip>
          <Tooltip content={t("Next record")} shortcut="J"><Button variant="ghost" size="icon-sm" aria-label={t("Next record")} disabled={navigation.index >= navigation.total - 1} onPress={navigation.onNext}><ChevronDown /></Button></Tooltip>
        </div> : null}
        <Tooltip content={expanded ? t("Collapse") : t("Expand")} shortcut={expanded ? "Esc" : "↵"}><Button variant="ghost" size="icon-sm" aria-label={expanded ? t("Collapse") : t("Expand")} onPress={() => onExpandedChange(!expanded)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button></Tooltip>
        <Tooltip content={t("Close")} shortcut="Esc"><Button variant="ghost" size="icon-sm" aria-label={t("Close")} onPress={onClose}><X /></Button></Tooltip>
      </div>
    </div>
    {hasIdentity ? <div data-slot="record-header-title" className={cn("min-w-0 px-6 pt-3 pb-5", hasRail && "@[44rem]:w-2/3 @[66rem]:w-[calc(100%-22rem)]")}>
      {typeof title === "string" ? <h2 className="m-0 text-2xl leading-tight font-semibold break-words text-foreground">{title}</h2> : title}
    </div> : null}
  </div>;
}

function RecordIdentity({ label }: { label: string }) {
  const action = useContext(BreadcrumbCurrentActionContext);
  return <><span title={label} className="truncate font-medium text-foreground">{label}</span>{action}</>;
}

"use client";

import { ArrowLeft, ChevronDown, ChevronUp, Maximize2, Minimize2, MoreHorizontal, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import type { RecordAction, RecordDrawerProps } from "./record-drawer";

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

/** Record chrome: breadcrumbs, bounded actions and fixed navigation controls. */
export function RecordHeader({ breadcrumb, title, titleAccessory, actions = [], navigation, onBack, expanded, onExpandedChange, onClose }: Pick<RecordDrawerProps, "breadcrumb" | "title" | "titleAccessory" | "actions" | "navigation" | "onBack"> & { expanded: boolean; onExpandedChange: (expanded: boolean) => void; onClose: () => void }) {
  const headerRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    if (!headerRef.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setNarrow(entry.contentRect.width < 560);
    });
    observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);
  const available = actions.filter((action) => !action.isHidden);
  const normal = available.filter((action) => action.tone !== "danger");
  const visible = narrow ? [] : normal.slice(0, 2);
  const overflow = [...normal.slice(visible.length), ...available.filter((action) => action.tone === "danger")];

  return <div ref={headerRef} data-slot="record-header" className="shrink-0 border-b border-border-subtle">
    <div className="flex min-w-0 flex-wrap items-center gap-1 px-4 py-2">
      {onBack ? <Tooltip content="Back"><Button variant="ghost" size="icon-sm" aria-label="Back" onPress={onBack}><ArrowLeft /></Button></Tooltip> : null}
      {breadcrumb ? <div className={cn("min-w-0 flex-1 text-xs", narrow && "basis-full pb-1")}>{breadcrumb}</div> : <div className="flex-1" />}
      <div className="ml-auto flex shrink-0 items-center gap-0.5">
        {visible.map((action) => <HeaderAction key={action.id} action={action} />)}
        {overflow.length ? <MenuTrigger>
          <Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal /></Button>
          <Menu aria-label="Record actions" placement="bottom end">
            {overflow.map((action) => <MenuItem key={action.id} id={action.id} icon={action.icon} shortcut={action.shortcut} tone={action.tone} aria-disabled={action.isDisabled || undefined} description={action.disabledReason} onAction={() => { if (!action.isDisabled) action.onAction(); }}>{action.label}</MenuItem>)}
          </Menu>
        </MenuTrigger> : null}
        {navigation ? <div className="flex items-center gap-0.5 border-l border-border-subtle pl-1">
          <span className="px-1 text-2xs whitespace-nowrap text-foreground-tertiary tabular-nums">{navigation.index + 1} of {navigation.total}</span>
          <Tooltip content="Previous record" shortcut="K"><Button variant="ghost" size="icon-sm" aria-label="Previous record" disabled={navigation.index <= 0} onPress={navigation.onPrevious}><ChevronUp /></Button></Tooltip>
          <Tooltip content="Next record" shortcut="J"><Button variant="ghost" size="icon-sm" aria-label="Next record" disabled={navigation.index >= navigation.total - 1} onPress={navigation.onNext}><ChevronDown /></Button></Tooltip>
        </div> : null}
        <Tooltip content={expanded ? "Collapse" : "Expand"} shortcut={expanded ? "Esc" : "↵"}><Button variant="ghost" size="icon-sm" aria-label={expanded ? "Collapse" : "Expand"} onPress={() => onExpandedChange(!expanded)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button></Tooltip>
        <Tooltip content="Close" shortcut="Esc"><Button variant="ghost" size="icon-sm" aria-label="Close" onPress={onClose}><X /></Button></Tooltip>
      </div>
    </div>
    <div className="min-w-0 space-y-2 px-6 pt-3 pb-5">
      {typeof title === "string" ? <h2 className="text-2xl leading-tight font-semibold break-words text-foreground">{title}</h2> : title}
      {titleAccessory ? <div data-slot="record-title-accessory" className="flex flex-wrap items-center gap-2 text-xs text-foreground-tertiary">{titleAccessory}</div> : null}
    </div>
  </div>;
}

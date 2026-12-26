"use client";

import { useKitMessages } from "../providers/kit-messages";
import { createPortal } from "react-dom";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ListBox } from "react-aria-components";
import { ChevronRight } from "lucide-react";
import { SelectItem } from "../components/select/select";
import { kitLayerStyle, popoverSurface } from "../lib/overlay";
import { choice, choiceButton } from "../lib/chip-styles";
import { cn } from "../lib/cn";
import type { SuggestionMenuState } from "./extensions/suggestions";

export type MenuPlacement = "auto" | "top" | "bottom";
export interface SuggestionLayout { top: number; left: number; width: number; height: number; side: "top" | "bottom" }

/** Coordinates are CSS pixels in the visual viewport used by the on-screen keyboard. */
export function suggestionLayout(caret: Pick<DOMRect, "left" | "top" | "bottom">, viewport: { left: number; top: number; width: number; height: number }, placement: MenuPlacement, contentHeight = Infinity, anchor?: Pick<DOMRect, "top">): SuggestionLayout {
  const top = viewport.top;
  const bottom = top + viewport.height;
  const aboveEdge = Math.min(caret.top, anchor?.top ?? caret.top);
  const above = Math.max(0, aboveEdge - top);
  const below = Math.max(0, bottom - caret.bottom);
  const side = placement === "auto" ? (above >= below ? "top" : "bottom") : placement;
  const room = side === "top" ? above : below;
  const height = Math.max(0, Math.min(320, room - 12, contentHeight));
  const width = Math.max(0, Math.min(320, viewport.width - 16));
  const left = Math.max(viewport.left + 8, Math.min(caret.left, viewport.left + viewport.width - width - 8));
  const y = side === "top" ? Math.max(top + 8, aboveEdge - height - 4) : Math.min(bottom - height - 8, caret.bottom + 4);
  return { top: y, left, width, height, side };
}

/** Width in px of the More control (`--size-step-14`), which covers the end of an overflowing filter row. */
const MORE_FILTERS_WIDTH = 56;

/** The filter row measured along the reading direction: a right-to-left row starts at its right edge and reports a negative `scrollLeft`. */
function measureFilterRow(row: HTMLElement) {
  const bounds = row.getBoundingClientRect();
  const isRtl = getComputedStyle(row).direction === "rtl";
  const scrolled = Math.abs(row.scrollLeft);
  return {
    scrolled,
    hasMore: row.scrollWidth - row.clientWidth - scrolled > 1,
    width: bounds.width,
    clearWidth: row.clientWidth - MORE_FILTERS_WIDTH,
    /** Where a filter shows now, from the start edge of the row. */
    place: (filter: HTMLElement) => {
      const box = filter.getBoundingClientRect();
      return isRtl ? { start: bounds.right - box.right, end: bounds.right - box.left } : { start: box.left - bounds.left, end: box.right - bounds.left };
    },
    toScrollLeft: (offset: number) => isRtl ? -offset : offset,
  };
}

export function SuggestionMenu({ state, label, optionPrefix, children, className, footer, placement = "auto", anchorRef }: {
  state: SuggestionMenuState;
  label: string;
  optionPrefix: string;
  children?: ReactNode;
  className?: string;
  footer?: ReactNode;
  placement?: MenuPlacement;
  anchorRef?: RefObject<HTMLElement | null>;
}) {
  const t = useKitMessages();
  const id = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const filterScroll = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<SuggestionLayout | null>(null);
  const [fade, setFade] = useState(false);
  const [partialFilters, setPartialFilters] = useState<string[]>([]);
  const measureFilterOverflow = () => {
    const row = filterScroll.current;
    if (!row) return;
    const { hasMore, width, place } = measureFilterRow(row);
    const end = width - (hasMore ? MORE_FILTERS_WIDTH : 0);
    const partial = [...row.querySelectorAll<HTMLElement>("[data-filter-id]")]
      .filter((button) => { const at = place(button); return at.start < -1 || at.end > end + 1; })
      .map((button) => button.dataset.filterId!);
    setFade(hasMore);
    setPartialFilters(partial);
  };
  const viewport = () => {
    const visual = window.visualViewport;
    return visual ? { left: visual.offsetLeft, top: visual.offsetTop, width: visual.width, height: visual.height } : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
  };
  const position = () => {
    const menu = menuRef.current;
    const caret = state.rect?.();
    if (!menu || !caret) return;
    const panel = state.editor.view.dom.closest('[data-slot="sheet-panel"]');
    const hostTop = panel?.getBoundingClientRect().top ?? 0;
    const height = menu.getBoundingClientRect().height;
    menu.style.top = `${suggestionLayout(caret, viewport(), placement, height, anchorRef?.current?.getBoundingClientRect()).top - hostTop}px`;
  };
  const measure = () => {
    const caret = state.rect?.();
    if (!caret) return;
    const next = suggestionLayout(caret, viewport(), placement, Infinity, anchorRef?.current?.getBoundingClientRect());
    setLayout((previous) => previous && previous.top === next.top && previous.left === next.left && previous.width === next.width && previous.height === next.height && previous.side === next.side ? previous : next);
    position();
  };
  useLayoutEffect(measure, [state, placement, anchorRef]);
  // The list sizes itself under the cap; place the actual box before paint.
  useLayoutEffect(position);
  useEffect(() => {
    if (!menuRef.current || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(position);
    observer.observe(menuRef.current);
    return () => observer.disconnect();
  }, [state, placement, anchorRef, Boolean(layout)]);
  useEffect(() => {
    const visual = window.visualViewport;
    visual?.addEventListener("resize", measure);
    visual?.addEventListener("scroll", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => { visual?.removeEventListener("resize", measure); visual?.removeEventListener("scroll", measure); window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); };
  }, [state, placement, anchorRef]);
  useEffect(() => {
    const textbox = state.editor.view.dom;
    textbox.focus();
    textbox.setAttribute("aria-controls", id);
    const option = state.items[state.index];
    if (option) textbox.setAttribute("aria-activedescendant", `${optionPrefix}-${state.index}`);
    else textbox.removeAttribute("aria-activedescendant");
    return () => { textbox.removeAttribute("aria-controls"); textbox.removeAttribute("aria-activedescendant"); };
  }, [state, id, optionPrefix]);
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !state.editor.view.dom.contains(target)) state.dismiss();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [state]);
  useEffect(() => {
    const option = state.items[state.index];
    if (option) document.getElementById(`${optionPrefix}-${state.index}`)?.scrollIntoView({ block: "nearest" });
  }, [state.index, state.items, layout?.side, optionPrefix]);
  const short = (layout?.height ?? 320) < 160;
  const portalHost = typeof document === "undefined" ? null : state.editor.view.dom.closest('[data-slot="sheet"]') ?? document.body;
  const panel = state.editor.view.dom.closest('[data-slot="sheet-panel"]');
  const hostRect = panel?.getBoundingClientRect() ?? { top: 0, left: 0 };
  const filters = state.filters ?? [];
  useEffect(() => {
    const row = filterScroll.current;
    const selected = row?.querySelector('[aria-pressed="true"]') as HTMLElement | null;
    if (!row || !selected) return;
    // Stop short of the More control: a selected filter under it would be hidden. Scroll offsets round, so
    // measure exactly and round away from the edge, or a sliver stays covered.
    const { scrolled, clearWidth, place, toScrollLeft } = measureFilterRow(row);
    const { start, end } = place(selected);
    if (start < 0) row.scrollLeft = toScrollLeft(Math.floor(scrolled + start));
    else if (end > clearWidth) row.scrollLeft = toScrollLeft(Math.ceil(scrolled + end) - clearWidth);
    measureFilterOverflow();
  }, [state.filterId, layout?.width]);
  const typeWords = filters.flatMap((filter) => filter.typeWords ?? []).join(", ");
  const filterRow = filters.length ? <div role="group" aria-label={t("Filter by type")} aria-description={t("Or type a type word and a space, like {example}. Type words: {words}. Control, Shift and the arrow keys change the filter.", { example: filters.some((filter) => filter.id === "deals") ? "deal acme" : "doc onboarding", words: typeWords })} className="relative shrink-0 border-b border-border-subtle">
    <div ref={filterScroll} onScroll={measureFilterOverflow} className="flex gap-1 overflow-x-auto whitespace-nowrap p-1.5 pe-16 scrollbar-subtle">
      {[{ id: "all", label: t("All") }, ...filters].map((filter) => <button key={filter.id} type="button" data-filter-id={filter.id} aria-pressed={(state.filterId ?? "all") === filter.id} onPointerDown={(event) => event.preventDefault()} onClick={() => state.setFilter?.(filter.id)} className={cn(choiceButton, "h-(--size-step-6) px-2.5", (state.filterId ?? "all") === filter.id ? choice.on : choice.off, partialFilters.includes(filter.id) && "invisible")}>{filter.label}</button>)}
    </div>{fade ? <button type="button" aria-label={t("More filters")} onPointerDown={(event) => event.preventDefault()}
      onClick={() => { const row = filterScroll.current; if (!row) return;
        const { scrolled, clearWidth, place, toScrollLeft } = measureFilterRow(row);
        const next = [...row.querySelectorAll<HTMLElement>("[data-filter-id]")].map(place).find(({ end }) => end > clearWidth + 1);
        row.scrollTo({ left: toScrollLeft(next ? scrolled + next.start - 6 : scrolled + row.clientWidth / 2), behavior: "smooth" }); }}
      className="absolute inset-y-0 end-0 inline-flex w-(--size-step-14) items-center justify-center gap-0.5 bg-linear-to-l from-popover from-75% to-popover/90 rtl:bg-linear-to-r text-xs font-medium text-foreground-secondary hover:text-foreground focus-visible:outline focus-visible:outline-ring">{t("More")} <ChevronRight className="size-(--size-step-3) rtl:rotate-180" aria-hidden="true" /></button> : null}
  </div> : null;
  const loading = state.loading && !state.items.length;
  const filterName = filters.find((filter) => filter.id === state.filterId)?.label.toLowerCase();
  const noMatch = state.query
    ? filterName ? t('No {label} match "{query}"', { label: filterName, query: state.query }) : t('No results match "{query}"', { query: state.query })
    : filterName ? t("No {label} yet", { label: filterName }) : t("No results yet");
  const results = <ListBox id={id} aria-label={label} render={(props) => <div {...props} aria-busy={state.loading || undefined} />} selectionMode="none" className={cn("min-h-0 p-1 outline-none", short ? "overflow-visible" : "flex-[0_1_auto] overflow-y-auto")} onAction={(key) => state.choose(state.items.findIndex((item) => item.id === key))}>
    {children ?? state.items.map((item, index) => <SelectItem key={item.id} id={item.id} textValue={item.label} description={item.description} leading={item.leading ?? (item.icon ? { kind: "icon", icon: item.icon } : undefined)} render={(props) => "href" in props ? <a {...props} id={`${optionPrefix}-${index}`} aria-labelledby={undefined} aria-label={[item.label, item.description].filter(Boolean).join(", ")} /> : <div {...props} id={`${optionPrefix}-${index}`} aria-labelledby={undefined} aria-label={[item.label, item.description].filter(Boolean).join(", ")} />} className={cn("min-w-0 pointer-coarse:min-h-(--size-step-11)", index === state.index && "bg-background-hover")}><span className="block min-w-0 truncate" title={item.label}>{item.render ?? item.label}</span></SelectItem>)}
  </ListBox>;
  return !portalHost || !layout ? null : createPortal(<div ref={menuRef} data-slot="editor-suggestion-menu" data-side={layout.side} data-short={short || undefined} aria-label={label} className={cn(popoverSurface, "fixed z-popover flex flex-col overflow-hidden rounded-control border border-border-subtle bg-popover text-popover-foreground shadow-popover transition-none", className)} style={{ ...kitLayerStyle, top: layout.top - hostRect.top, left: layout.left - hostRect.left, width: layout.width, maxHeight: layout.height }}>
    {short ? <div className="min-h-0 flex-[0_1_auto] overflow-y-auto">{filterRow}{results}</div> : <><div className="shrink-0 px-2 pt-2 text-xs font-semibold">{label}</div>{filterRow}{results}</>}
    {loading ? <div role="status" className="px-2 py-2 text-sm text-foreground-tertiary">{state.loadingLabel ?? t("Searching…")}</div> : null}
    {state.noMatch ? <div role="status" className="px-2 py-2 text-sm text-foreground-tertiary">{noMatch}</div> : null}
    {state.trigger === "@" && !state.query && filters.length && !short ? <div className="px-2 py-1 text-xs text-foreground-tertiary">{t(filters.some((filter) => filter.id === "deals") ? "Tip: type deal acme to search deals only" : "Tip: type doc onboarding to search docs only")}</div> : null}
    {state.announcement ? <div role="status" aria-live="polite" className={state.announcement.startsWith("Pick an option") ? "px-2 py-1 text-xs text-foreground-tertiary" : "sr-only"}>{state.announcement}</div> : null}
    {state.trigger === "/" && !state.items.some((item) => !item.id.startsWith("__")) ? null : <div className="[&_a]:rounded-control [&_a]:text-foreground-secondary [&_a]:underline [&_a]:underline-offset-2 [&_a]:outline-none [@media(hover:hover)]:[&_a:hover]:text-foreground [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-ring">{footer ?? state.footer}</div>}
  </div>, portalHost);
}

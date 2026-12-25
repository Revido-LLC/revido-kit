"use client";

import { Extension, Node, mergeAttributes, type Range } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { useSyncExternalStore } from "react";
import { isSafeRichUrl } from "../codec/schema";
import { recordChipClassName } from "../../components/records/record-chip-style";
import { ReferenceChip } from "../reference-chip";
import type { ReferenceAttrs, ReferenceSource, ReferenceTriggerMenu } from "../types";
import type { ReferenceSuggestionGroup, SuggestionBridge, SuggestionItem } from "./suggestions";
import { suggestionKeyDown } from "./suggestions";

/** One atom for every app-owned identity; labels survive missing source configuration. */
export function createReferences(getSources: () => ReferenceSource[]) {
  const listeners = new Set<() => void>();
  function ReferenceView({ node, editor }: NodeViewProps) {
    const sources = useSyncExternalStore(
      (notify) => { listeners.add(notify); return () => { listeners.delete(notify); }; },
      getSources,
      getSources,
    );
    return <NodeViewWrapper as="span" contentEditable={false} data-slot="editor-reference">
      <ReferenceChip attrs={node.attrs as ReferenceAttrs} sources={sources} editable={editor.isEditable} />
    </NodeViewWrapper>;
  }
  return Node.create({
    name: "reference",
    group: "inline",
    inline: true,
    atom: true,
    selectable: true,
    addAttributes() {
      return { type: { default: "user" }, id: { default: "" }, label: { default: "" },
        // Legacy document aliases are needed for byte-identical Markdown output.
        target: { default: null }, alias: { default: null } };
    },
    parseHTML() {
      return [{ tag: '[data-type="reference"]', getAttrs: (element) => {
        const type = element.getAttribute("data-reference-type");
        const id = element.getAttribute("data-id");
        const label = element.getAttribute("data-label");
        // Pasted HTML can claim to be a reference without carrying its identity.
        // Let its visible text paste normally rather than saving an invalid atom.
        return type && id && label !== null ? { type, id, label } : false;
      } }];
    },
    renderHTML({ node, HTMLAttributes }) {
      return ["span", mergeAttributes(HTMLAttributes, {
        "data-type": "reference", "data-reference-type": node.attrs.type,
        "data-id": node.attrs.id, "data-label": node.attrs.label,
        class: recordChipClassName,
      }), String(node.attrs.label)];
    },
    addNodeView() { return ReactNodeViewRenderer(ReferenceView); },
    addProseMirrorPlugins() {
      return [new Plugin({ view: () => ({ update: () => listeners.forEach((notify) => notify()) }) })];
    },
  });
}

/** Runtime results are namespaced because two sources can use the same record id. */
export interface ReferenceSuggestionItem extends SuggestionItem {
  sourceId: string;
  attrs: ReferenceAttrs;
}

/** Debounced parallel lookup with cancellation and independently completing groups. */
export class ReferenceSearch {
  private controller?: AbortController;
  private timer?: ReturnType<typeof setTimeout>;
  start(query: string, sources: ReferenceSource[], publish: (groups: ReferenceSuggestionGroup[]) => void, types?: string[]) {
    this.cancel();
    const controller = new AbortController();
    this.controller = controller;
    let groups: ReferenceSuggestionGroup[] = sources.map((source) => ({ id: source.id, label: source.label, icon: source.icon, loading: true, items: [] }));
    publish(groups);
    this.timer = setTimeout(() => {
      sources.forEach((source, index) => {
        // Defer invocation too: synchronous consumer failures behave like rejected searches.
        void Promise.resolve().then(() => source.search(query, { signal: controller.signal, ...(types ? { types } : {}) })).then((results) => {
          if (controller.signal.aborted) return;
          const items: ReferenceSuggestionItem[] = results.map((item) => ({
            id: `${encodeURIComponent(source.id)}:${encodeURIComponent(item.id)}`, label: item.label,
            description: item.description, icon: isSafeRichUrl(item.avatar) ? <img src={item.avatar} alt="" className="size-(--size-step-5) rounded-pill object-cover" /> : source.icon,
            render: source.renderItem?.(item), leading: item.leading, sourceId: source.id,
            attrs: { type: source.id, id: item.id, label: item.label },
          }));
          groups = groups.map((group, groupIndex) => groupIndex === index ? { ...group, loading: false, items } : group);
          publish(groups);
        }).catch(() => {
          if (controller.signal.aborted) return;
          groups = groups.map((group, groupIndex) => groupIndex === index ? { ...group, loading: false, error: true, items: [] } : group);
          publish(groups);
        });
      });
    }, 150);
  }
  cancel() {
    this.controller?.abort();
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.controller = undefined;
    this.timer = undefined;
  }
}

interface ReferenceMatch { trigger: string; query: string; range: Range }
/** Match configured triggers only at a block boundary or after whitespace. */
export function findReferenceMatch(state: EditorState, sources: ReferenceSource[], menus: Record<string, ReferenceTriggerMenu> = {}): ReferenceMatch | null {
  if (!state.selection.empty || state.selection.$from.parent.type.spec.code || state.selection.$from.marks().some((mark) => mark.type.name === "code")) return null;
  const { $from } = state.selection;
  const text = $from.parent.textBetween(0, $from.parentOffset, "\uFFFC", "\uFFFC");
  const triggers = [...new Set(sources.map((source) => source.trigger ?? "@"))].filter((trigger): trigger is string => Boolean(trigger)).sort((a, b) => b.length - a.length);
  for (const trigger of triggers) {
    const index = text.lastIndexOf(trigger);
    if (index < 0 || (index > 0 && !/\s/.test(text[index - 1]!))) continue;
    const query = text.slice(index + trigger.length);
    if (query.includes("\uFFFC")) continue;
    const typeWords = menus[trigger]?.filters?.flatMap((filter) => filter.typeWords ?? []) ?? [];
    const typeWord = query.match(/^([^\s]+) ([^\s]*)$/);
    const allowedSpace = trigger === "@" && typeWord && typeWords.some((word) => word.toLowerCase() === typeWord[1]!.toLowerCase());
    if ((/\s/.test(query) && !allowedSpace) || query.includes(trigger)) continue;
    if ((trigger === "$" || trigger === "/") && (query && !/^\p{L}/u.test(query))) continue;
    if (trigger === "/" && /[/.]/.test(query)) continue;
    if (sources.filter((source) => (source.trigger ?? "@") === trigger).some((source) => source.canOpen?.(query[0] ?? "") === false)) continue;
    return { trigger, query, range: { from: $from.start() + index, to: $from.pos } };
  }
  return null;
}

interface ReferencePluginState { match: ReferenceMatch | null; dismissed: number | null; pasted: number[] }
const referenceKey = new PluginKey<ReferencePluginState>("kit-reference");

/** One dynamic registry plugin supports shared @ and dedicated app/project triggers. */
export function createReferenceSuggestions(options: { bridge: SuggestionBridge; sources: () => ReferenceSource[]; menus?: () => Record<string, ReferenceTriggerMenu> }) {
  return Extension.create({
    name: "kit-reference-search",
    addProseMirrorPlugins() {
      const editor = this.editor;
      const search = new ReferenceSearch();
      let lastSources = options.sources();
      let activeFilter = "all";
      let manualFilter = false;
      let activeStart: number | null = null;
      let lastQuery = "";
      let announcement = "";
      return [new Plugin<ReferencePluginState>({
        key: referenceKey,
        state: {
          init: () => ({ match: null, dismissed: null, pasted: [] }),
          apply: (transaction, previous, _old, state) => {
            const pasted = previous.pasted.map((position) => transaction.mapping.mapResult(position)).filter((result) => !result.deleted).map((result) => result.pos);
            if (transaction.getMeta("paste") || transaction.getMeta("uiEvent") === "paste") {
              transaction.steps.forEach((step, stepIndex) => {
                const map = step.getMap();
                map.forEach((_oldStart, _oldEnd, newStart, newEnd) => {
                  const remaining = transaction.mapping.slice(stepIndex + 1);
                  const start = remaining.map(newStart, -1);
                  const end = remaining.map(newEnd, 1);
                  state.doc.nodesBetween(start, end, (node, position) => {
                    if (!node.isText) return;
                    [...(node.text ?? "").matchAll(/[@$/]/g)].forEach((found) => {
                      const triggerPosition = position + found.index;
                      if (triggerPosition >= start && triggerPosition < end) pasted.push(triggerPosition);
                    });
                  });
                });
              });
            }
            if (transaction.getMeta(referenceKey)?.dismiss) return { match: null, dismissed: previous.match?.range.from ?? null, pasted };
            const match = editor.isEditable ? findReferenceMatch(state, options.sources(), options.menus?.()) : null;
            return { match: match?.range.from === previous.dismissed || (match && pasted.includes(match.range.from)) ? null : match, dismissed: match ? previous.dismissed : null, pasted };
          },
        },
        props: { handleKeyDown: (_, event) => options.bridge.current?.kind === "reference" ? suggestionKeyDown(options.bridge, event) : false },
        view: () => ({
          update: (view, previousState) => {
            const match = referenceKey.getState(view.state)?.match;
            const previous = referenceKey.getState(previousState)?.match;
            const sources = options.sources();
            const registryChanged = sources !== lastSources;
            lastSources = sources;
            if (!registryChanged && JSON.stringify(match) === JSON.stringify(previous)) return;
            search.cancel();
            if (!match) {
              if (options.bridge.current?.kind === "reference") options.bridge.publish(null);
              return;
            }
            if (view.composing) return;
            if (activeStart !== match.range.from) { activeStart = match.range.from; activeFilter = "all"; manualFilter = false; lastQuery = ""; }
            const menu = options.menus?.()[match.trigger];
            const filters = menu?.filters ?? [];
            const word = match.query.match(/^([^\s]+) ([^\s]*)$/);
            const wordFilter = word && filters.find((filter) => filter.typeWords?.some((entry) => entry.toLowerCase() === word[1]!.toLowerCase()));
            if (manualFilter && /^\S+ $/.test(lastQuery) && match.query === lastQuery.slice(0, -1)) { manualFilter = false; activeFilter = "all"; }
            if (!manualFilter && activeFilter !== (wordFilter?.id ?? "all")) { activeFilter = wordFilter?.id ?? "all"; options.bridge.publish(null); }
            lastQuery = match.query;
            const dismiss = () => {
              search.cancel();
              options.bridge.publish(null);
              view.dispatch(view.state.tr.setMeta(referenceKey, { dismiss: true }));
            };
            const runSearch = (filterId = activeFilter, fallback = false) => {
            const selected = filters.find((filter) => filter.id === filterId);
            const query = wordFilter && filterId === wordFilter.id && !manualFilter ? word![2]! : match.query;
            const matchingSources = sources.filter((source) => (source.trigger ?? "@") === match.trigger && (!selected || selected.sourceIds.includes(source.id) || sources.filter((entry) => (entry.trigger ?? "@") === match.trigger).length === 1));
            search.start(query, matchingSources, (groups) => {
              const items = groups.flatMap((group) => group.items) as ReferenceSuggestionItem[];
              const loading = groups.some((group) => group.loading);
              const error = groups.some((group) => group.error);
              if (!loading && !error && !items.length && wordFilter && filterId === wordFilter.id && !manualFilter && !fallback) {
                activeFilter = "all";
                runSearch("all", true);
                return;
              }
              if (!loading && !error && !items.length && !manualFilter && !menu?.emptyAction) {
                announcement = "No matches";
                options.bridge.announce?.(announcement);
                options.bridge.publish(null);
                return;
              }
              // copy-exception: runs outside React, so apps translate it with the menu's errorLabel
              const errorText = menu?.errorLabel ?? (match.trigger === "$" ? "Couldn't load agents. Try again." : match.trigger === "/" ? "Couldn't load skills. Try again." : "Couldn't search. Try again.");
              const extra = error ? { id: "__retry", label: errorText } : !loading && !items.length && menu?.emptyAction && !match.query && !manualFilter ? { id: "__empty", label: menu.emptyAction.label } : null;
              const visibleItems = extra ? [...items, extra] : items;
              const selectedId = options.bridge.current?.kind === "reference" && options.bridge.current.trigger === match.trigger ? options.bridge.current.items[options.bridge.current.index]?.id : undefined;
              const index = selectedId ? visibleItems.findIndex((item) => item.id === selectedId) : -1;
              if (!loading) announcement = `${manualFilter ? `${filters.find((entry) => entry.id === filterId)?.label ?? "All"}: ` : ""}${items.length} ${items.length === 1 ? "result" : "results"}`;
              options.bridge.publish({ editor, kind: "reference", trigger: match.trigger, query: match.query, groups, items: visibleItems, index,
                loading, label: menu?.label ?? (match.trigger === "$" ? "Agents" : match.trigger === "/" ? "Skills" : "References"),
                loadingLabel: menu?.loadingLabel ?? (match.trigger === "$" ? "Loading agents…" : match.trigger === "/" ? "Loading skills…" : "Searching…"),
                errorLabel: errorText, emptyAction: menu?.emptyAction, footer: menu?.footer,
                filters, filterId: activeFilter, noMatch: !loading && !error && !items.length && manualFilter,
                announcement, announce: (message) => { announcement = message; if (options.bridge.current) options.bridge.publish({ ...options.bridge.current, announcement: message });
                  setTimeout(() => { if (options.bridge.current?.announcement === message) options.bridge.publish({ ...options.bridge.current, announcement: "" }); }, 3000); },
                setFilter: (id) => { activeFilter = id; manualFilter = true; announcement = ""; options.bridge.publish(null); runSearch(id); },
                rect: () => {
                  const rect = view.coordsAtPos(match.range.to);
                  return new DOMRect(rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top);
                },
                dismiss,
                choose: (itemIndex) => {
                  const item = visibleItems[itemIndex];
                  if (!item) return;
                  if (item.id === "__retry") { runSearch(filterId); return; }
                  if (item.id === "__empty") { menu?.emptyAction?.onAction(); return; }
                  dismiss();
                  editor.chain().focus().insertContentAt(match.range, [{ type: "reference", attrs: (item as ReferenceSuggestionItem).attrs }, { type: "text", text: " " }]).run();
                },
              });
            }, selected?.sourceIds);
            };
            runSearch();
          },
          destroy: () => { search.cancel(); if (options.bridge.current?.kind === "reference") options.bridge.publish(null); },
        }),
      })];
    },
  });
}

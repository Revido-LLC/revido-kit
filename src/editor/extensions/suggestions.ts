import { Extension, type Editor, type Range } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion, {
  exitSuggestion,
  type SuggestionProps,
} from "@tiptap/suggestion";
import type { ReactNode } from "react";
import type { EditorState } from "@tiptap/pm/state";
import type { OptionLeading } from "../../components/option/option";

export interface SuggestionItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  sourceId?: string;
  render?: ReactNode;
  leading?: OptionLeading;
}
export interface ReferenceSuggestionGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  loading: boolean;
  error?: boolean;
  items: SuggestionItem[];
}
export interface SuggestionMenuState {
  editor: Editor;
  kind: "slash" | "reference";
  items: SuggestionItem[];
  index: number;
  rect: (() => DOMRect | null) | null | undefined;
  choose: (index: number) => void;
  dismiss: () => void;
  groups?: ReferenceSuggestionGroup[];
  loading?: boolean;
  trigger?: string;
  query?: string;
  label?: string;
  loadingLabel?: string;
  errorLabel?: string;
  emptyAction?: { label: string; href?: string; onAction: () => void };
  footer?: ReactNode;
  filters?: { id: string; label: string; sourceIds: string[]; typeWords?: string[] }[];
  filterId?: string;
  setFilter?: (id: string) => void;
  announcement?: string;
  announce?: (message: string) => void;
  noMatch?: boolean;
}
export interface SuggestionBridge {
  current: SuggestionMenuState | null;
  publish: (state: SuggestionMenuState | null) => void;
  announce?: (message: string) => void;
}
/** The editor keeps DOM focus; ListBox exposes the highlighted result via aria-activedescendant. */
export function suggestionKeyDown(
  bridge: SuggestionBridge,
  event: KeyboardEvent
): boolean {
  const state = bridge.current;
  if (!state) return false;
  if (event.key === "Escape") {
    state.dismiss();
    return true;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    const count = state.items.length;
    const index = count
      ? state.index < 0 ? (event.key === "ArrowDown" ? 0 : count - 1) : (state.index + (event.key === "ArrowDown" ? 1 : count - 1)) % count
      : -1;
    bridge.publish({ ...state, index });
    return true;
  }
  if (event.key === "Tab" && state.kind === "reference" && (!state.trigger || state.trigger === "@")) {
    const starts = state.items.flatMap((item, index) =>
      index === 0 || item.sourceId !== state.items[index - 1]?.sourceId ? [index] : []
    );
    const current = starts.reduce((last, index, groupIndex) => index <= state.index ? groupIndex : last, 0);
    const index = starts.length
      ? state.index < 0 ? starts[event.shiftKey ? starts.length - 1 : 0]! : starts[(current + (event.shiftKey ? starts.length - 1 : 1)) % starts.length]!
      : -1;
    bridge.publish({ ...state, index });
    return true;
  }
  if (state.kind === "reference" && state.trigger === "@" && event.ctrlKey && event.shiftKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
    const filters = [{ id: "all" }, ...(state.filters ?? [])];
    const current = filters.findIndex((filter) => filter.id === (state.filterId ?? "all"));
    const next = (current + (event.key === "ArrowRight" ? 1 : filters.length - 1)) % filters.length;
    state.setFilter?.(filters[next]!.id);
    return true;
  }
  if (event.key === "Enter") {
    if (state.index >= 0) state.choose(state.index);
    else state.announce?.("Pick an option, or press Escape to send as text");
    return true;
  }
  return false;
}
/** Check the whole block so splitting a word into differently marked text nodes cannot create a false boundary. */
export function isSlashTriggerAllowed(state: EditorState, range: Range): boolean {
  const $from = state.doc.resolve(range.from);
  const before = $from.parent.textBetween(0, $from.parentOffset, "\uFFFC", "\uFFFC");
  const query = state.doc.textBetween(range.from + 1, range.to, "\uFFFC", "\uFFFC");
  return (!before || /\s$/.test(before)) && /^[\p{L}\p{N}_-]*$/u.test(query);
}
/** TipTap Suggestion lifecycle bridged to React Aria overlays, without another popup library. */
export function createSuggestion<T extends SuggestionItem>(options: {
  kind: SuggestionMenuState["kind"];
  char: string;
  bridge: SuggestionBridge;
  items: (query: string) => Promise<T[]> | T[];
  enabled?: () => boolean;
  select: (editor: Editor, range: Range, item: T) => void;
}) {
  const key = new PluginKey(`kit-${options.kind}`);
  return Extension.create({
    name: `kit-${options.kind}`,
    addProseMirrorPlugins() {
      const update = (props: SuggestionProps<T>) => {
        if (options.kind === "slash" && !props.items.length) {
          // TipTap first publishes a loading frame, even for synchronous items.
          // Wait for its result before dismissing an unmatched slash query.
          options.bridge.publish(null);
          if (!props.loading) exitSuggestion(props.editor.view, key);
          return;
        }
        let chosen = false;
        const choose = (index: number) => {
          const item = props.items[index];
          if (!item || chosen) return;
          chosen = true;
          options.bridge.publish(null);
          options.select(props.editor, props.range, item);
          exitSuggestion(props.editor.view, key);
        };
        options.bridge.publish({
          editor: props.editor,
          kind: options.kind,
          items: props.items,
          index: -1,
          rect: props.clientRect,
          choose,
          dismiss: () => {
            options.bridge.publish(null);
            exitSuggestion(props.editor.view, key);
          },
          loading: props.loading,
        });
      };
      return [
        Suggestion<T>({
          editor: this.editor,
          pluginKey: key,
          char: options.char,
          allowedPrefixes: null,
          allow: ({ state, range }) =>
            (options.enabled?.() ?? true) &&
            !state.selection.$from.parent.type.spec.code &&
            (options.kind !== "slash" || isSlashTriggerAllowed(state, range)),
          items: async ({ query }) => {
            try {
              return await options.items(query);
            } catch {
              return [];
            }
          },
          render: () => ({
            onStart: update,
            onUpdate: update,
            onExit: () => options.bridge.publish(null),
            onKeyDown: ({ event }) => suggestionKeyDown(options.bridge, event),
          }),
        }),
      ];
    },
  });
}

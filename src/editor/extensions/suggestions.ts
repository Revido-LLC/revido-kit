import { Extension, type Editor, type Range } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion, {
  exitSuggestion,
  type SuggestionProps,
} from "@tiptap/suggestion";
import type { ReactNode } from "react";

export interface SuggestionItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
}
export interface SuggestionMenuState {
  editor: Editor;
  kind: "slash" | "mention" | "wikilink";
  items: SuggestionItem[];
  index: number;
  rect: (() => DOMRect | null) | null | undefined;
  choose: (index: number) => void;
  dismiss: () => void;
}
export interface SuggestionBridge {
  current: SuggestionMenuState | null;
  publish: (state: SuggestionMenuState | null) => void;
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
      ? (state.index + (event.key === "ArrowDown" ? 1 : count - 1)) % count
      : 0;
    bridge.publish({ ...state, index });
    return true;
  }
  if (event.key === "Enter") {
    if (state.items.length) state.choose(state.index);
    return true;
  }
  return false;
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
          index: 0,
          rect: props.clientRect,
          choose,
          dismiss: () => {
            options.bridge.publish(null);
            exitSuggestion(props.editor.view, key);
          },
        });
      };
      return [
        Suggestion<T>({
          editor: this.editor,
          pluginKey: key,
          char: options.char,
          allowedPrefixes: null,
          allow: ({ state }) =>
            (options.enabled?.() ?? true) &&
            !state.selection.$from.parent.type.spec.code,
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

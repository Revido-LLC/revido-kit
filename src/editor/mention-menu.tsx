"use client";

import { SuggestionMenu } from "./suggestion-menu";
import type { SuggestionMenuState } from "./extensions/suggestions";
/** Async identity results share keyboard behavior with the slash menu. */
export function MentionMenu({
  state,
  optionPrefix,
}: {
  state: SuggestionMenuState;
  optionPrefix: string;
}) {
  return (
    <SuggestionMenu
      state={state}
      label={state.kind === "wikilink" ? "Link a document" : "Mention"}
      optionPrefix={optionPrefix}
    />
  );
}

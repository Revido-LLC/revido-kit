"use client";

import { SuggestionMenu } from "./suggestion-menu";
import type { SuggestionMenuState } from "./extensions/suggestions";
/** Block choices appear only after /, keeping the resting editor free of chrome. */
export function SlashMenu({
  state,
  optionPrefix,
}: {
  state: SuggestionMenuState;
  optionPrefix: string;
}) {
  return (
    <SuggestionMenu
      state={state}
      label="Insert block"
      optionPrefix={optionPrefix}
    />
  );
}

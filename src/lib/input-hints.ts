import type { InputHTMLAttributes } from "react";

/** React Aria passes it on to the input, but leaves it out of its types. */
export interface AutoCapitalizeProps {
  /** Which letters a phone's keyboard makes capitals by itself. */
  autoCapitalize?: "off" | "none" | "on" | "sentences" | "words" | "characters";
}

type InputHints = Pick<InputHTMLAttributes<HTMLInputElement>, "inputMode" | "autoCorrect"> & AutoCapitalizeProps & { enterKeyHint?: "search" };

/** Text that is not a sentence: no capital at the start, and no word swapped for a likelier one. */
const exact = { autoCapitalize: "none", autoCorrect: "off" } as const;

const HINTS: Partial<Record<string, InputHints>> = {
  email: { inputMode: "email", ...exact },
  url: { inputMode: "url", ...exact },
  tel: { inputMode: "tel" },
  search: { enterKeyHint: "search", ...exact },
};

/** What a phone's keyboard needs to know for an input type. Spread it before the caller's props, so those win. */
export function inputHints(type: string | undefined): InputHints {
  return (type && HINTS[type]) || {};
}

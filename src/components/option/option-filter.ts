import type { Option } from "./option";

/** Match one option's label, list metadata and aliases, preserving identity when labels repeat. */
export function optionMatches(
  option: Pick<Option, "label" | "keywords" | "meta">,
  query: string,
  match: (text: string, query: string) => boolean,
): boolean {
  return match(option.label, query) || Boolean(option.meta && match(option.meta, query)) || (option.keywords ?? []).some((keyword) => match(keyword, query));
}

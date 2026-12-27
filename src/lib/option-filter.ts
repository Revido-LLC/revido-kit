/** The searchable part of an `Option`. */
interface FilterableOption {
  label: string;
  /** Compact text beside the label in the list. */
  meta?: string;
  /** Other words that find it. */
  keywords?: string[];
}

/** Match one option's label, list metadata and aliases, preserving identity when labels repeat. */
export function optionMatches(
  option: FilterableOption,
  query: string,
  match: (text: string, query: string) => boolean,
): boolean {
  return match(option.label, query) || Boolean(option.meta && match(option.meta, query)) || (option.keywords ?? []).some((keyword) => match(keyword, query));
}

/**
 * How well an option that matches fits the text: 0 when its label or a keyword is the text, 1 when
 * one starts with it, 2 otherwise. A list shows the lowest first.
 */
export function optionRank(
  option: FilterableOption,
  query: string,
  startsWith: (text: string, query: string) => boolean,
): 0 | 1 | 2 {
  const wanted = query.trim();
  if (!wanted) return 2;
  const texts = [option.label, ...(option.keywords ?? [])];
  if (texts.some((text) => startsWith(text, wanted) && startsWith(wanted, text))) return 0;
  return texts.some((text) => startsWith(text, wanted)) ? 1 : 2;
}

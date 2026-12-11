/** Below this length a registry summary ("One result.") tells a search result nothing about what the page is. */
const TERSE = 100;

/** Plain text for a snippet: no code ticks, emphasis or Markdown links. */
function plain(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * A component page's meta description. Short registry summaries are written for the catalog, where the name and parent
 * sit right above them; a search result has neither, so terse ones lead with what the component is and where it belongs,
 * then use the docs' first paragraph when it extends the summary.
 */
export function componentDescription({component, description, docs, composedWith, whenToUse = []}: {component: string; description: string; docs?: string; composedWith?: string; whenToUse?: readonly string[]}): string {
  const summary = plain(description);
  if (summary.length >= TERSE) return trimDescription(summary);
  // Parts without their own docs get a generated "PeekBody is a part of Peek." Repeating it after the identity line says
  // nothing, so such parts borrow their parent's first real use case instead.
  const generated = /^\w+ is (?:a )?part of \w+\.?$/.test(summary);
  const lead = plain(docs?.split(/\n\s*\n/)[0] ?? '');
  const useCase = plain(whenToUse.find(item => !/^Use \w+ when composing \w+\.?$/.test(item)) ?? '');
  const body = generated
    ? (useCase ? `Use it for ${useCase[0].toLowerCase()}${useCase.slice(1).replace(/[^.]$/, '$&.')}` : '')
    : lead.startsWith(summary.replace(/\.$/, '')) ? lead : summary;
  const identity = composedWith
    ? `${component} is part of ${composedWith} in Revido Kit, an accessible React component library.`
    : `${component} is an accessible React component in Revido Kit.`;
  return trimDescription(`${identity} ${body}`.trim());
}

/** Search snippets truncate near 160 characters; keep the description whole words and one line. */
export function trimDescription(text: string, max = 160): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > 0 ? space : cut.length).replace(/[\s,;:.]+$/, '')}…`;
}

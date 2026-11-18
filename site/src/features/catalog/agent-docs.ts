import {KIT_BASE_URL, kitLlmsTxt, rewriteKitLinks} from './agent-prompt';

export interface AgentDocsSource {
  /** Every component slug the site serves a page for. */
  slugs: readonly string[];
  readComponent(slug: string): string;
  readLlms(): string;
}

/**
 * The agent-readable files for the static site, keyed by path under `public/`: `llms.txt` plus
 * `components/<slug>.md` for each component. Fails loudly on a missing or empty page, so a release never
 * ships a half-written set that agents would read as the truth.
 */
export function renderAgentDocs(source: AgentDocsSource, baseUrl: string = KIT_BASE_URL): Map<string, string> {
  const files = new Map<string, string>();
  files.set('llms.txt', kitLlmsTxt(source.readLlms(), baseUrl));
  for (const slug of source.slugs) {
    let markdown: string;
    try {
      markdown = source.readComponent(slug);
    } catch (error) {
      throw new Error(`Kit Markdown for "${slug}" is missing: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (!markdown.trim()) throw new Error(`Kit Markdown for "${slug}" is empty`);
    files.set(`components/${slug}.md`, rewriteKitLinks(markdown, baseUrl));
  }
  return files;
}

import {agentSetUp} from '../docs/commands';

/** Where the generated Markdown and llms.txt are served. */
export const KIT_BASE_URL = 'https://kit.revido.co';

export interface AgentPromptInput {
  name: string;
  slug: string;
  description: string;
  version?: string;
  importLine: string;
  exampleName?: string;
  exampleCode?: string;
  baseUrl?: string;
}

// Long enough for a real example, short enough that the whole prompt stays well inside any chat box or deep link.
const MAX_EXAMPLE_CHARS = 2500;

/** A portable prompt that works in any coding agent: Claude Code, Cursor, Codex, Lovable, a chat window. */
export function buildAgentPrompt(input: AgentPromptInput): string {
  const base = input.baseUrl ?? KIT_BASE_URL;
  const code = input.exampleCode === undefined ? undefined
    : input.exampleCode.length > MAX_EXAMPLE_CHARS
      ? undefined
      : input.exampleCode;
  const example = code === undefined ? [] : [`Example${input.exampleName ? ` (${input.exampleName})` : ''}:`, '```tsx', code, '```', ''];
  return [
    `Use the Revido Kit "${input.name}" component in my project. ${input.description}`,
    '',
    ...(input.version ? [
      `If the Kit is not set up in this project yet, run: ${agentSetUp(input.version)}`,
      'It installs the package, imports "@revido/kit/css" in the global stylesheet, puts the provider around the app and adds the lint rules. It needs React 19 and Tailwind CSS v4. Read what it prints, and do by hand what it could not do.',
    ] : ['This catalog is a development preview. Use your installed Kit version and verify API availability against its docs, or use a local Kit build from this preview.']),
    '',
    ...(code?.includes('from "@internationalized/date"') ? ['Install @internationalized/date as a direct dependency.', ''] : []),
    ...(code?.includes('from "react-aria-components"') ? ['Install react-aria-components as a direct dependency at the version your Kit uses.', ''] : []),
    ...(input.slug.startsWith('editor') ? ['The editor entry also needs the optional TipTap peer dependencies listed in the installed package.', ''] : []),
    input.importLine,
    '',
    ...(input.exampleCode && !code ? ['The full runnable example is on the Markdown page.', ''] : example),
    'Rules from the Kit: style with Kit token utilities only (no hex, no palette colors, no arbitrary px). Use component props for color, type, spacing, size and shape, and keep className for placement. Space siblings with parent gaps, not margins. Prefer Kit components over hand-built controls.',
    '',
    `Before writing code, read the full docs for ${input.name} (props, keyboard behavior, every example): ${base}/components/${input.slug}.md`,
    `and the Kit-wide rules: ${base}/llms.txt`,
    '',
    'Use the installed version’s docs and working examples when the project already pins Kit. For inputs and selectors, wire state and change handlers as in the live example.',
    'Run the project checks. Open the result at desktop and phone widths, complete the actual interaction with keyboard and pointer, and check the open, changed, and error states that apply. Verify parent padding and that popovers fit before calling it done.',
  ].join('\n');
}

/** "Open in" deep links carry a short prompt that cites the Markdown page, so they stay far below every length limit. */
export function agentLinks({slug, name, baseUrl = KIT_BASE_URL}: {slug: string; name: string; baseUrl?: string}) {
  const markdownUrl = `${baseUrl}/components/${slug}.md`;
  const prompt = `Read ${markdownUrl} and the Kit-wide rules in ${baseUrl}/llms.txt, then help me use the Revido Kit ${name} component in my project. Use my installed version’s example and verify the main interaction in a browser on desktop and mobile.`;
  const q = encodeURIComponent(prompt);
  return {
    markdownUrl,
    claude: `https://claude.ai/new?q=${q}`,
    chatgpt: `https://chatgpt.com/?q=${q}`,
    cursor: `https://cursor.com/link/prompt?text=${q}`,
  };
}

/** The Kit's Markdown links to its own /design/components/... pages; this site serves the same pages at /components/... */
export function rewriteKitLinks(markdown: string, baseUrl: string = KIT_BASE_URL): string {
  return markdown.replace(/\/design\/components\/([a-z0-9-]+)(\.md)?(?![a-z0-9-])/g, (_match, slug: string, md?: string) => `${baseUrl}/components/${slug}${md ?? ''}`);
}

/** A text of the Kit as agents read it on this site: links to this site, and commands that work without a terminal. */
export function textForAgents(markdown: string, baseUrl: string = KIT_BASE_URL): string {
  return rewriteKitLinks(markdown, baseUrl).replace(/(@revido\/kit(?:@[\w.-]+)? init|\brevido init)\b(?! --yes)/g, '$1 --yes');
}

/** llms.txt for this site: links and commands rewritten, and the Foundations section dropped because this site has no such pages. */
export function kitLlmsTxt(source: string, baseUrl: string = KIT_BASE_URL): string {
  const kept: string[] = [];
  let skipping = false;
  for (const line of source.split('\n')) {
    if (line.startsWith('## ')) skipping = line.trim() === '## Foundations';
    if (!skipping) kept.push(line);
  }
  return textForAgents(kept.join('\n'), baseUrl);
}

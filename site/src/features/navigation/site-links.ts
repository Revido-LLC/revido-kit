/** The links of the header and the phone menu. */
export const SITE_LINKS = [
  {href: '/docs', label: 'Docs'},
  {href: '/components', label: 'Components'},
  {href: '/examples', label: 'Examples'},
  {href: '/colors', label: 'Colors'},
  {href: '/playground', label: 'Theme editor'},
] as const;
/** The phone menu has room for one more. */
export const MENU_LINKS = [...SITE_LINKS, {href: '/build', label: 'Page builder'}] as const;

export const GITHUB_URL = 'https://github.com/Revido-LLC/revido-kit';

export const isCurrent = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Sections that left the home page, and where their content lives now, so old links still arrive somewhere useful. */
const MOVED: Record<string, string> = {'#revos': '/examples', '#builder': '/build', '#curated-example': '/build', '#brand-studio': '/playground', '#get-started': '/docs', '#coding-agent-walkthrough': '/docs#coding-agents'};

export function movedSection(pathname: string, hash: string): string | undefined {
  return pathname === '/' && Object.hasOwn(MOVED, hash) ? MOVED[hash] : undefined;
}

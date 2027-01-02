/** The public origin the static export is served from; every canonical, sitemap and structured-data URL is built on it. */
export const SITE_URL = 'https://kit.revido.co';
export const SITE_NAME = 'Revido Kit';
/** What /build does. The page writes a prompt; it does not make pages itself. Every place that describes it uses this. */
export const PAGE_BUILDER = {title: 'Page builder', description: 'Describe a page, copy it as a prompt for your own coding agent, or open a working starter.'} as const;

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

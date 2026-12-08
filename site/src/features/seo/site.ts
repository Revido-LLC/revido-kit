/** The public origin the static export is served from; every canonical, sitemap and structured-data URL is built on it. */
export const SITE_URL = 'https://kit.revido.co';
export const SITE_NAME = 'Revido Kit';

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

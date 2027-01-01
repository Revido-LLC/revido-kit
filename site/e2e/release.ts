import {readFileSync} from 'node:fs';

/**
 * What stands behind @revido/kit in every command: the verified release on the public site, and nothing in any other
 * build. The same rule as in next.config.ts; only a public build writes the file.
 */
export const RELEASE_TAG = process.env.KIT_SITE_PUBLIC === '1'
  ? `@${(JSON.parse(readFileSync(new URL('../public/kit-release.json', import.meta.url), 'utf8')) as {version: string}).version}`
  : '';

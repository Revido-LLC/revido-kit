import type {MetadataRoute} from 'next';
import {absoluteUrl} from './site';

/** Public, indexable paths. Share links are per-recipient and example previews are noindexed; neither belongs here. */
export function sitemapPaths({componentSlugs, workflowSlugs}: {componentSlugs: readonly string[]; workflowSlugs: readonly string[]}): string[] {
  const paths = [
    '/',
    '/components',
    '/examples',
    '/colors',
    '/playground',
    '/docs',
    '/build',
    ...workflowSlugs.map(slug => `/examples/${slug}`),
    ...componentSlugs.map(slug => `/components/${slug}`),
  ];
  return [...new Set(paths)];
}

export function robotsRules(): MetadataRoute.Robots {
  return {
    rules: {userAgent: '*', allow: '/'},
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}

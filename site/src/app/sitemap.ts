import type {MetadataRoute} from 'next';
import registry from '@revido/kit/registry.json';
import {workflowExamples} from '../features/examples/workflow-examples';
import {sitemapLastModified} from '../features/seo/lastmod';
import {sitemapPaths} from '../features/seo/routes';
import {absoluteUrl} from '../features/seo/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = sitemapPaths({
    componentSlugs: registry.components.map(component => component.slug),
    workflowSlugs: workflowExamples.map(example => example.slug),
  });
  // Undefined from a shallow clone or without git: the sitemap then omits lastmod rather than guess.
  const lastModified = sitemapLastModified({
    componentSources: Object.fromEntries(registry.components.map(component => [component.slug, component.source])),
  });
  return paths.map(path => {
    const date = lastModified?.(path);
    return date ? {url: absoluteUrl(path), lastModified: date} : {url: absoluteUrl(path)};
  });
}

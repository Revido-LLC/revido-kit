import type {MetadataRoute} from 'next';
import registry from '@revido/kit/registry.json';
import {workflowExamples} from '../features/examples/workflow-examples';
import {sitemapPaths} from '../features/seo/routes';
import {absoluteUrl} from '../features/seo/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = sitemapPaths({
    componentSlugs: registry.components.map(component => component.slug),
    workflowSlugs: workflowExamples.map(example => example.slug),
  });
  return paths.map(path => ({url: absoluteUrl(path)}));
}

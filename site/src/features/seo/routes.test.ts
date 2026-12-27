import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {robotsRules,sitemapPaths} from './routes';

describe('sitemap and robots',()=>{
 it('lists the public pages and every component page, and nothing private',()=>{
  const paths=sitemapPaths({componentSlugs:['button','avatar'],workflowSlugs:['triage']});
  for(const path of ['/','/components','/components/button','/components/avatar','/docs','/colors','/playground','/examples','/examples/triage','/build'])expect(paths).toContain(path);
  expect(paths.some(path=>path.startsWith('/share'))).toBe(false);
  expect(paths.some(path=>path.startsWith('/preview'))).toBe(false);
  expect(new Set(paths).size).toBe(paths.length);
 });

 it('covers every registry component page in the sitemap',()=>{
  const slugs=registry.components.map(component=>component.slug);
  const paths=sitemapPaths({componentSlugs:slugs,workflowSlugs:[]});
  for(const slug of slugs)expect(paths).toContain(`/components/${slug}`);
 });

 // Example previews carry a noindex tag instead: a robots block would hide that tag, and linked URLs could still be listed.
 it('lets every crawler, search and AI alike, read the whole site and points them at the sitemap',()=>{
  const rules=robotsRules();
  expect(rules.rules).toEqual({userAgent:'*',allow:'/'});
  expect(rules.sitemap).toBe('https://kit.revido.co/sitemap.xml');
 });
});

import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {componentMetadata,componentsIndexMetadata,homeMetadata,pageMetadata,trimDescription} from './metadata';

describe('page metadata',()=>{
 it('gives a component page its own title, canonical URL and Markdown alternate',()=>{
  const meta=componentMetadata({slug:'button',component:'Button',description:'Action or styled navigation'});
  expect(meta.title).toBe('Button — React component | Revido Kit');
  expect(meta.description).toBe('Action or styled navigation');
  expect(meta.alternates).toEqual({canonical:'/components/button',types:{'text/markdown':'/components/button.md'}});
  expect(meta.openGraph).toMatchObject({type:'article',title:'Button — React component | Revido Kit',url:'/components/button'});
 });

 it('keeps every registry component description within a search-snippet length and on one line',()=>{
  for(const entry of registry.components){
   const {description}=componentMetadata({slug:entry.slug,component:entry.component,description:entry.description});
   expect(description.length,entry.slug).toBeLessThanOrEqual(160);
   expect(description,entry.slug).not.toMatch(/\n/);
  }
 });

 it('trims long descriptions at a word boundary with an ellipsis',()=>{
  const text=trimDescription('Alpha beta gamma delta '.repeat(20));
  expect(text.length).toBeLessThanOrEqual(160);
  expect(text.endsWith('…')).toBe(true);
  expect(text).not.toMatch(/\s…$/);
 });

 it('states the component and part counts in the components index description',()=>{
  const meta=componentsIndexMetadata({components:139,parts:132});
  expect(meta.title).toBe('Components — React UI components for Revido products | Revido Kit');
  expect(meta.description).toContain('139 components');
  expect(meta.description).toContain('132 parts');
  expect(meta.alternates).toEqual({canonical:'/components'});
 });

 it('makes the home page canonical at the site root',()=>{
  expect(homeMetadata().alternates).toEqual({canonical:'/'});
 });
 it('gives any other page a branded title, a canonical URL and matching social cards',()=>{
  const meta=pageMetadata({path:'/docs',title:'Quickstart',description:'Install Kit in your React app.'});
  expect(meta.title).toBe('Quickstart | Revido Kit');
  expect(meta.alternates).toEqual({canonical:'/docs'});
  expect(meta.openGraph).toMatchObject({type:'website',title:'Quickstart | Revido Kit',description:'Install Kit in your React app.',url:'/docs'});
 });
 it('keeps the social card image on pages that set their own Open Graph data',()=>{
  for(const meta of [pageMetadata({path:'/docs',title:'Quickstart',description:'Install.'}),componentMetadata({slug:'button',component:'Button',description:'Action'})]){
   expect(meta.openGraph.images).toEqual([{url:'/opengraph-image.png',width:1200,height:630,alt:expect.stringMatching(/\S/)}]);
   expect(meta.twitter.images).toEqual([{url:'/twitter-image.png',width:1200,height:630,alt:expect.stringMatching(/\S/)}]);
  }
 });
});

import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {componentDescription,componentMetadata,componentsIndexMetadata,homeMetadata,pageMetadata,trimDescription} from './metadata';

const LONG='Action or styled navigation: bind onPress for actions, href for navigation, and loading while a save blocks the screen.';

describe('component descriptions',()=>{
 it('names a terse part, its parent and the library, then uses the fuller docs sentence',()=>{
  expect(componentDescription({component:'CommandItem',description:'One result.',docs:'One result. `onSelect` runs on click or Enter; `keywords` widen matching.\n\nMore detail.',composedWith:'Command'}))
   .toBe('CommandItem is part of Command in Revido Kit, an accessible React component library. One result. onSelect runs on click or Enter; keywords widen matching.');
 });
 it('names a terse standalone component as a React component',()=>{
  expect(componentDescription({component:'Kbd',description:'A keyboard key.',docs:'A keyboard key.'}))
   .toBe('Kbd is an accessible React component in Revido Kit. A keyboard key.');
 });
 it('keeps the summary rather than docs that say something else',()=>{
  expect(componentDescription({component:'Tab',description:'One segment.',docs:'Tabs switch between panels.',composedWith:'Tabs'}))
   .toBe('Tab is part of Tabs in Revido Kit, an accessible React component library. One segment.');
 });
 it('replaces a generated "X is a part of Y" summary with the use case instead of repeating it',()=>{
  expect(componentDescription({component:'PeekBody',description:'PeekBody is a part of Peek.',composedWith:'Peek',whenToUse:['Use PeekBody when composing Peek.','Space-to-peek on a list row (details beside the list).']}))
   .toBe('PeekBody is part of Peek in Revido Kit, an accessible React component library. Use it for space-to-peek on a list row (details beside the list).');
 });
 it('leaves a description that is already long enough alone',()=>{
  expect(componentDescription({component:'Button',description:LONG,docs:'Other text.'})).toBe(LONG);
 });
 it('gives every registry component a snippet that names it and fills the search result',()=>{
  for(const entry of registry.components){
   const text=componentDescription({component:entry.component,description:entry.description,docs:entry.docs,whenToUse:entry.whenToUse,composedWith:'composedWith' in entry?String(entry.composedWith):undefined});
   expect(text.split(`${entry.component} is`).length,`${entry.slug} names itself twice`).toBeLessThanOrEqual(2);
   expect(text.length,entry.slug).toBeGreaterThanOrEqual(70);
   expect(text.length,entry.slug).toBeLessThanOrEqual(160);
   // Long summaries stay as written (the page title already names the component); expanded ones must name it.
   if(entry.description.length<100) expect(text,entry.slug).toContain(entry.component);
   expect(text,entry.slug).not.toMatch(/`|\n/);
  }
 });
});

describe('page metadata',()=>{
 it('gives a component page its own title, canonical URL and Markdown alternate',()=>{
  const meta=componentMetadata({slug:'button',component:'Button',description:LONG});
  expect(meta.title).toBe('Button — React component | Revido Kit');
  expect(meta.description).toBe(LONG);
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
 it('keeps the brand card on pages that set their own Open Graph data but have no card',()=>{
  const meta=pageMetadata({path:'/somewhere',title:'Somewhere',description:'Text.'});
  expect(meta.openGraph.images).toEqual([{url:'/opengraph-image.png',width:1200,height:630,alt:expect.stringMatching(/\S/)}]);
  expect(meta.twitter.images).toEqual([{url:'/twitter-image.png',width:1200,height:630,alt:expect.stringMatching(/\S/)}]);
 });
 it('gives a page with a card that card for both Open Graph and Twitter',()=>{
  for(const [meta,url] of [[componentMetadata({slug:'button',component:'Button',description:'Action'}),'/og/components-button.png'],[pageMetadata({path:'/docs',title:'Quickstart',description:'Install.',card:'docs'}),'/og/docs.png']] as const){
   expect(meta.openGraph.images).toEqual([{url,width:1200,height:630,alt:expect.stringContaining('kit.revido.co')}]);
   expect(meta.twitter.images).toEqual(meta.openGraph.images);
  }
 });
 it('refuses a card id with no card, so a typo cannot ship a broken image link',()=>{
  expect(()=>pageMetadata({path:'/docs',title:'Quickstart',description:'Install.',card:'doc'})).toThrow(/No share card "doc"/);
 });
});

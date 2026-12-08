import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {breadcrumbJsonLd,componentPageJsonLd,componentsIndexJsonLd,jsonLdScript,webSiteJsonLd} from './structured-data';

describe('structured data',()=>{
 it('describes the components index as a collection of real components with absolute URLs',()=>{
  const data=componentsIndexJsonLd([{slug:'button',component:'Button',description:'Action or styled navigation'},{slug:'avatar',component:'Avatar',description:'Identity in a circle'}]);
  expect(data).toMatchObject({'@context':'https://schema.org','@type':'CollectionPage',url:'https://kit.revido.co/components',mainEntity:{'@type':'ItemList',numberOfItems:2}});
  expect((data.mainEntity as {itemListElement:unknown[]}).itemListElement[0]).toEqual({'@type':'ListItem',position:1,name:'Button',url:'https://kit.revido.co/components/button',description:'Action or styled navigation'});
 });

 it('describes a component page as a technical article about that component, linked into the website',()=>{
  const data=componentPageJsonLd({slug:'avatar-fallback',component:'AvatarFallback',description:'Shown when the image is missing',parentName:'Avatar'});
  expect(data).toMatchObject({'@type':'TechArticle',headline:'AvatarFallback',description:'Shown when the image is missing',url:'https://kit.revido.co/components/avatar-fallback',isPartOf:{'@type':'WebSite',url:'https://kit.revido.co'}});
  expect(JSON.stringify(data)).toContain('Avatar');
 });

 it('gives every registry component a valid article with its own URL and a description',()=>{
  for(const entry of registry.components){
   const data=componentPageJsonLd({slug:entry.slug,component:entry.component,description:entry.description});
   expect(data).toMatchObject({url:`https://kit.revido.co/components/${entry.slug}`,headline:entry.component});
   expect(String(data.description).length).toBeGreaterThan(0);
  }
 });

 it('numbers breadcrumb items from one and resolves each path against the site origin',()=>{
  const data=breadcrumbJsonLd([{name:'Components',path:'/components'},{name:'Button',path:'/components/button'}]);
  expect(data).toMatchObject({'@type':'BreadcrumbList'});
  expect((data.itemListElement as unknown[])).toEqual([
   {'@type':'ListItem',position:1,name:'Components',item:'https://kit.revido.co/components'},
   {'@type':'ListItem',position:2,name:'Button',item:'https://kit.revido.co/components/button'},
  ]);
 });

 it('names the website and publisher on the home page',()=>{
  expect(webSiteJsonLd()).toMatchObject({'@type':'WebSite',name:'Revido Kit',url:'https://kit.revido.co',publisher:{'@type':'Organization',name:'Revido',url:'https://revido.co'}});
 });

 it('serialises JSON-LD so that text cannot close the script tag',()=>{
  const script=jsonLdScript({name:'</script><script>alert(1)</script>'});
  expect(script).not.toContain('</script');
  expect(script).not.toContain('<script');
  expect(JSON.parse(script)).toEqual({name:'</script><script>alert(1)</script>'});
 });
});

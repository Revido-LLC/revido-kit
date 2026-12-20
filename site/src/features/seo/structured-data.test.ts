import {describe,expect,it} from 'vitest';
import registry from '@revido/kit/registry.json';
import {breadcrumbJsonLd,builderJsonLd,componentPageJsonLd,componentsIndexJsonLd,docsPageJsonLd,examplePageJsonLd,examplesIndexJsonLd,jsonLdScript,kitPackageJsonLd,webSiteJsonLd} from './structured-data';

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

 it('ties the site to the npm package it documents',()=>{
  expect(kitPackageJsonLd('0.23.1')).toMatchObject({'@type':'SoftwareSourceCode',name:'@revido/kit',version:'0.23.1',sameAs:['https://www.npmjs.com/package/@revido/kit','https://github.com/Revido-LLC/revido-kit'],license:'https://opensource.org/licenses/MIT',publisher:{'@type':'Organization',name:'Revido',logo:'https://kit.revido.co/apple-icon.png'}});
 });

 it('gives component, docs and example articles their own share card as the article image',()=>{
  expect(componentPageJsonLd({slug:'button',component:'Button',description:'Action'}).image).toBe('https://kit.revido.co/og/components-button.png');
  expect(docsPageJsonLd()).toMatchObject({'@type':'TechArticle',url:'https://kit.revido.co/docs',image:'https://kit.revido.co/og/docs.png',about:{name:'@revido/kit'}});
  expect(examplePageJsonLd({slug:'invoice-review',title:'Invoice review',description:'Review an invoice.'})).toMatchObject({'@type':'TechArticle',url:'https://kit.revido.co/examples/invoice-review',image:'https://kit.revido.co/og/examples-invoice-review.png'});
 });

 it('lists the examples and describes the builder as a free web app',()=>{
  const examples=examplesIndexJsonLd([{slug:'invoice-review',title:'Invoice review',description:'Review an invoice.'}]);
  expect(examples).toMatchObject({'@type':'CollectionPage',url:'https://kit.revido.co/examples',mainEntity:{numberOfItems:1,itemListElement:[{name:'Invoice review',url:'https://kit.revido.co/examples/invoice-review'}]}});
  expect(builderJsonLd()).toMatchObject({'@type':'WebApplication',applicationCategory:'DeveloperApplication',url:'https://kit.revido.co/build',offers:{price:'0'}});
 });
});

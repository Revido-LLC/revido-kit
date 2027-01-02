import {notFound} from 'next/navigation';
import {Icon, Link, PageInset} from '@revido/kit';
import {ArrowLeft} from 'lucide-react';
import registry from '@revido/kit/registry.json';
import {ExampleCanvas} from '../../../../features/examples/example-canvas';
import {revDraftSlugs} from '../../../../features/examples/rev-draft-slugs';

// A full-screen copy of one example: useful to open, but it should not compete with the component page in search.
export const metadata={robots:{index:false,follow:true}};
export const dynamicParams=false;
export function generateStaticParams(){return registry.components.filter(entry=>revDraftSlugs.has(entry.slug)).flatMap(entry=>entry.examples.map((_,index)=>({slug:entry.slug,index:String(index)})));}

export default async function ExamplePage({params}:{params:Promise<{slug:string;index:string}>}){
 const {slug,index:raw}=await params;
 const index=Number(raw);
 const component=registry.components.find(entry=>entry.slug===slug);
 if(!component||!Number.isInteger(index)||index<0||index>=component.examples.length)notFound();
 return <main id="main-content" tabIndex={-1} className="w-full bg-background text-foreground">
  <div className="document-hero"><PageInset className="full-preview-header">
   <Link href={`/components/${slug}`} variant="subtle"><Icon as={ArrowLeft} size="xs" className="rtl:-scale-x-100" />{component.component}</Link>
   <h1>{component.examples[index]!.name}</h1>
  </PageInset></div>
  <ExampleCanvas slug={slug} index={index}/>
 </main>;
}

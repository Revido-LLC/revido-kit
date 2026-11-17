import {notFound} from 'next/navigation';
import {Icon, Link} from '@revido-llc/kit';
import {ArrowLeft} from 'lucide-react';
import registry from '@revido-llc/kit/registry.json';
import {ExampleCanvas} from '../../../../features/examples/example-canvas';
import {revDraftSlugs} from '../../../../features/examples/rev-draft-slugs';

export const dynamicParams=false;
export function generateStaticParams(){return registry.components.filter(entry=>revDraftSlugs.has(entry.slug)).flatMap(entry=>entry.examples.map((_,index)=>({slug:entry.slug,index:String(index)})));}

export default async function ExamplePage({params}:{params:Promise<{slug:string;index:string}>}){
 const {slug,index:raw}=await params;
 const index=Number(raw);
 const component=registry.components.find(entry=>entry.slug===slug);
 if(!component||!Number.isInteger(index)||index<0||index>=component.examples.length)notFound();
 return <main className="w-full bg-background text-foreground"><div className="flex min-h-control items-center gap-3 border-b border-border-subtle px-4 text-xs"><Link href={`/components/${slug}`} variant="subtle"><Icon as={ArrowLeft} size="xs"/>{component.component}</Link><span className="text-foreground-tertiary">{component.examples[index]!.name}</span></div><ExampleCanvas slug={slug} index={index}/></main>;
}

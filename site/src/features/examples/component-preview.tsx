'use client';
import {useEffect,useState} from 'react';
import {Icon, KitProvider, Link} from '@revido-llc/kit';
import {ArrowUpRight} from 'lucide-react';
import {loadPreview} from './load-preview';
import {revDraftSlugs} from './rev-draft-slugs';
export function ComponentPreview({slug}:{slug:string}){
 const [preview,setPreview]=useState<React.ReactNode>(null);const [examples,setExamples]=useState<{name:string;description?:string;render:()=>React.ReactNode}[]>([]);const [failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;setFailed(false);setPreview(null);setExamples([]);void loadPreview(slug).then(module=>{if(!active)return;if(!module){setFailed(true);return}const node=typeof module.meta.preview==='function'?module.meta.preview():null;if(node!=null)setPreview(node);else if(!(revDraftSlugs.has(slug)&&module.examples.length>0))setFailed(true);setExamples(revDraftSlugs.has(slug)?module.examples:[])}).catch(()=>{if(active)setFailed(true)});return ()=>{active=false}},[slug]);
 return <section className="doc-preview"><div className="preview-label">LIVE PREVIEW</div>{failed?<p>Preview unavailable; examples and documentation remain below.</p>:<KitProvider><div className="preview-content">{preview??'Loading preview…'}</div>{examples.length>0?<div data-slot="live-examples" className="mt-6 flex flex-col gap-6"><h2>Live examples</h2>{examples.map((example,index)=><section key={example.name} data-example={example.name} aria-label={example.name} className="rounded-card border border-border-subtle bg-background p-4"><div className="flex items-center justify-between gap-3"><h3>{example.name}</h3>{revDraftSlugs.has(slug)?<Link href={`/preview/${slug}/${index}`} variant="subtle">Open full preview <Icon as={ArrowUpRight} size="xs"/></Link>:null}</div>{example.description?<p className="text-xs text-foreground-secondary">{example.description}</p>:null}<div className="mt-3 min-w-0">{example.render()}</div></section>)}</div>:null}</KitProvider>}</section>;
}

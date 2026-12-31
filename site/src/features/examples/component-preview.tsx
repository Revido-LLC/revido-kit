'use client';
import {useEffect,useState} from 'react';
import {Icon, KitProvider, Link, SectionHeading} from '@revido/kit';
import {ArrowUpRight} from 'lucide-react';
import {loadPreview} from './load-preview';
import {previewHeight} from './preview-heights';
import {revDraftSlugs} from './rev-draft-slugs';
import {AddressPreview} from './address-preview';
import {PreviewBoundary} from '../catalog/preview-boundary';
import {PreviewStage} from '../catalog/preview-stage';
import {RegistryText} from '../catalog/registry-text';

export function ComponentPreview({slug}:{slug:string}){
 const [preview,setPreview]=useState<React.ReactNode>(null);const [examples,setExamples]=useState<{name:string;description?:string;render:()=>React.ReactNode}[]>([]);const [failed,setFailed]=useState(false);
 useEffect(()=>{
  let active=true;
  setFailed(false);setPreview(null);setExamples([]);
  if(slug==='address-fields')return;
  void loadPreview(slug).then(module=>{
   if(!active)return;
   if(!module){setFailed(true);return}
   const node=module.meta.preview?.();
   if(node!=null)setPreview(node);
   else if(!(revDraftSlugs.has(slug)&&module.examples.length>0))setFailed(true);
   setExamples(revDraftSlugs.has(slug)?module.examples:[]);
  }).catch(()=>{if(active)setFailed(true)});
  return ()=>{active=false};
 },[slug]);
 const unavailable = 'Preview unavailable. See the examples below.';
 return <section className="doc-preview"><div className="preview-label">LIVE PREVIEW</div><KitProvider>
  {/* The key gives the preview its own stage, so the loading note is replaced instead of growing into the preview. */}
  <div className="preview-content" style={previewHeight(slug)}><PreviewStage key={preview?'preview':'note'}><PreviewBoundary key={slug} fallback={unavailable}>{slug==='address-fields'?<AddressPreview/>:failed?unavailable:preview??'Loading preview…'}</PreviewBoundary></PreviewStage></div>
  {examples.length>0?<div data-slot="live-examples" className="flex flex-col gap-4 border-bs border-border-subtle p-4 sm:p-6"><SectionHeading title="Live examples" size="lg" />{examples.map((example,index)=><section key={example.name} data-example={example.name} aria-label={example.name} className="flex flex-col gap-3 rounded-card border border-border-subtle bg-background p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 flex-col gap-1"><h3>{example.name}</h3>{example.description?<p className="text-xs text-foreground-secondary"><RegistryText>{example.description}</RegistryText></p>:null}</div><Link href={`/preview/${slug}/${index}`} variant="subtle">Open full preview <Icon as={ArrowUpRight} size="xs"/></Link></div><div className="min-w-0">{example.render()}</div></section>)}</div>:null}
 </KitProvider></section>;
}

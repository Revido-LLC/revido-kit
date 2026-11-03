'use client';
import {useEffect,useState} from 'react';
import {KitProvider} from '@revido-llc/kit';
import {loadPreview} from './load-preview';
export function ComponentPreview({slug}:{slug:string}){
 const [preview,setPreview]=useState<React.ReactNode>(null);const [failed,setFailed]=useState(false);
 useEffect(()=>{let active=true;setFailed(false);setPreview(null);void loadPreview(slug).then(module=>{if(!active)return;if(!module||typeof module.meta.preview!=='function'){setFailed(true);return}setPreview(module.meta.preview())}).catch(()=>{if(active)setFailed(true)});return ()=>{active=false}},[slug]);
 return <section className="doc-preview"><div className="preview-label">LIVE PREVIEW</div>{failed?<p>Preview unavailable; examples and documentation remain below.</p>:<KitProvider><div className="preview-content">{preview??'Loading preview…'}</div></KitProvider>}</section>;
}

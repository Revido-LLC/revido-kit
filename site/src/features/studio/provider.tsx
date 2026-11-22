'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import kitPackage from '@revido-llc/kit/package.json';
import { parseStudioManifest } from './contract';
import { loadStudio, unloadStudio, type StudioController } from './load-studio';
import {useRouter} from 'next/navigation';
import {composeErrorMessage} from './errors';
import {brandPromptSuffix, loadBrandGuide, saveBrandGuide, type BrandGuide} from '../brand/brand-guide';
type Mode='embedded'|'workspace'|'share';
type StudioContextValue = {theme:'light'|'dark'; toggleTheme:()=>void; mounted:boolean; generationAvailable:boolean; prompt:string; error:string; setPrompt:(value:string)=>void; submit:()=>void; attach:(slot:HTMLElement,mode:Mode)=>void; park:()=>void; brand:BrandGuide|null; setBrand:(brand:BrandGuide|null)=>void};
const Context=createContext<StudioContextValue|null>(null);
export function StudioProvider({children}:{children:React.ReactNode}){
 const router=useRouter();const parking=useRef<HTMLDivElement>(null);const host=useRef<HTMLDivElement|null>(null);const currentSlot=useRef<HTMLElement|null>(null);const controller=useRef<StudioController|null>(null);const draft=useRef('');const activeMode=useRef<Mode>('embedded');
 const [theme,setTheme]=useState<'light'|'dark'>('light');
 const toggleTheme=useCallback(()=>setTheme(previous=>{const next=previous==='light'?'dark':'light';try{localStorage.setItem('revido-kit-theme',next)}catch{}return next}),[]);
 useEffect(()=>{const query=matchMedia('(prefers-color-scheme: dark)');const update=()=>{let saved:string|null=null;try{saved=localStorage.getItem('revido-kit-theme')}catch{}setTheme(saved==='dark'||saved==='light'?saved:query.matches?'dark':'light')};update();query.addEventListener('change',update);return ()=>query.removeEventListener('change',update)},[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark')},[theme]);
 const [mounted,setMounted]=useState(false);const [generationAvailable,setGenerationAvailable]=useState(false);const [prompt,setPromptState]=useState('');const [error,setError]=useState('');const [brand,setBrandState]=useState<BrandGuide|null>(null);const brandRef=useRef<BrandGuide|null>(null);
 useEffect(()=>{const saved=loadBrandGuide();brandRef.current=saved;setBrandState(saved)},[]);
 const setBrand=useCallback((next:BrandGuide|null)=>{brandRef.current=next;setBrandState(next);saveBrandGuide(next)},[]);
 const setPrompt=useCallback((value:string)=>{draft.current=value;setPromptState(value);controller.current?.setPrompt(value);try{sessionStorage.setItem('revido-kit-draft',JSON.stringify({prompt:value,expiresAt:Date.now()+300000}))}catch{/* Browsing works without storage. */}},[]);
 const attach=useCallback((slot:HTMLElement,mode:Mode)=>{activeMode.current=mode;controller.current?.setMode(mode);currentSlot.current=slot;if(host.current&&host.current.parentElement!==slot)slot.append(host.current)},[]);
 const park=useCallback(()=>{currentSlot.current=null;if(host.current&&parking.current)parking.current.append(host.current)},[]);
 const submit=useCallback(()=>{setError('');const active=controller.current;if(active){const suffix=brandPromptSuffix(brandRef.current);if(suffix)active.setPrompt(`${draft.current.trimEnd()}\n\n${suffix}`.trim())}void controller.current?.submit().catch(error=>setError(composeErrorMessage(error)))},[]);
 useEffect(()=>{
  try{const stored=JSON.parse(sessionStorage.getItem('revido-kit-draft')??'null') as {prompt?:unknown;expiresAt?:unknown}|null;if(stored&&typeof stored.prompt==='string'&&typeof stored.expiresAt==='number'&&stored.expiresAt>Date.now()){draft.current=stored.prompt;setPromptState(stored.prompt)}}catch{/* Storage is optional. */}
  const abort=new AbortController();const container=document.createElement('div');host.current=container;(currentSlot.current??parking.current)?.append(container);let owned:StudioController|null=null;const fork=()=>router.push('/build');container.addEventListener('revido:fork',fork);
  async function init(){
   // Startup may race a local Worker restart or a briefly unavailable asset.
   // Retry boundedly; never enable generation without both ready signals.
   for(let attempt=0;attempt<3&&!abort.signal.aborted;attempt++){
    try{
     const options={signal:abort.signal,headers:{'X-Revido-Studio-Kit':kitPackage.version}};
     const [manifestResponse,healthResponse]=await Promise.all([fetch('/api/studio-manifest',options),fetch('/api/health',options)]);
     if(manifestResponse.status===404&&healthResponse.status===404){
      // No studio in this environment (local dev, or a deployment without
      // the Worker). That is the designed "being connected" state — the
      // curated example is the experience, not a connection error.
      return;
     }
     if(!manifestResponse.ok||!healthResponse.ok)throw new Error('Studio unavailable');
     const health:unknown=await healthResponse.json();
     // Local dev runs against the live builder, which may lag the repo kit;
     // development allows that kitVersion drift. Production stays strict.
     const manifest=parseStudioManifest(await manifestResponse.json(),kitPackage.version,{allowKitVersionDrift:process.env.NODE_ENV==='development'});
     if(abort.signal.aborted)return;
     const active=await loadStudio(container,manifest,{mode:'embedded',seedId:'projects',prompt:draft.current});
     if(abort.signal.aborted){unloadStudio(container);return}
     const healthReady=Boolean(health&&typeof health==='object'&&'generationEnabled' in health&&health.generationEnabled===true);
     if(healthReady !== (active.snapshot().phase!=='unavailable')){
      // The studio checks readiness independently during mount. Inconsistent
      // results can be transient and must not leave a stale controller cached.
      unloadStudio(container);
      throw new Error('Studio unavailable');
     }
     owned=active;controller.current=active;active.setMode(activeMode.current);active.setPrompt(draft.current);setMounted(true);setGenerationAvailable(healthReady);return;
    }catch{
     if(abort.signal.aborted)return;
     if(attempt===2){setError('The builder could not connect. Refresh the page to try again.');return}
     await new Promise<void>(resolve=>{const timer=setTimeout(resolve,1000);abort.signal.addEventListener('abort',()=>{clearTimeout(timer);resolve()},{once:true})});
    }
   }
  }
  void init();return ()=>{abort.abort();container.removeEventListener('revido:fork',fork);if(owned)unloadStudio(container);if(controller.current===owned)controller.current=null;container.remove();if(host.current===container)host.current=null};
 },[router]);
 return <Context.Provider value={{theme,toggleTheme,mounted,generationAvailable,prompt,error,setPrompt,submit,attach,park,brand,setBrand}}>{children}<div ref={parking} hidden/></Context.Provider>;
}
export function useStudio(){const value=useContext(Context);if(!value)throw new Error('StudioProvider is required');return value}
export function StudioSlot({mode}:{mode:Mode}){const ref=useRef<HTMLDivElement>(null);const {mounted,attach,park}=useStudio();useEffect(()=>{if(ref.current)attach(ref.current,mode);return park},[attach,park,mode]);return <div ref={ref} hidden={!mounted} data-studio-mode={mode}/>}

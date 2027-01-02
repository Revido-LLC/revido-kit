'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {themeVariables, type KitThemeSnapshot} from '@revido/kit/tokens';
import kitPackage from '@revido/kit/package.json';
import { parseStudioManifest } from './contract';
import { loadStudio, unloadStudio, type StudioController } from './load-studio';
import {useRouter} from 'next/navigation';
import {composeErrorMessage} from './errors';
import {brandPromptSuffix, loadBrandGuide, saveBrandGuide, themeFromGuide, type BrandGuide} from '../brand/brand-model';
import {findTypeface} from '../brand/typefaces';
import '../catalog/pdf-loader';
import {quickProjectEdits, studioStarters, type StudioSeed} from './starters';
type Mode='embedded'|'workspace'|'share';
/** `unavailable`: the builder loaded, but AI page generation is switched off, so only its starters work. */
export type GenerationState = 'connecting' | 'ready' | 'unavailable';
type ChatTurn = {
  id: number;
  prompt: string;
  reply?: { text: string; failed: boolean };
};
type StudioContextValue = {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  mounted: boolean;
  generation: GenerationState;
  prompt: string;
  error: string;
  turns: readonly ChatTurn[];
  submitting: boolean;
  starter: StudioSeed | undefined;
  startFresh: (seed?: StudioSeed) => void;
  setPrompt: (value: string) => void;
  submit: () => boolean;
  attach: (slot: HTMLElement, mode: Mode, initialSeed?: StudioSeed) => void;
  setPreviewTheme: (theme: KitThemeSnapshot) => void;
  openLiveData: () => void;
  park: (slot: HTMLElement) => void;
  brand: BrandGuide | null;
  setBrand: (brand: BrandGuide | null) => void;
};
const Context=createContext<StudioContextValue|null>(null);
export function StudioProvider({children}:{children:React.ReactNode}){
 const router=useRouter();const parking=useRef<HTMLDivElement>(null);const host=useRef<HTMLDivElement|null>(null);const currentSlot=useRef<HTMLElement|null>(null);const controller=useRef<StudioController|null>(null);const draft=useRef('');const activeMode=useRef<Mode>('embedded');
 const previewTheme=useRef<KitThemeSnapshot>(undefined);
 const setPreviewTheme=useCallback((value:KitThemeSnapshot)=>{
  previewTheme.current=value;
  controller.current?.setTheme?.(value);
 },[]);
 const openLiveData=useCallback(()=>{
  controller.current?.openLiveData?.();
 },[]);
 const [theme,setTheme]=useState<'light'|'dark'>('light');
 const toggleTheme=useCallback(()=>setTheme(previous=>{const next=previous==='light'?'dark':'light';try{localStorage.setItem('revido-kit-theme',next)}catch{}return next}),[]);
 useEffect(()=>{const query=matchMedia('(prefers-color-scheme: dark)');const update=()=>{let saved:string|null=null;try{saved=localStorage.getItem('revido-kit-theme')}catch{}setTheme(saved==='dark'||saved==='light'?saved:query.matches?'dark':'light')};update();query.addEventListener('change',update);return ()=>query.removeEventListener('change',update)},[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.classList.toggle('dark',theme==='dark')},[theme]);
 const [mounted,setMounted]=useState(false);const [generation,setGeneration]=useState<GenerationState>('connecting');const [prompt,setPromptState]=useState('');const [error,setError]=useState('');const [brand,setBrandState]=useState<BrandGuide|null>(null);const brandRef=useRef<BrandGuide|null>(null);
 /** True once a page shows the builder. It is 2 MB of script, so no other page loads it. */
 const [isWanted, setWanted] = useState(false);
 const [turns, setTurns] = useState<ChatTurn[]>([]);
 const [submitting, setSubmitting] = useState(false);
 const [starter, setStarter] = useState<StudioSeed>();
 const draftChoice = useRef<{seed?: StudioSeed; explicit: boolean} | null>(null);
 const supportedSeeds = useRef<readonly string[]>([]);
 const inFlight = useRef<number | null>(null);
 const nextTurn = useRef(0);
 useEffect(()=>{const saved=loadBrandGuide();brandRef.current=saved;setBrandState(saved)},[]);
 const setBrand=useCallback((next:BrandGuide|null)=>{brandRef.current=next;setBrandState(next);saveBrandGuide(next)},[]);
 useEffect(() => {
   if (!brand) return;
   // Body-level portals and the site share the same token cascade.
   const {style} = document.documentElement;
   const variables = Object.entries(themeVariables(themeFromGuide(brand), theme));
   const heading = findTypeface(brand.fontHeading);
   if (heading) variables.push(['--site-brand-heading', heading.family]);
   const previous = variables.map(([name]) => [name, style.getPropertyValue(name), style.getPropertyPriority(name)] as const);
   for (const [name, value] of variables) style.setProperty(name, value);
   return () => {
     for (const [name, value, priority] of previous) style.setProperty(name, value, priority);
   };
 }, [brand, theme]);
 const setPrompt=useCallback((value:string)=>{draft.current=value;setPromptState(value);controller.current?.setPrompt(value);try{sessionStorage.setItem('revido-kit-draft',JSON.stringify({prompt:value,expiresAt:Date.now()+300000}))}catch{/* Browsing works without storage. */}},[]);
 const applyStarter = useCallback((active: StudioController, seed?: StudioSeed) => {
   const supported = seed && supportedSeeds.current.includes(seed) ? seed : undefined;
   active.reset?.(supported);
   setStarter(active.reset ? supported : undefined);
   return active.reset && (seed === undefined || supported === seed);
 }, []);
 const startFresh = useCallback((seed?: StudioSeed) => {
   const active = controller.current;
   if (active && !active.reset && (active.snapshot().selectedVersionId != null || inFlight.current !== null)) {
     setError('Refresh the page to start a new chat.');
     return;
   }
   inFlight.current=null;
   setSubmitting(false);
   setTurns([]);
   setError('');
   draftChoice.current={seed, explicit:true};
   setPrompt('');
   if (active && !applyStarter(active, seed) && seed) setPrompt(studioStarters[seed].prompt);
 }, [applyStarter, setPrompt]);
 const attach=useCallback((slot:HTMLElement,mode:Mode,initialSeed?:StudioSeed)=>{
   activeMode.current=mode;
   setWanted(true);
   const active=controller.current;
   active?.setMode(mode);
   if(mode!=='share'&&!draftChoice.current){
     draftChoice.current={seed:initialSeed,explicit:false};
     if(active&&initialSeed){applyStarter(active,initialSeed);active.setPrompt(draft.current);}
   }
   currentSlot.current=slot;
   if(host.current&&host.current.parentElement!==slot)slot.append(host.current);
 },[applyStarter]);
 const park=useCallback((slot:HTMLElement)=>{if(currentSlot.current!==slot)return;currentSlot.current=null;if(host.current&&parking.current)parking.current.append(host.current)},[]);
 const submit = useCallback(() => {
   const active = controller.current;
   const message = draft.current.trim();
   if (!active || inFlight.current !== null || !message) return false;
   const snapshot = active.snapshot();
   if (snapshot.phase === 'unavailable') return false;
   const usesLocalStarterEdit = starter === 'projects' && quickProjectEdits.some(edit => edit.prompt === message);
   const instruction = [message, usesLocalStarterEdit ? '' : brandPromptSuffix(brandRef.current)].filter(Boolean).join('\n\n');
   if (Array.from(instruction).length > 2000) {
     setError('Use at most 2,000 characters, including the notes of your theme.');
     return false;
   }

   const id = nextTurn.current++;
   const isEdit = snapshot.selectedVersionId != null;
   inFlight.current = id;
   setSubmitting(true);
   setError('');
   setTurns(current => [...current, {id, prompt: message}]);
   setPrompt('');
   active.setPrompt(instruction);

   async function run(studio: StudioController) {
     let reply: NonNullable<ChatTurn['reply']>;
     try {
       await studio.submit();
       reply = {
         failed: false,
         text: isEdit ? 'I updated the preview. What would you like to change next?' : 'Your page is ready. Tell me what you’d like to change.',
       };
     } catch (error) {
       reply = {
         failed: true,
         text: [composeErrorMessage(error), isEdit ? 'Your previous preview is still available.' : ''].filter(Boolean).join(' '),
       };
     }
     if (inFlight.current !== id) return;
     inFlight.current = null;
     setSubmitting(false);
     if (!reply.failed) setStarter(undefined);
     setTurns(current => current.map(turn => turn.id === id ? {...turn, reply} : turn));
   }

   void run(active);
   return true;
 }, [setPrompt, starter]);
 useEffect(()=>{
  try{const stored=JSON.parse(sessionStorage.getItem('revido-kit-draft')??'null') as {prompt?:unknown;expiresAt?:unknown}|null;if(stored&&typeof stored.prompt==='string'&&typeof stored.expiresAt==='number'&&stored.expiresAt>Date.now()){draft.current=stored.prompt;setPromptState(stored.prompt)}}catch{/* Storage is optional. */}
 },[]);
 useEffect(()=>{
  if(!isWanted)return;
  const abort=new AbortController();const container=document.createElement('div');host.current=container;(currentSlot.current??parking.current)?.append(container);let owned:StudioController|null=null;
  const fork=()=>{
   draftChoice.current={explicit:true};inFlight.current=null;setTurns([]);setStarter(undefined);setSubmitting(false);setError('');setPrompt('');
   router.push('/build');
  };
  container.addEventListener('revido:fork',fork);
  async function init(){
   // Startup may race a local Worker restart or a briefly unavailable asset.
   // Retry boundedly; never enable generation without both ready signals.
   for(let attempt=0;attempt<3&&!abort.signal.aborted;attempt++){
    try{
     const options={signal:abort.signal,headers:{'X-Revido-Studio-Kit':kitPackage.version}};
     const [manifestResponse,healthResponse]=await Promise.all([fetch('/api/studio-manifest',options),fetch('/api/health',options)]);
     if(manifestResponse.status===404&&healthResponse.status===404){
      // No studio in this environment (local dev, or a deployment without
      // the Worker). That is not a connection error: the page says generation
      // is unavailable and offers the starters it can show on its own.
      setGeneration('unavailable');return;
     }
     if(!manifestResponse.ok||!healthResponse.ok)throw new Error('Studio unavailable');
     const health:unknown=await healthResponse.json();
     // Local dev runs against the live builder, which may lag the repo kit;
     // development allows that kitVersion drift. Production stays strict.
     const manifest=parseStudioManifest(await manifestResponse.json(),kitPackage.version,{allowKitVersionDrift:process.env.NODE_ENV==='development',expectedDocsHash:process.env.NEXT_PUBLIC_KIT_DOCS_HASH});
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
     owned=active;controller.current=active;supportedSeeds.current=manifest.seedIds;active.setMode(activeMode.current);
     const choice=draftChoice.current;
     if(activeMode.current!=='share'&&choice&&(choice.explicit||choice.seed)){
      if(!applyStarter(active,choice.seed)&&choice.explicit&&choice.seed&&!draft.current)setPrompt(studioStarters[choice.seed].prompt);
     }
     if(previewTheme.current)active.setTheme?.(previewTheme.current);
     active.setPrompt(draft.current);setMounted(true);setGeneration(healthReady?'ready':'unavailable');return;
    }catch{
     if(abort.signal.aborted)return;
     if(attempt===2){setError('The builder could not connect. Refresh the page to try again.');return}
     await new Promise<void>(resolve=>{const timer=setTimeout(resolve,1000);abort.signal.addEventListener('abort',()=>{clearTimeout(timer);resolve()},{once:true})});
    }
   }
  }
  void init();return ()=>{abort.abort();container.removeEventListener('revido:fork',fork);if(owned)unloadStudio(container);if(controller.current===owned)controller.current=null;container.remove();if(host.current===container)host.current=null};
 },[isWanted,applyStarter,router,setPrompt]);
 return <Context.Provider value={{theme,toggleTheme,mounted,generation,prompt,error,turns,submitting,starter,startFresh,setPrompt,submit,attach,park,brand,setBrand,setPreviewTheme,openLiveData}}>{children}<div ref={parking} hidden/></Context.Provider>;
}
export function useStudio(){const value=useContext(Context);if(!value)throw new Error('StudioProvider is required');return value}
export function StudioSlot({mode,initialSeed,previewTheme}:{mode:Mode;initialSeed?:StudioSeed;previewTheme?:KitThemeSnapshot}){
 const ref=useRef<HTMLDivElement>(null);
 const {mounted,attach,park,setPreviewTheme}=useStudio();
 useEffect(()=>{if(previewTheme)setPreviewTheme(previewTheme)},[previewTheme,setPreviewTheme]);
 useEffect(()=>{
  const slot=ref.current;
  if(!slot)return;
  attach(slot,mode,initialSeed);
  return ()=>park(slot);
 },[attach,park,mode,initialSeed]);
 return <div ref={ref} hidden={!mounted} data-studio-mode={mode}/>;
}

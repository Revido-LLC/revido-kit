import type {KitThemeSnapshot} from '@revido/kit/tokens';
import type {StudioManifest} from './contract';
export interface StudioMountOptions {mode:'embedded'|'workspace'|'share';seedId?:string;prompt?:string}
export interface StudioController {setMode(mode:StudioMountOptions['mode']):void;selectSeed(id:string):void;reset?(seedId?:string):void;setPrompt(value:string):void;setTheme?(theme:KitThemeSnapshot):void;openLiveData?():void;submit():Promise<void>;playRecording(id:string):void;inspect(elementId:string|null):void;snapshot():{prompt:string;selectedVersionId:string|null;phase:string};destroy():void}
type StudioElement = HTMLElement & {mount(options:StudioMountOptions):Promise<StudioController>};
const mounts = new WeakMap<HTMLElement,Promise<StudioController>>();
let moduleLoad: Promise<void>|undefined;
function ensureModule(manifest:StudioManifest):Promise<void>{
 if(customElements.get('revido-studio')) return Promise.resolve();
 if(moduleLoad)return moduleLoad;
 moduleLoad=new Promise<void>((resolve,reject)=>{
  const script=document.createElement('script');script.type='module';script.src=manifest.modulePath;script.integrity=manifest.integrity;script.crossOrigin='anonymous';
  const timeout=setTimeout(()=>{script.remove();reject(new Error('Studio timed out'));},5000);
  script.onerror=()=>{clearTimeout(timeout);script.remove();reject(new Error('Studio unavailable'));};
  script.onload=()=>{clearTimeout(timeout);if(customElements.get('revido-studio'))resolve();else reject(new Error('Studio did not register'));};
  document.head.append(script);
 }).catch(error=>{moduleLoad=undefined;throw error});
 return moduleLoad;
}
export function loadStudio(host:HTMLElement,manifest:StudioManifest,options:StudioMountOptions):Promise<StudioController>{
 const existing=mounts.get(host);if(existing)return existing;
 const pending=ensureModule(manifest).then(async()=>{const element=document.createElement('revido-studio') as StudioElement;host.append(element);try{return await element.mount(options)}catch(error){element.remove();throw error}}).catch(error=>{mounts.delete(host);throw error});
 mounts.set(host,pending);return pending;
}

export function unloadStudio(host:HTMLElement):void {
 const pending=mounts.get(host);mounts.delete(host);
 if(pending)void pending.then(controller=>{controller.destroy();host.replaceChildren()}).catch(()=>{});
}

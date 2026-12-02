import {describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {routeRequest} from '../../../worker/router';
const ip='192.0.2.1';
const req=(path:string,clientIp:string|null=ip)=>new Request(`https://staging.kit.revido.co${path}`,{headers:clientIp?{'CF-Connecting-IP':clientIp}:undefined});
const setup=()=>{const fetch=vi.fn(async(request:Request)=>new Response(request.headers.get('X-Revido-Trusted-Client-IP')??'ok'));const ipLimit=vi.fn().mockResolvedValue({success:true});const aggregate=vi.fn().mockResolvedValue({success:true});const env={ASSETS:{fetch},BUILDER:{fetch},COMPOSE_IP_LIMIT:{limit:ipLimit},HEALTH_IP_LIMIT:{limit:ipLimit},COMPOSE_INGRESS_LIMIT:{limit:aggregate},HEALTH_INGRESS_LIMIT:{limit:aggregate}};return {fetch,ipLimit,aggregate,env}};
describe('routeRequest',()=>{
 it('returns only the coarse edge country, without forwarding or caching',async()=>{
  const {env,fetch}=setup();
  const request=Object.assign(req('/api/country'),{cf:{country:'NL',city:'Amsterdam'}});
  const response=await routeRequest(request,env);
  expect(await response.json()).toEqual({country:'NL'});
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect(await (await routeRequest(Object.assign(req('/api/country'),{cf:{country:'XX'}}),env)).json()).toEqual({country:null});
  expect(await (await routeRequest(req('/api/country'),env)).json()).toEqual({country:null});
  expect(fetch).not.toHaveBeenCalled();
 });
 it.each(['/api/compose','/api/health','/studio-assets/releases/abc/studio.js'])('removes untrusted Worker version overrides before forwarding %s',async path=>{
  const {env,fetch}=setup();const headers=new Headers({'CF-Connecting-IP':ip,'X-Request-Context':'preserved'});headers.append('cLoUdFlArE-WoRkErS-vErSiOn-OvErRiDeS','revido-kit-builder-production="123e4567-e89b-12d3-a456-426614174000"');headers.append('CLOUDFLARE-WORKERS-VERSION-OVERRIDES','other-worker="223e4567-e89b-12d3-a456-426614174000"');
  const request=new Request(`https://staging.kit.revido.co${path}`,{headers});await routeRequest(request,env);
  expect(fetch).toHaveBeenCalledOnce();const forwarded=fetch.mock.calls[0]![0];expect(forwarded.headers.has('Cloudflare-Workers-Version-Overrides')).toBe(false);expect(forwarded.headers.get('X-Request-Context')).toBe('preserved');
 });
 const legacyWorker='123e4567-e89b-12d3-a456-426614174000';
 const currentWorker='223e4567-e89b-12d3-a456-426614174001';
 const versions={'0.10.3':legacyWorker,'0.13.1':currentWorker};
 const routing=(defaultKit:string)=>JSON.stringify({defaultKit,legacyKit:'0.10.3',versions});
 const override='Cloudflare-Workers-Version-Overrides';
 it.each(['/api/studio-manifest','/api/health','/api/compose','/api/share'])('keeps matching Studio clients working through cutover on %s',async path=>{
  for(const defaultKit of ['0.10.3','0.13.1']){
   const {env,fetch}=setup();
   const legacy=new Headers({'CF-Connecting-IP':ip,'Sec-Fetch-Site':'same-origin'});
   const browser=new Headers(legacy);
   browser.set('X-Revido-Studio-Kit','0.13.1');
   browser.set(override,'attacker="00000000-0000-0000-0000-000000000000"');
   for(const headers of [legacy,browser,new Headers({'CF-Connecting-IP':ip})]){
    const response=await routeRequest(new Request(`https://kit.revido.co${path}`,{headers}),{...env,STUDIO_ROUTE_VERSIONS:routing(defaultKit)});
    expect(response.status).toBe(200);
   }
   expect(fetch.mock.calls.map(([request])=>request.headers.get(override))).toEqual(
    [legacyWorker,currentWorker,versions[defaultKit as keyof typeof versions]].map(id=>`revido-kit-builder-production="${id}"`));
   expect(fetch.mock.calls[1]![0].headers.has('X-Revido-Studio-Kit')).toBe(false);
  }
 });
 it('rejects unconfigured protocol versions and malformed deployment configuration',async()=>{
  const {env,fetch}=setup();
  const request=()=>new Request('https://kit.revido.co/api/studio-manifest',{headers:{'X-Revido-Studio-Kit':'0.14.0'}});
  expect((await routeRequest(request(),{...env,STUDIO_ROUTE_VERSIONS:routing('0.13.1')})).status).toBe(409);
  expect((await routeRequest(request(),{...env,STUDIO_ROUTE_VERSIONS:routing('0.14.0')})).status).toBe(503);
  expect(fetch).not.toHaveBeenCalled();
 });
 it('uses the trusted IP first and forwards it instead of a forged internal header',async()=>{const {env,ipLimit,aggregate}=setup();const request=new Request('https://staging.kit.revido.co/api/compose',{headers:{'CF-Connecting-IP':ip,'X-Revido-Trusted-Client-IP':'203.0.113.1'}});expect(await (await routeRequest(request,env)).text()).toBe(ip);expect(ipLimit).toHaveBeenCalledWith({key:`compose:${ip}`});expect(aggregate).toHaveBeenCalledWith({key:'compose'});expect(ipLimit.mock.invocationCallOrder[0]).toBeLessThan(aggregate.mock.invocationCallOrder[0]!) });
 it.each(['/api/compose','/api/health'])('fails closed for %s when any limiter is missing or fails',async path=>{const {env,fetch}=setup();expect((await routeRequest(req(path),{ASSETS:env.ASSETS,BUILDER:env.BUILDER})).status).toBe(503);for(const fail of ['COMPOSE_IP_LIMIT','COMPOSE_INGRESS_LIMIT','HEALTH_IP_LIMIT','HEALTH_INGRESS_LIMIT'] as const){if(path==='/api/compose'&&!fail.startsWith('COMPOSE'))continue;if(path==='/api/health'&&!fail.startsWith('HEALTH'))continue;expect((await routeRequest(req(path),{...env,[fail]:{limit:vi.fn().mockRejectedValue(Error('failed'))}})).status).toBe(503)}expect(fetch).not.toHaveBeenCalled()});
 it.each([null,'not-an-ip','999.1.1.1','1.2.3.04','[::1]','1.2.3.4, 5.6.7.8'])('rejects a missing or invalid trusted IP',async value=>{const {env,fetch,ipLimit,aggregate}=setup();expect((await routeRequest(req('/api/compose',value),env)).status).toBe(503);expect(fetch).not.toHaveBeenCalled();expect(ipLimit).not.toHaveBeenCalled();expect(aggregate).not.toHaveBeenCalled()});
 it('normalizes valid IPv6 before rate limiting',async()=>{const {env,ipLimit}=setup();expect(await (await routeRequest(req('/api/health','2001:0DB8:0:0:0:0:0:1'),env)).text()).toBe('2001:db8::1');expect(ipLimit).toHaveBeenCalledWith({key:'health:2001:db8::1'})});
 it.each(['/api/compose','/api/health'])('short circuits aggregate and builder when one IP is denied for %s',async path=>{const {env,fetch,ipLimit,aggregate}=setup();ipLimit.mockResolvedValue({success:false});const response=await routeRequest(req(path),env);expect(response.status).toBe(429);expect(response.headers.get('retry-after')).toBe('60');expect(aggregate).not.toHaveBeenCalled();expect(fetch).not.toHaveBeenCalled()});
 it.each([['/api/compose','compose'],['/api/health','health']])('denies aggregate %s after allowing IP',async(path,key)=>{const {env,aggregate,ipLimit,fetch}=setup();aggregate.mockResolvedValue({success:false});expect((await routeRequest(req(path),env)).status).toBe(429);expect(ipLimit).toHaveBeenCalledWith({key:`${key}:${ip}`});expect(aggregate).toHaveBeenCalledWith({key});expect(fetch).not.toHaveBeenCalled()});
 it.each([['/api/share','share'],['/api/data/npm-downloads','npm-downloads']])('protects %s before reaching the shared coordinator',async(path,key)=>{const {env,ipLimit,aggregate,fetch}=setup();expect((await routeRequest(req(path),env)).status).toBe(200);expect(ipLimit).toHaveBeenCalledWith({key:`${key}:${ip}`});expect(aggregate).toHaveBeenCalledWith({key});ipLimit.mockResolvedValue({success:false});fetch.mockClear();expect((await routeRequest(req(path),env)).status).toBe(429);expect(fetch).not.toHaveBeenCalled();expect((await routeRequest(req(path,null),env)).status).toBe(503);expect((await routeRequest(req(path),{ASSETS:env.ASSETS,BUILDER:env.BUILDER})).status).toBe(503)});
 it('fails closed on malformed limiter decisions',async()=>{const {env,ipLimit,fetch}=setup();ipLimit.mockResolvedValue({success:'yes'});expect((await routeRequest(req('/api/health'),env)).status).toBe(503);expect(fetch).not.toHaveBeenCalled()});
 it('keeps docs online if builder absent and protects share response',async()=>{const fetch=vi.fn(async()=>new Response('ok'));expect(await (await routeRequest(req('/docs'),{ASSETS:{fetch}})).text()).toBe('ok');expect((await routeRequest(req('/api/compose'),{ASSETS:{fetch}})).status).toBe(503);const response=await routeRequest(req('/share'),{ASSETS:{fetch}});expect(response.headers.get('Referrer-Policy')).toBe('no-referrer');expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');expect(response.headers.get('Cache-Control')).toBe('no-store')});
});
describe('ingress rate limit configuration',()=>{
 it('uses four distinct staging namespaces and isolates default configuration',()=>{const read=(name:string)=>JSON.parse(readFileSync(new URL(`../../../${name}`,import.meta.url),'utf8'));const staging=read('wrangler.staging.jsonc').ratelimits;const local=read('wrangler.jsonc').ratelimits;expect(staging).toEqual([{name:'COMPOSE_INGRESS_LIMIT',namespace_id:'83791001',simple:{limit:100,period:60}},{name:'HEALTH_INGRESS_LIMIT',namespace_id:'83791002',simple:{limit:300,period:60}},{name:'COMPOSE_IP_LIMIT',namespace_id:'83791005',simple:{limit:10,period:60}},{name:'HEALTH_IP_LIMIT',namespace_id:'83791006',simple:{limit:60,period:60}}]);expect(new Set(staging.map((item:{namespace_id:string})=>item.namespace_id)).size).toBe(4);for(const item of local)expect(staging.map((s:{namespace_id:string})=>s.namespace_id)).not.toContain(item.namespace_id)})
});

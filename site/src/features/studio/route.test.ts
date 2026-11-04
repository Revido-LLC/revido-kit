import {describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import { routeRequest } from '../../../worker/router';
describe('routeRequest',()=>{
 it('forwards API requests with a trusted IP, never a spoofed one',async()=>{
  const fetch = vi.fn(async (request: Request)=>new Response(request.headers.get('X-Revido-Trusted-Client-IP')));
  const request = new Request('https://kit.revido.co/api/compose',{method:'POST',body:'{}',headers:{'CF-Connecting-IP':'192.0.2.1','X-Revido-Trusted-Client-IP':'203.0.113.1'}});
  expect(await (await routeRequest(request,{ASSETS:{fetch},BUILDER:{fetch},COMPOSE_INGRESS_LIMIT:{limit:async()=>({success:true})}})).text()).toBe('192.0.2.1');
 });
 it.each(['/api/compose','/api/health'])('fails closed for protected route %s when limiter is missing or fails',async path=>{const fetch=vi.fn(async()=>new Response('forwarded'));const req=()=>new Request(`https://staging.kit.revido.co${path}`);expect((await routeRequest(req(),{ASSETS:{fetch},BUILDER:{fetch}})).status).toBe(503);const failed={limit:vi.fn().mockRejectedValue(Error('failed'))};expect((await routeRequest(req(),{ASSETS:{fetch},BUILDER:{fetch},COMPOSE_INGRESS_LIMIT:failed,HEALTH_INGRESS_LIMIT:failed})).status).toBe(503);expect(fetch).not.toHaveBeenCalled()});
 it.each([['/api/compose','compose'],['/api/health','health']])('blocks %s before the builder, keyed without IP or prompt data',async(path,key)=>{const fetch=vi.fn(async()=>new Response('forwarded'));const limit=vi.fn().mockResolvedValue({success:false});const result=await routeRequest(new Request(`https://staging.kit.revido.co${path}`),{ASSETS:{fetch},BUILDER:{fetch},COMPOSE_INGRESS_LIMIT:{limit},HEALTH_INGRESS_LIMIT:{limit}});expect(result.status).toBe(429);expect(result.headers.get('retry-after')).toBe('60');expect(limit).toHaveBeenCalledWith({key});expect(fetch).not.toHaveBeenCalled()});
 it('forwards healthy checks when the proper limiter allows',async()=>{const fetch=vi.fn(async()=>new Response('ok'));const limit=vi.fn().mockResolvedValue({success:true});const result=await routeRequest(new Request('https://staging.kit.revido.co/api/health'),{ASSETS:{fetch},BUILDER:{fetch},HEALTH_INGRESS_LIMIT:{limit}});expect(await result.text()).toBe('ok');expect(limit).toHaveBeenCalledWith({key:'health'})});
 it('fails closed for malformed rate limiter decisions',async()=>{const fetch=vi.fn(async()=>new Response('forwarded'));const limit=vi.fn().mockResolvedValue({success:'yes'});expect((await routeRequest(new Request('https://staging.kit.revido.co/api/health'),{ASSETS:{fetch},BUILDER:{fetch},HEALTH_INGRESS_LIMIT:{limit}})).status).toBe(503);expect(fetch).not.toHaveBeenCalled()});
 it('keeps docs online if the builder binding is absent',async()=>{
  const fetch = vi.fn(async()=>new Response('docs'));
  expect(await (await routeRequest(new Request('https://kit.revido.co/docs'),{ASSETS:{fetch}})).text()).toBe('docs');
  expect((await routeRequest(new Request('https://kit.revido.co/api/compose'),{ASSETS:{fetch}})).status).toBe(503);
 });
 it('protects the initial share response before scripts run',async()=>{
  const fetch=vi.fn(async()=>new Response('share'));
  const response=await routeRequest(new Request('https://kit.revido.co/share'),{ASSETS:{fetch}});
  expect(response.headers.get('Referrer-Policy')).toBe('no-referrer');
  expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  expect(response.headers.get('Cache-Control')).toBe('no-store');
 });
});

describe('ingress rate limit configuration',()=>{
 it('isolates staging counters from the default Worker configuration',()=>{const read=(name:string)=>JSON.parse(readFileSync(new URL(`../../../${name}`,import.meta.url),'utf8'));const staging=read('wrangler.staging.jsonc').ratelimits;const local=read('wrangler.jsonc').ratelimits;expect(staging).toEqual([{name:'COMPOSE_INGRESS_LIMIT',namespace_id:'83791001',simple:{limit:100,period:60}},{name:'HEALTH_INGRESS_LIMIT',namespace_id:'83791002',simple:{limit:300,period:60}}]);expect(local.map((item:{namespace_id:string})=>item.namespace_id)).not.toContain(staging[0].namespace_id);expect(local.map((item:{namespace_id:string})=>item.namespace_id)).not.toContain(staging[1].namespace_id)})
});

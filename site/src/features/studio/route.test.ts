import {describe,expect,it,vi} from 'vitest';
import { routeRequest } from '../../../worker/router';
describe('routeRequest',()=>{
 it('forwards API requests with a trusted IP, never a spoofed one',async()=>{
  const fetch = vi.fn(async (request: Request)=>new Response(request.headers.get('X-Revido-Trusted-Client-IP')));
  const request = new Request('https://kit.revido.co/api/compose',{method:'POST',body:'{}',headers:{'CF-Connecting-IP':'192.0.2.1','X-Revido-Trusted-Client-IP':'203.0.113.1'}});
  expect(await (await routeRequest(request,{ASSETS:{fetch},BUILDER:{fetch}})).text()).toBe('192.0.2.1');
 });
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

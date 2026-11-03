export interface FetchBinding { fetch(request: Request): Promise<Response> }
export interface SiteEnv { ASSETS: FetchBinding; BUILDER?: FetchBinding }
/** Forwards only studio/API paths; the private binding cannot be addressed by browsers. */
export function routeRequest(request: Request, env: SiteEnv): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (path.startsWith('/api/') || path.startsWith('/studio-assets/')) {
    if (!env.BUILDER) return Promise.resolve(new Response('Studio unavailable', {status:503, headers:{'Cache-Control':'no-store'}}));
    const headers = new Headers(request.headers);
    headers.delete('X-Revido-Trusted-Client-IP');
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) headers.set('X-Revido-Trusted-Client-IP', ip);
    return env.BUILDER.fetch(new Request(request,{headers}));
  }
  if(path==='/share'||path==='/share/') return env.ASSETS.fetch(request).then(response=>{const headers=new Headers(response.headers);headers.set('Referrer-Policy','no-referrer');headers.set('X-Robots-Tag','noindex, nofollow');headers.set('Cache-Control','no-store');return new Response(response.body,{status:response.status,statusText:response.statusText,headers})});
  return env.ASSETS.fetch(request);
}

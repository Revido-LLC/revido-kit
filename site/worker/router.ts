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
  return env.ASSETS.fetch(request);
}
